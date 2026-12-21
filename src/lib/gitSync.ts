import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { SiteData } from "@/lib/cmsStore";

const execFileAsync = promisify(execFile);

const DEFAULT_GITHUB_REPO = "kavindurishan/Methum-Construction";
const DEFAULT_GITHUB_BRANCH = "main";
const CMS_RELATIVE_PATH = "data/cms-data.json";
const LOCAL_CMS_FILE = path.join(process.cwd(), "data", "cms-data.json");

export interface GitSyncResult {
  synced: boolean;
  method: "local-git" | "github-api" | "none";
  skipped?: boolean;
  commitSha?: string;
  error?: string;
}

function getGitHubConfig() {
  const token =
    process.env.GITHUB_TOKEN?.trim() ||
    process.env.GH_TOKEN?.trim() ||
    "";
  const repo =
    process.env.GITHUB_REPO?.trim() || DEFAULT_GITHUB_REPO;
  const branch =
    process.env.GITHUB_BRANCH?.trim() || DEFAULT_GITHUB_BRANCH;
  return { token, repo, branch };
}

function sanitizeCommitMessage(raw?: string | null): string {
  const cleaned = (raw || "")
    .replace(/[\r\n]+/g, " ")
    .replace(/[^\x20-\x7E]/g, "")
    .trim()
    .slice(0, 120);
  return cleaned || "chore(cms): update site data via /admin";
}

async function runGit(args: string[]): Promise<{ stdout: string; stderr: string }> {
  return execFileAsync("git", args, {
    cwd: process.cwd(),
    timeout: 25_000,
    windowsHide: true,
  });
}

async function syncViaLocalGit(
  serializedJson: string,
  commitMessage: string
): Promise<GitSyncResult> {
  // Always write the latest JSON to local data/cms-data.json so git tracks it
  await fs.mkdir(path.dirname(LOCAL_CMS_FILE), { recursive: true });
  await fs.writeFile(LOCAL_CMS_FILE, serializedJson, "utf8");

  // Stage ONLY data/cms-data.json (and public/uploads if present) so unrelated workspace edits are never committed
  const pathsToSync = [CMS_RELATIVE_PATH];
  try {
    await fs.access(path.join(process.cwd(), "public", "uploads"));
    pathsToSync.push("public/uploads");
  } catch {
    // No local uploads folder
  }

  await runGit(["add", "--", ...pathsToSync]);

  // Check if synced paths actually have staged changes
  let hasChanges = false;
  try {
    await runGit(["diff", "--cached", "--quiet", "--", ...pathsToSync]);
    hasChanges = false;
  } catch {
    hasChanges = true;
  }

  if (!hasChanges) {
    return { synced: true, method: "local-git", skipped: true };
  }

  await runGit(["commit", "-m", commitMessage, "--", ...pathsToSync]);
  const { stdout: shaOut } = await runGit(["rev-parse", "--short", "HEAD"]);
  await runGit(["push"]);

  return {
    synced: true,
    method: "local-git",
    commitSha: shaOut.trim(),
  };
}

async function syncViaGitHubApi(
  serializedJson: string,
  commitMessage: string
): Promise<GitSyncResult> {
  const { token, repo, branch } = getGitHubConfig();
  if (!token) {
    return {
      synced: false,
      method: "none",
      error: "GITHUB_TOKEN is not configured.",
    };
  }

  const apiUrl = `https://api.github.com/repos/${repo}/contents/${CMS_RELATIVE_PATH}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "methum-constructions-cms",
  };

  let existingSha: string | undefined;
  const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  if (getRes.ok) {
    const existing = (await getRes.json()) as {
      sha?: string;
      content?: string;
    };
    existingSha = existing.sha;
    if (existing.content) {
      const decoded = Buffer.from(
        existing.content.replace(/\n/g, ""),
        "base64"
      ).toString("utf8");
      if (decoded === serializedJson) {
        return { synced: true, method: "github-api", skipped: true };
      }
    }
  } else if (getRes.status !== 404) {
    const errText = await getRes.text();
    throw new Error(`GitHub GET failed (${getRes.status}): ${errText}`);
  }

  const putRes = await fetch(apiUrl, {
    method: "PUT",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: commitMessage,
      content: Buffer.from(serializedJson, "utf8").toString("base64"),
      branch,
      ...(existingSha ? { sha: existingSha } : {}),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  if (!putRes.ok) {
    const errText = await putRes.text();
    throw new Error(`GitHub PUT failed (${putRes.status}): ${errText}`);
  }

  const putJson = (await putRes.json()) as {
    commit?: { sha?: string };
  };

  return {
    synced: true,
    method: "github-api",
    commitSha: putJson.commit?.sha?.slice(0, 7),
  };
}

/**
 * Automatically commits and pushes `data/cms-data.json` to GitHub after /admin changes.
 * - On Vercel: uses GitHub Contents API (requires GITHUB_TOKEN env var).
 * - Locally: uses local `git` CLI to commit & push only `data/cms-data.json` (falls back to GitHub API if configured).
 */
export async function syncCmsDataToGitHub(
  data: SiteData,
  reason?: string | null
): Promise<GitSyncResult> {
  if (process.env.AUTO_GIT_SYNC === "false") {
    return { synced: false, method: "none", skipped: true };
  }

  const serializedJson = JSON.stringify(data, null, 2) + "\n";
  const commitMessage = sanitizeCommitMessage(reason);
  const { token } = getGitHubConfig();

  // On Vercel serverless, local git CLI is not available — use GitHub API
  if (process.env.VERCEL) {
    if (!token) {
      return {
        synced: false,
        method: "none",
        error: "Add GITHUB_TOKEN in Vercel Environment Variables for auto-push.",
      };
    }
    try {
      return await syncViaGitHubApi(serializedJson, commitMessage);
    } catch (err: any) {
      console.error("GitHub API auto-sync failed:", err);
      return {
        synced: false,
        method: "github-api",
        error: err?.message || "GitHub API push failed",
      };
    }
  }

  // Locally: prefer local git CLI so local branch stays in sync with origin
  try {
    return await syncViaLocalGit(serializedJson, commitMessage);
  } catch (localErr: any) {
    console.error("Local git auto-sync failed:", localErr);
    if (token) {
      try {
        return await syncViaGitHubApi(serializedJson, commitMessage);
      } catch (apiErr: any) {
        console.error("GitHub API fallback failed:", apiErr);
        return {
          synced: false,
          method: "github-api",
          error: apiErr?.message || localErr?.message || "Auto-push failed",
        };
      }
    }
    return {
      synced: false,
      method: "local-git",
      error: localErr?.stderr?.trim() || localErr?.message || "Local git push failed",
    };
  }
}
