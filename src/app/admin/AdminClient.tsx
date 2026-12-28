"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Lock,
  LogOut,
  Plus,
  Save,
  Trash2,
  Edit3,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Eye,
  FolderKanban,
  Truck,
  Building2,
  HelpCircle,
  Upload,
  X,
  Rocket,
  Copy,
  Calendar,
} from "lucide-react";
import type { SiteData, StorageMode } from "@/lib/cmsStore";
import type { MachineryItem, ProjectItem } from "@/data/siteData";
import { isComingSoonActive } from "@/lib/launchMode";
import { CMS_SYNC_STORAGE_KEY } from "@/components/LaunchStatusWatcher";
import { LAUNCH_REVEAL_EVENT } from "@/components/LaunchRevealOverlay";
import {
  formatPhone10,
  isValidPhone10,
  PHONE_10_MAX_LENGTH,
  PHONE_10_PATTERN,
  PHONE_10_TITLE,
  toWhatsAppE164,
} from "@/lib/phoneFormat";

type TabId = "projects" | "machinery" | "company" | "extras" | "launch";

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = () => reject(new Error("Invalid image file"));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

async function uploadImageDataUrl(dataUrl: string): Promise<string> {
  if (!dataUrl.startsWith("data:image/")) return dataUrl;
  const res = await fetch("/api/admin/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dataUrl }),
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.url) {
    throw new Error(json?.error || `Image upload failed (HTTP ${res.status})`);
  }
  return json.url as string;
}

async function offloadEmbeddedImages(payload: SiteData): Promise<SiteData> {
  const cache = new Map<string, string>();
  const offload = async (src?: string): Promise<string | undefined> => {
    if (!src || !src.startsWith("data:image/")) return src;
    const hit = cache.get(src);
    if (hit) return hit;
    const url = await uploadImageDataUrl(src);
    cache.set(src, url);
    return url;
  };

  const projects = await Promise.all(
    payload.projects.map(async (proj) => {
      const nextImage = await offload(proj.image);
      const nextImages = Array.isArray(proj.images)
        ? ((await Promise.all(proj.images.map((img) => offload(img)))).filter(
            Boolean
          ) as string[])
        : proj.images;
      return {
        ...proj,
        ...(nextImage !== undefined ? { image: nextImage } : {}),
        ...(nextImages !== undefined ? { images: nextImages } : {}),
      };
    })
  );

  const machinery = await Promise.all(
    payload.machinery.map(async (item) => {
      const nextImage = await offload(item.image);
      return {
        ...item,
        ...(nextImage !== undefined ? { image: nextImage } : {}),
      };
    })
  );

  return {
    ...payload,
    projects,
    machinery,
  };
}

export default function AdminClient() {
  // Opening or returning to the admin panel resets the "view full site" preview cookie,
  // so the public domain tab always shows what real visitors see until "View Site" is clicked.
  useEffect(() => {
    const clearPreview = () => {
      fetch("/api/admin/preview?off=1", { cache: "no-store" }).catch(() => {});
    };
    clearPreview();
    window.addEventListener("focus", clearPreview);
    return () => window.removeEventListener("focus", clearPreview);
  }, []);

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [kvConfigured, setKvConfigured] = useState(false);
  const [storageMode, setStorageMode] = useState<StorageMode>("local");
  const [missingCloudDb, setMissingCloudDb] = useState(false);
  const [envForceComingSoon, setEnvForceComingSoon] = useState(false);

  // PIN Login state
  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const lastActivityRef = React.useRef<number>(Date.now());
  const lastHeartbeatRef = React.useRef<number>(Date.now());

  // CMS Data state
  const [data, setData] = useState<SiteData | null>(null);
  const adminVersionRef = React.useRef<string>("");
  const [activeTab, setActiveTab] = useState<TabId>("projects");
  const [saving, setSaving] = useState(false);
  const [hasUnsaved, setHasUnsaved] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Modals
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);
  const [editingMachinery, setEditingMachinery] = useState<MachineryItem | null>(null);
  const [isNewMachinery, setIsNewMachinery] = useState(false);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const loadData = async () => {
    const res = await fetch(`/api/admin/data?t=${Date.now()}`, {
      cache: "no-store",
    });
    if (res.status === 401) {
      await lockAdmin("Session expired. Please enter your Admin PIN again.");
      return;
    }
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
      setKvConfigured(Boolean(json.kvConfigured));
      if (json.storageMode) setStorageMode(json.storageMode);
      setMissingCloudDb(Boolean(json.missingCloudDb));
      setEnvForceComingSoon(Boolean(json.envForceComingSoon));
      if (json.version) adminVersionRef.current = json.version;
      setHasUnsaved(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/admin/auth?t=${Date.now()}`, {
          cache: "no-store",
        });
        const json = await res.json();
        setKvConfigured(Boolean(json.kvConfigured));
        if (json.storageMode) setStorageMode(json.storageMode);
        setMissingCloudDb(Boolean(json.missingCloudDb));

        let hasActiveTabSession = false;
        try {
          hasActiveTabSession =
            sessionStorage.getItem("methum_admin_unlocked") === "1";
        } catch {
          hasActiveTabSession = false;
        }

        if (json.authenticated && hasActiveTabSession) {
          lastActivityRef.current = Date.now();
          lastHeartbeatRef.current = Date.now();
          setAuthenticated(true);
          await loadData();
        } else if (json.authenticated && !hasActiveTabSession) {
          // Browser/tab was closed and reopened: force re-authentication
          await fetch("/api/admin/auth", { method: "DELETE" });
        }
      } finally {
        setCheckingAuth(false);
      }
    })();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || "Invalid PIN");
        return;
      }
      try {
        sessionStorage.setItem("methum_admin_unlocked", "1");
      } catch {
        // Ignore storage errors
      }
      lastActivityRef.current = Date.now();
      lastHeartbeatRef.current = Date.now();
      setAuthenticated(true);
      setPin("");
      await loadData();
    } catch {
      setAuthError("Network error. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  const lockAdmin = async (reason?: string) => {
    try {
      sessionStorage.removeItem("methum_admin_unlocked");
    } catch {
      // Ignore storage errors
    }
    await fetch("/api/admin/auth", { method: "DELETE" }).catch(() => {});
    setAuthenticated(false);
    setData(null);
    setPin("");
    if (reason) setAuthError(reason);
  };

  const handleLogout = async () => {
    await lockAdmin();
  };

  const updateData = (updater: (prev: SiteData) => SiteData) => {
    setData((prev) => {
      if (!prev) return prev;
      setHasUnsaved(true);
      return updater(prev);
    });
  };

  const handleSaveAll = async (
    overrideData?: SiteData,
    commitMessage?: string
  ): Promise<boolean> => {
    const rawPayload = overrideData || data;
    if (!rawPayload) return false;

    const phoneChecks: Array<[string, string | undefined]> = [
      ["Hotline 1 (Office)", rawPayload.contacts.hotlines?.[0]],
      ["Hotline 2 (Mobile / Yard)", rawPayload.contacts.hotlines?.[1]],
      [
        "WhatsApp Number",
        rawPayload.contacts.whatsappDisplay || rawPayload.contacts.whatsapp,
      ],
    ];
    for (const [label, val] of phoneChecks) {
      if (val && val.trim() && !isValidPhone10(val)) {
        showToast(
          "error",
          `${label} must be a valid 10-digit phone number (e.g. 077 123 4567).`
        );
        return false;
      }
    }

    setSaving(true);
    try {
      // Offload any embedded base64 images to /api/admin/upload so PUT /api/admin/data stays tiny
      const payload = await offloadEmbeddedImages(rawPayload);
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (commitMessage) {
        const safeHeader = commitMessage
          .replace(/[^\x20-\x7E]/g, "-")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 120);
        if (safeHeader) {
          headers["x-cms-commit-message"] = safeHeader;
        }
      }
      const res = await fetch("/api/admin/data", {
        method: "PUT",
        headers,
        body: JSON.stringify(payload),
        cache: "no-store",
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) {
        await lockAdmin(
          json.error || "Session expired. Please enter your Admin PIN again."
        );
        return false;
      }
      if (!res.ok) {
        if (res.status === 413) {
          showToast(
            "error",
            "Upload too large (413). Try fewer or smaller photos."
          );
          return false;
        }
        showToast(
          "error",
          json.error || `Failed to save changes (HTTP ${res.status}).`
        );
        return false;
      }
      if (json.data) {
        setData(json.data);
      } else if (overrideData) {
        setData(overrideData);
      }
      if (json.version) {
        adminVersionRef.current = json.version;
      }
      setHasUnsaved(false);

      // Notify any open public tabs in the same browser instantaneously (<50ms)
      if (typeof BroadcastChannel !== "undefined") {
        try {
          const ch = new BroadcastChannel("methum_cms_sync");
          ch.postMessage({ type: "cms-updated", ts: Date.now() });
          ch.close();
        } catch {
          // Ignore BroadcastChannel errors
        }
      }
      try {
        localStorage.setItem(CMS_SYNC_STORAGE_KEY, String(Date.now()));
      } catch {
        // Ignore localStorage errors
      }

      const baseMsg =
        json.storage === "mongodb"
          ? "Saved to Cloud DB"
          : json.storage === "kv"
          ? "Saved to Cloud KV"
          : "Saved locally";
      const gitSuffix = json.gitSync?.synced
        ? json.gitSync.skipped
          ? " & live!"
          : " & auto-pushed to GitHub!"
        : json.gitSync?.error
        ? ` (GitHub push skipped: ${json.gitSync.error})`
        : " & updated live!";
      showToast("success", `${baseMsg}${gitSuffix}`);
      return true;
    } catch (err: any) {
      const detail = err?.message ? ` (${err.message})` : "";
      showToast("error", `Network error while saving${detail}`);
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Auto-lock after 10 minutes of inactivity + sliding session heartbeat while active
  useEffect(() => {
    if (!authenticated) return;

    const IDLE_LIMIT_MS = 10 * 60 * 1000;
    const HEARTBEAT_MS = 2 * 60 * 1000;

    const markActive = () => {
      const now = Date.now();
      if (now - lastActivityRef.current >= IDLE_LIMIT_MS) {
        lockAdmin("Session locked after 10 minutes of inactivity.");
        return;
      }
      lastActivityRef.current = now;
      if (now - lastHeartbeatRef.current >= HEARTBEAT_MS) {
        lastHeartbeatRef.current = now;
        fetch("/api/admin/auth", { method: "PATCH" }).catch(() => {});
      }
    };

    const checkIdle = () => {
      if (Date.now() - lastActivityRef.current >= IDLE_LIMIT_MS) {
        lockAdmin("Session locked after 10 minutes of inactivity.");
      }
    };

    const events = ["mousedown", "keydown", "touchstart", "scroll"];
    events.forEach((ev) => window.addEventListener(ev, markActive, { passive: true }));
    document.addEventListener("visibilitychange", checkIdle);
    window.addEventListener("focus", checkIdle);
    const timer = setInterval(checkIdle, 15000);

    return () => {
      clearInterval(timer);
      events.forEach((ev) => window.removeEventListener(ev, markActive));
      document.removeEventListener("visibilitychange", checkIdle);
      window.removeEventListener("focus", checkIdle);
    };
  }, [authenticated]);

  useEffect(() => {
    if (!authenticated || hasUnsaved || editingProject || editingMachinery || saving) {
      return;
    }

    const syncAdmin = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch(`/api/launch-status?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = await res.json();
        if (
          json?.version &&
          adminVersionRef.current &&
          json.version !== adminVersionRef.current
        ) {
          await loadData();
        }
      } catch {
        // Ignore network errors
      }
    };

    const timer = setInterval(syncAdmin, 10000);
    window.addEventListener("focus", syncAdmin);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", syncAdmin);
    };
  }, [authenticated, hasUnsaved, editingProject, editingMachinery, saving]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#070b14] text-slate-200 flex items-center justify-center">
        <div className="text-sm text-slate-400 animate-pulse">
          Loading Admin Panel...
        </div>
      </div>
    );
  }

  // --- PIN LOGIN SCREEN ---
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#070b14] text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#0c1322] border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
              <Lock className="w-7 h-7" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                Methum Construction
              </div>
              <h1 className="text-2xl font-extrabold text-white mt-1">
                Admin Panel Login
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Enter your Admin Password to manage projects, machinery & site info.
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Admin Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  autoComplete="current-password"
                  autoFocus
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#070b14] border border-slate-700 focus:border-amber-500 rounded-xl px-4 py-3 text-white text-center text-base tracking-widest outline-none transition"
                />
              </div>
            </div>

            {authError && (
              <div className="flex items-center gap-2 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-extrabold text-sm transition cursor-pointer"
            >
              {loggingIn ? "Verifying..." : "Unlock Admin Panel"}
            </button>
          </form>

          <div className="text-center pt-2 border-t border-slate-800/80">
            <Link
              href="/"
              className="text-xs text-slate-400 hover:text-amber-400 transition"
            >
              ← Back to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED DASHBOARD ---
  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 pb-20">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-2xl border text-xs font-bold ${
            toast.type === "success"
              ? "bg-emerald-950/95 border-emerald-500/50 text-emerald-300"
              : "bg-rose-950/95 border-rose-500/50 text-rose-300"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#0b1120]/95 backdrop-blur border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo-intro.png"
              alt="Methum Construction"
              className="w-9 h-9 object-contain shrink-0"
            />
            <div>
              <div className="font-extrabold text-white text-sm sm:text-base leading-tight">
                Methum Construction — Admin
              </div>
              <div className="text-[10px] text-slate-400 flex items-center gap-2">
                <span
                  className={`inline-block w-2 h-2 rounded-full ${
                    kvConfigured ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                {storageMode === "mongodb"
                  ? "Cloud Storage (MongoDB)"
                  : kvConfigured
                  ? "Cloud Storage (Vercel KV)"
                  : "Local File Storage Mode"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {data && (
              <button
                type="button"
                onClick={() => setActiveTab("launch")}
                className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition cursor-pointer ${
                  isComingSoonActive(data.launch, envForceComingSoon)
                    ? "bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25"
                    : "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25"
                }`}
                title="Manage Website Launch Mode"
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isComingSoonActive(data.launch, envForceComingSoon)
                      ? "bg-amber-400 animate-pulse"
                      : "bg-emerald-400"
                  }`}
                />
                <span className="hidden md:inline">
                  {isComingSoonActive(data.launch, envForceComingSoon)
                    ? "Coming Soon (Locked)"
                    : "Site Live"}
                </span>
              </button>
            )}

            <Link
              href="/api/admin/preview"
              target="_blank"
              title="Admin-only: opens the full website even while locked"
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Site</span>
            </Link>

            <button
              onClick={() => handleSaveAll()}
              disabled={saving}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                hasUnsaved
                  ? "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20"
                  : "bg-emerald-600 hover:bg-emerald-500 text-white"
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : hasUnsaved ? "Save Changes*" : "Saved"}</span>
            </button>

            <button
              onClick={handleLogout}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-rose-950/60 border border-slate-700 hover:border-rose-500/40 text-slate-300 hover:text-rose-300 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              title="Lock & Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lock</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {missingCloudDb && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-950/40 p-4 flex items-start gap-3 text-xs text-rose-200">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-extrabold text-rose-300 text-sm">
                Cloud Database Not Connected on Production Domain
              </div>
              <p className="text-rose-200/90 leading-relaxed">
                To connect your Admin Panel and live <strong>.com</strong> website in real time on Vercel, add{" "}
                <code className="px-1.5 py-0.5 rounded bg-black/40 text-amber-300 font-mono">MONGODB_URI</code>{" "}
                (and optional <code className="px-1.5 py-0.5 rounded bg-black/40 text-amber-300 font-mono">MONGODB_DB</code>) in{" "}
                <strong>Vercel Dashboard → Project Settings → Environment Variables</strong>, then click <strong>Redeploy</strong>.
              </p>
            </div>
          </div>
        )}

        {envForceComingSoon && (
          <div className="rounded-2xl border border-amber-500/40 bg-amber-950/30 p-3.5 flex items-center gap-3 text-xs text-amber-200">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Note: Environment variable <code className="font-mono text-amber-300">COMING_SOON=true</code> is currently forcing the &quot;Launching Soon&quot; lock. Set <code className="font-mono text-amber-300">COMING_SOON=false</code> (or remove it) in your hosting environment variables to control launch mode freely from here.
            </span>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
          {[
            {
              id: "projects" as TabId,
              label: `Projects (${data?.projects.length ?? 0})`,
              icon: FolderKanban,
            },
            {
              id: "machinery" as TabId,
              label: `Machinery & Equipment (${data?.machinery.length ?? 0})`,
              icon: Truck,
            },
            {
              id: "company" as TabId,
              label: "Company, Contacts & Leadership",
              icon: Building2,
            },
            {
              id: "extras" as TabId,
              label: "Divisions, Partners & FAQs",
              icon: HelpCircle,
            },
            {
              id: "launch" as TabId,
              label: "Launch Mode",
              icon: Rocket,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                  active
                    ? "bg-amber-500 text-slate-950"
                    : "bg-[#0c1322] text-slate-300 hover:bg-slate-800 border border-slate-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {!data ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            Loading website data...
          </div>
        ) : (
          <>
            {/* TAB 1: PROJECTS */}
            {activeTab === "projects" && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-white">
                      Projects Management
                    </h2>
                    <p className="text-xs text-slate-400">
                      Add new or ongoing projects, update statuses, or edit existing ones.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setIsNewProject(true);
                      setEditingProject({
                        id: `project-${Date.now()}`,
                        title: "",
                        category: "Roads & Highways",
                        client: "",
                        location: "",
                        year: new Date().getFullYear().toString(),
                        status: "Ongoing",
                        scope: "",
                        highlights: [],
                      });
                    }}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 self-start cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Project</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.projects.map((proj) => (
                    <div
                      key={proj.id}
                      className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                            {proj.category}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              proj.status === "Ongoing"
                                ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            }`}
                          >
                            {proj.status} ({proj.year})
                          </span>
                        </div>
                        <h3 className="font-bold text-white text-sm line-clamp-2">
                          {proj.title}
                        </h3>
                        <div className="text-[11px] text-slate-400 space-y-0.5">
                          <div>Client: {proj.client}</div>
                          <div>Location: {proj.location}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-3 border-t border-slate-800">
                        <button
                          onClick={() => {
                            setIsNewProject(false);
                            setEditingProject({ ...proj });
                          }}
                          className="flex-1 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={async () => {
                            if (!data || !confirm(`Delete "${proj.title}"?`)) return;
                            const nextData: SiteData = {
                              ...data,
                              projects: data.projects.filter((p) => p.id !== proj.id),
                            };
                            await handleSaveAll(
                              nextData,
                              `cms: remove project "${proj.title}"`
                            );
                          }}
                          className="px-3 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-bold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: MACHINERY */}
            {activeTab === "machinery" && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-white">
                      Machinery & Equipment (Rent / Sale)
                    </h2>
                    <p className="text-xs text-slate-400">
                      Add equipment for rent or sale with technical specs, rates, and photos.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setIsNewMachinery(true);
                      setEditingMachinery({
                        id: `machine-${Date.now()}`,
                        name: "",
                        category: "Excavator",
                        type: "rent",
                        specs: {
                          operator: "Operator Included",
                        },
                        rateOrPrice: "Contact for Pricing",
                        availability: "Available",
                        badge: "Fleet Ready",
                        icon: "🚜",
                        image: "",
                      });
                    }}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 self-start cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Equipment</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.machinery.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2.5">
                        {item.image && (
                          <div className="h-32 w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 uppercase">
                            {item.type === "both"
                              ? "Rent & Sale"
                              : item.type === "sale"
                              ? "For Sale"
                              : "For Rent"}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-400">
                            {item.availability}
                          </span>
                        </div>
                        <h3 className="font-bold text-white text-sm">
                          {item.icon} {item.name}
                        </h3>
                        <div className="text-[11px] text-slate-400 space-y-0.5">
                          <div>Category: {item.category}</div>
                          <div>Rate/Price: {item.rateOrPrice}</div>
                          {item.specs.weightOrCap && (
                            <div>Weight/Cap: {item.specs.weightOrCap}</div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-3 border-t border-slate-800">
                        <button
                          onClick={() => {
                            setIsNewMachinery(false);
                            const { hoursUsed: _removedHours, ...restSpecs } = item.specs;
                            const normalizedOperator =
                              item.type === "rent"
                                ? /not\s+included|without\s+operator/i.test(
                                    restSpecs.operator || ""
                                  )
                                  ? "Operator Not Included"
                                  : "Operator Included"
                                : "";
                            setEditingMachinery({
                              ...item,
                              specs: {
                                ...restSpecs,
                                operator: normalizedOperator,
                              },
                            });
                          }}
                          className="flex-1 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={async () => {
                            if (!data || !confirm(`Delete "${item.name}"?`)) return;
                            const nextData: SiteData = {
                              ...data,
                              machinery: data.machinery.filter((m) => m.id !== item.id),
                            };
                            await handleSaveAll(
                              nextData,
                              `cms: remove equipment "${item.name}"`
                            );
                          }}
                          className="px-3 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-bold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: COMPANY, CONTACTS & LEADERSHIP */}
            {activeTab === "company" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Company Info */}
                <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-6 space-y-4">
                  <h3 className="text-base font-extrabold text-amber-400">
                    Company & Registration
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <Field
                      label="Company Name"
                      value={data.company.name}
                      onChange={(v) =>
                        updateData((p) => ({
                          ...p,
                          company: { ...p.company, name: v, legalName: v },
                        }))
                      }
                    />
                    <Field
                      label="Tagline"
                      value={data.company.tagline}
                      onChange={(v) =>
                        updateData((p) => ({
                          ...p,
                          company: { ...p.company, tagline: v },
                        }))
                      }
                    />
                    <Field
                      label="CIDA Grading"
                      value={data.company.cidaGrading}
                      onChange={(v) =>
                        updateData((p) => ({
                          ...p,
                          company: { ...p.company, cidaGrading: v },
                        }))
                      }
                    />
                    <Field
                      label="CIDA Reg No"
                      value={data.company.cidaRegNo}
                      onChange={(v) =>
                        updateData((p) => ({
                          ...p,
                          company: { ...p.company, cidaRegNo: v },
                        }))
                      }
                    />
                    <Field
                      label="BR No"
                      value={data.company.brNo}
                      onChange={(v) =>
                        updateData((p) => ({
                          ...p,
                          company: {
                            ...p.company,
                            brNo: v,
                            businessRegistration: `BR No: ${v}`,
                          },
                        }))
                      }
                    />
                    <Field
                      label="Established Year"
                      value={data.company.establishedYear}
                      onChange={(v) =>
                        updateData((p) => ({
                          ...p,
                          company: { ...p.company, establishedYear: v },
                        }))
                      }
                    />
                  </div>
                </div>

                {/* Contact Info */}
                <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-6 space-y-4">
                  <h3 className="text-base font-extrabold text-amber-400">
                    Contact Details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <Field
                      label="Head Office Address"
                      value={data.contacts.headOffice.address}
                      onChange={(v) =>
                        updateData((p) => ({
                          ...p,
                          contacts: {
                            ...p.contacts,
                            headOffice: { ...p.contacts.headOffice, address: v },
                          },
                        }))
                      }
                    />
                    <Field
                      label="Machinery Yard Address"
                      value={data.contacts.machineryYard.address}
                      onChange={(v) =>
                        updateData((p) => ({
                          ...p,
                          contacts: {
                            ...p.contacts,
                            machineryYard: {
                              ...p.contacts.machineryYard,
                              address: v,
                            },
                          },
                        }))
                      }
                    />
                    <Field
                      label="Hotline 1 (Office)"
                      type="tel"
                      inputMode="numeric"
                      maxLength={PHONE_10_MAX_LENGTH}
                      pattern={PHONE_10_PATTERN}
                      title={PHONE_10_TITLE}
                      placeholder="e.g. 055 225 0610"
                      value={formatPhone10(data.contacts.hotlines[0] || "")}
                      onChange={(v) =>
                        updateData((p) => {
                          const h = [...p.contacts.hotlines];
                          h[0] = formatPhone10(v);
                          return { ...p, contacts: { ...p.contacts, hotlines: h } };
                        })
                      }
                    />
                    <Field
                      label="Hotline 2 (Mobile / Yard)"
                      type="tel"
                      inputMode="numeric"
                      maxLength={PHONE_10_MAX_LENGTH}
                      pattern={PHONE_10_PATTERN}
                      title={PHONE_10_TITLE}
                      placeholder="e.g. 077 726 5015"
                      value={formatPhone10(data.contacts.hotlines[1] || "")}
                      onChange={(v) =>
                        updateData((p) => {
                          const h = [...p.contacts.hotlines];
                          h[1] = formatPhone10(v);
                          return { ...p, contacts: { ...p.contacts, hotlines: h } };
                        })
                      }
                    />
                    <Field
                      label="WhatsApp Number (10 digits)"
                      type="tel"
                      inputMode="numeric"
                      maxLength={PHONE_10_MAX_LENGTH}
                      pattern={PHONE_10_PATTERN}
                      title={PHONE_10_TITLE}
                      placeholder="e.g. 077 726 5015"
                      value={formatPhone10(
                        data.contacts.whatsappDisplay || data.contacts.whatsapp || ""
                      )}
                      onChange={(v) => {
                        const formatted = formatPhone10(v);
                        updateData((p) => ({
                          ...p,
                          contacts: {
                            ...p.contacts,
                            whatsappDisplay: formatted,
                            whatsapp: toWhatsAppE164(formatted),
                          },
                        }));
                      }}
                    />
                    <Field
                      label="Email Address"
                      value={data.contacts.email}
                      onChange={(v) =>
                        updateData((p) => ({
                          ...p,
                          contacts: { ...p.contacts, email: v, tendersEmail: v },
                        }))
                      }
                    />
                    <div className="sm:col-span-2">
                      <Field
                        label="Working Hours"
                        value={data.contacts.workingHours}
                        onChange={(v) =>
                          updateData((p) => ({
                            ...p,
                            contacts: { ...p.contacts, workingHours: v },
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Leadership */}
                <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-6 space-y-4">
                  <h3 className="text-base font-extrabold text-amber-400">
                    Leadership & Founder Message
                  </h3>
                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Field
                        label="Director Name"
                        value={data.leadership.directorName}
                        onChange={(v) =>
                          updateData((p) => ({
                            ...p,
                            leadership: { ...p.leadership, directorName: v },
                          }))
                        }
                      />
                      <Field
                        label="Director Title"
                        value={data.leadership.title}
                        onChange={(v) =>
                          updateData((p) => ({
                            ...p,
                            leadership: { ...p.leadership, title: v },
                          }))
                        }
                      />
                    </div>
                    <Field
                      label="Portrait Image URL"
                      value={data.leadership.image}
                      onChange={(v) =>
                        updateData((p) => ({
                          ...p,
                          leadership: { ...p.leadership, image: v },
                        }))
                      }
                    />
                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">
                        Founder Message
                      </label>
                      <textarea
                        rows={4}
                        value={data.leadership.message}
                        onChange={(e) =>
                          updateData((p) => ({
                            ...p,
                            leadership: { ...p.leadership, message: e.target.value },
                          }))
                        }
                        className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-6 space-y-4">
                  <h3 className="text-base font-extrabold text-amber-400">
                    Hero Key Stats (4 Cards)
                  </h3>
                  <div className="space-y-3 text-xs">
                    {data.stats.map((st, idx) => (
                      <div key={idx} className="grid grid-cols-2 gap-3">
                        <Field
                          label={`Stat ${idx + 1} Value`}
                          value={st.value}
                          onChange={(v) =>
                            updateData((p) => {
                              const stats = [...p.stats];
                              stats[idx] = { ...stats[idx], value: v };
                              return { ...p, stats };
                            })
                          }
                        />
                        <Field
                          label={`Stat ${idx + 1} Label`}
                          value={st.label}
                          onChange={(v) =>
                            updateData((p) => {
                              const stats = [...p.stats];
                              stats[idx] = { ...stats[idx], label: v };
                              return { ...p, stats };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: DIVISIONS, PARTNERS & FAQS */}
            {activeTab === "extras" && (
              <div className="space-y-6">
                {/* Partners */}
                <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-6 space-y-3">
                  <h3 className="text-base font-extrabold text-amber-400">
                    Government & Institutional Partners (One per line)
                  </h3>
                  <textarea
                    rows={5}
                    value={data.partners.join("\n")}
                    onChange={(e) =>
                      updateData((p) => ({
                        ...p,
                        partners: e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      }))
                    }
                    className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                  />
                </div>

                {/* FAQs */}
                <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-amber-400">
                      Frequently Asked Questions
                    </h3>
                    <button
                      onClick={() =>
                        updateData((p) => ({
                          ...p,
                          faqs: [...p.faqs, { q: "New Question?", a: "Answer..." }],
                        }))
                      }
                      className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add FAQ
                    </button>
                  </div>
                  <div className="space-y-4">
                    {data.faqs.map((faq, idx) => (
                      <div
                        key={idx}
                        className="bg-[#070b14] border border-slate-800 rounded-xl p-4 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-amber-400 font-bold">
                            FAQ #{idx + 1}
                          </span>
                          <button
                            onClick={() =>
                              updateData((p) => ({
                                ...p,
                                faqs: p.faqs.filter((_, i) => i !== idx),
                              }))
                            }
                            className="text-rose-400 hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          value={faq.q}
                          onChange={(e) =>
                            updateData((p) => {
                              const faqs = [...p.faqs];
                              faqs[idx] = { ...faqs[idx], q: e.target.value };
                              return { ...p, faqs };
                            })
                          }
                          placeholder="Question"
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-amber-500"
                        />
                        <textarea
                          rows={2}
                          value={faq.a}
                          onChange={(e) =>
                            updateData((p) => {
                              const faqs = [...p.faqs];
                              faqs[idx] = { ...faqs[idx], a: e.target.value };
                              return { ...p, faqs };
                            })
                          }
                          placeholder="Answer"
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-amber-500"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: LAUNCH MODE & COMING SOON CONTROL */}
            {activeTab === "launch" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                    <Rocket className="w-5 h-5 text-amber-400" />
                    <span>Website Launch &amp; &quot;Coming Soon&quot; Control</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Connect your domain days ahead of launch, keep a professional &quot;Launching Soon&quot; screen visible to the public, and go live in 1 click at the exact launch moment.
                  </p>
                </div>

                {/* Master 1-Click Live / Lock Card */}
                <div
                  className={`rounded-2xl border p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 ${
                    isComingSoonActive(data.launch, envForceComingSoon)
                      ? "bg-amber-500/10 border-amber-500/40"
                      : "bg-emerald-500/10 border-emerald-500/40"
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          isComingSoonActive(data.launch, envForceComingSoon)
                            ? "bg-amber-400 animate-ping"
                            : "bg-emerald-400"
                        }`}
                      />
                      <span
                        className={
                          isComingSoonActive(data.launch, envForceComingSoon)
                            ? "text-amber-300"
                            : "text-emerald-300"
                        }
                      >
                        {isComingSoonActive(data.launch, envForceComingSoon)
                          ? "Public Status: Locked ('Launching Soon' Screen Active)"
                          : "Public Status: Website is LIVE to Everyone"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                      {isComingSoonActive(data.launch, envForceComingSoon)
                        ? "Visitors opening your domain currently see the official Launching Soon countdown & contact screen. You and your client can still preview the full website anytime using the secret preview link below."
                        : "Your full Methum Construction website is currently live and accessible to all visitors."}
                    </p>
                  </div>

                  <div className="shrink-0">
                    {isComingSoonActive(data.launch, envForceComingSoon) ? (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={async () => {
                          const nextData: SiteData = {
                            ...data,
                            launch: { ...data.launch, enabled: false },
                          };
                          await handleSaveAll(nextData);
                        }}
                        className="w-full md:w-auto px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-black text-xs sm:text-sm tracking-wide uppercase flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/25 transition cursor-pointer"
                      >
                        <Rocket className="w-4 h-4" />
                        <span>
                          {saving ? "Publishing Live..." : "Launch Website Live Now"}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={async () => {
                          const nextData: SiteData = {
                            ...data,
                            launch: { ...data.launch, enabled: true },
                          };
                          await handleSaveAll(nextData);
                        }}
                        className="w-full md:w-auto px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition cursor-pointer"
                      >
                        <Lock className="w-4 h-4" />
                        <span>
                          {saving
                            ? "Enabling Lock..."
                            : 'Enable "Launching Soon" Lock'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Countdown & Screen Message Configuration */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
                    <h3 className="text-sm font-extrabold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>Scheduled Launch Date &amp; Countdown</span>
                    </h3>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1.5">
                        Target Launch Date &amp; Time (Sri Lanka Time • GMT+5:30)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="datetime-local"
                          value={data.launch?.launchDate || ""}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              launch: {
                                ...p.launch,
                                launchDate: e.target.value,
                              },
                            }))
                          }
                          className="flex-1 bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2.5 text-white outline-none focus:border-amber-500"
                        />
                        {data.launch?.launchDate && (
                          <button
                            type="button"
                            onClick={() =>
                              updateData((p) => ({
                                ...p,
                                launch: { ...p.launch, launchDate: "" },
                              }))
                            }
                            className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1.5">
                        Leave empty if you want a clean &quot;Launching Soon&quot; screen without a countdown clock.
                      </p>
                    </div>

                    <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#070b14] border border-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={data.launch?.autoUnlock ?? true}
                        onChange={(e) =>
                          updateData((p) => ({
                            ...p,
                            launch: {
                              ...p.launch,
                              autoUnlock: e.target.checked,
                            },
                          }))
                        }
                        className="mt-0.5 accent-amber-500 w-4 h-4"
                      />
                      <div>
                        <div className="font-bold text-white">
                          Auto-Launch when countdown reaches 00:00:00
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                          Automatically unlocks and reveals the full live website at the exact scheduled Sri Lanka time — ideal for auspicious time (Nekatha) or ceremony launches.
                        </div>
                      </div>
                    </label>
                  </div>

                  <div className="bg-[#0c1322] border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
                    <h3 className="text-sm font-extrabold text-amber-400 uppercase tracking-wider">
                      Launch Screen Text &amp; Preview Links
                    </h3>

                    <Field
                      label="Launch Screen Headline"
                      value={data.launch?.headline || ""}
                      onChange={(v) =>
                        updateData((p) => ({
                          ...p,
                          launch: { ...p.launch, headline: v },
                        }))
                      }
                    />

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">
                        Launch Screen Message
                      </label>
                      <textarea
                        rows={3}
                        value={data.launch?.message || ""}
                        onChange={(e) =>
                          updateData((p) => ({
                            ...p,
                            launch: { ...p.launch, message: e.target.value },
                          }))
                        }
                        className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="pt-2 border-t border-slate-800 flex flex-wrap gap-2.5">
                      <Link
                        href="/?coming_soon=1"
                        target="_blank"
                        className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold inline-flex items-center gap-1.5 transition"
                      >
                        <Eye className="w-3.5 h-3.5 text-amber-400" />
                        <span>Preview Coming Soon Screen</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => {
                          window.dispatchEvent(
                            new CustomEvent(LAUNCH_REVEAL_EVENT, {
                              detail: { manualPreview: true },
                            })
                          );
                        }}
                        className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold inline-flex items-center gap-1.5 border border-amber-500/30 transition cursor-pointer"
                      >
                        <Rocket className="w-3.5 h-3.5 text-amber-400" />
                        <span>Preview Ribbon Cut</span>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          const url = `${window.location.origin}/?preview=1`;
                          try {
                            await navigator.clipboard.writeText(url);
                            showToast(
                              "success",
                              "Copied secret client preview link (/?preview=1)!"
                            );
                          } catch {
                            showToast("error", `Preview URL: ${url}`);
                          }
                        }}
                        className="px-3.5 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Client Full-Site Preview Link</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveAll()}
                        disabled={saving}
                        className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{saving ? "Saving..." : "Save Launch Settings"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* PROJECT EDIT MODAL */}
      {editingProject && (
        <Modal
          title={isNewProject ? "Add New Project" : "Edit Project"}
          onClose={() => setEditingProject(null)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!data) return;
              const prevProject = isNewProject
                ? undefined
                : data.projects.find((p) => p.id === editingProject.id);
              const normalizedProject: ProjectItem = { ...editingProject };
              if (normalizedProject.status === "Completed") {
                if (isNewProject || prevProject?.status !== "Completed") {
                  normalizedProject.completedAt =
                    normalizedProject.completedAt || new Date().toISOString();
                } else if (prevProject?.completedAt) {
                  normalizedProject.completedAt = prevProject.completedAt;
                }
              } else {
                delete normalizedProject.completedAt;
              }
              const nextProjects = isNewProject
                ? [normalizedProject, ...data.projects]
                : data.projects.map((p) =>
                    p.id === normalizedProject.id ? normalizedProject : p
                  );
              const nextData = { ...data, projects: nextProjects };
              const saved = await handleSaveAll(
                nextData,
                `cms: ${isNewProject ? "add" : "update"} project "${normalizedProject.title}"`
              );
              if (saved) {
                setEditingProject(null);
              }
            }}
            className="space-y-3 text-xs"
          >
            <Field
              label="Project Title"
              required
              value={editingProject.title}
              onChange={(v) => setEditingProject({ ...editingProject, title: v })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Status
                </label>
                <select
                  value={editingProject.status}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      status: e.target.value as ProjectItem["status"],
                    })
                  }
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none"
                >
                  <option value="Ongoing">Ongoing</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Category
                </label>
                <select
                  value={editingProject.category}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      category: e.target.value as ProjectItem["category"],
                    })
                  }
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none"
                >
                  <option value="Roads & Highways">Roads & Highways</option>
                  <option value="Building Construction">Building Construction</option>
                  <option value="Infrastructure">Infrastructure</option>
                  <option value="Sports & Recreational Infrastructure">Sports & Recreational Infrastructure</option>
                  <option value="Building Renovation & Maintenance">Building Renovation & Maintenance</option>
                </select>
              </div>
              <Field
                label="Year"
                required
                value={editingProject.year}
                onChange={(v) => setEditingProject({ ...editingProject, year: v })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field
                label="Client"
                required
                value={editingProject.client}
                onChange={(v) =>
                  setEditingProject({ ...editingProject, client: v })
                }
              />
              <Field
                label="Location"
                required
                value={editingProject.location}
                onChange={(v) =>
                  setEditingProject({ ...editingProject, location: v })
                }
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">
                Project Scope / Description
              </label>
              <textarea
                rows={3}
                required
                value={editingProject.scope}
                onChange={(e) =>
                  setEditingProject({ ...editingProject, scope: e.target.value })
                }
                className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">
                Key Highlights (one per line)
              </label>
              <textarea
                rows={3}
                value={editingProject.highlights.join("\n")}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    highlights: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-500"
              />
            </div>

            {/* Project Photos (shown in popup on website) */}
            <div className="space-y-2">
              <label className="block text-slate-400 font-semibold">
                Site Photos (2-3 recommended)
              </label>
              {(editingProject.images || []).length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {(editingProject.images || []).map((src, i) => (
                    <div key={i} className="relative w-20 h-16 rounded-lg overflow-hidden border border-slate-700">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProject({
                            ...editingProject,
                            images: (editingProject.images || []).filter((_, idx) => idx !== i),
                          })
                        }
                        className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 hover:bg-red-500 text-white flex items-center justify-center cursor-pointer"
                        aria-label="Remove photo"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-amber-400" />
                <span>Upload Photos from Device</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files || []);
                    e.target.value = "";
                    if (!files.length) return;
                    try {
                      const added: string[] = [];
                      for (const f of files) {
                        const dataUrl = await compressImageToDataUrl(f);
                        const url = await uploadImageDataUrl(dataUrl);
                        added.push(url);
                      }
                      setEditingProject((prev) =>
                        prev ? { ...prev, images: [...(prev.images || []), ...added].slice(0, 6) } : prev
                      );
                    } catch (err: any) {
                      showToast("error", err?.message || "Could not upload image file.");
                    }
                  }}
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold cursor-pointer"
              >
                {isNewProject ? "Add & Save" : "Update & Save"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* MACHINERY EDIT MODAL */}
      {editingMachinery && (
        <Modal
          title={isNewMachinery ? "Add New Equipment" : "Edit Equipment"}
          onClose={() => setEditingMachinery(null)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!data) return;
              const { hoursUsed: _removedHours, ...restSpecs } =
                editingMachinery.specs;
              const cleanedItem: MachineryItem = {
                ...editingMachinery,
                rateOrPrice: "Contact for Pricing",
                specs: {
                  ...restSpecs,
                  operator:
                    editingMachinery.type === "rent"
                      ? restSpecs.operator === "Operator Not Included"
                        ? "Operator Not Included"
                        : "Operator Included"
                      : "",
                },
              };
              const nextMachinery = isNewMachinery
                ? [cleanedItem, ...data.machinery]
                : data.machinery.map((m) =>
                    m.id === cleanedItem.id ? cleanedItem : m
                  );
              const nextData = { ...data, machinery: nextMachinery };
              const saved = await handleSaveAll(
                nextData,
                `cms: ${isNewMachinery ? "add" : "update"} equipment "${cleanedItem.name}"`
              );
              if (saved) {
                setEditingMachinery(null);
              }
            }}
            className="space-y-3 text-xs"
          >
            <Field
              label="Equipment Name"
              required
              value={editingMachinery.name}
              onChange={(v) =>
                setEditingMachinery({ ...editingMachinery, name: v })
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Category
                </label>
                <select
                  value={editingMachinery.category}
                  onChange={(e) =>
                    setEditingMachinery({
                      ...editingMachinery,
                      category: e.target.value as MachineryItem["category"],
                    })
                  }
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none"
                >
                  <option value="Excavator">Excavator</option>
                  <option value="Roller">Roller</option>
                  <option value="Backhoe">Backhoe</option>
                  <option value="Truck">Truck</option>
                  <option value="Specialized">Specialized</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Listing Type
                </label>
                <select
                  value={editingMachinery.type}
                  onChange={(e) => {
                    const nextType = e.target.value as MachineryItem["type"];
                    setEditingMachinery({
                      ...editingMachinery,
                      type: nextType,
                      specs: {
                        ...editingMachinery.specs,
                        operator:
                          nextType === "rent"
                            ? editingMachinery.specs.operator ===
                              "Operator Not Included"
                              ? "Operator Not Included"
                              : "Operator Included"
                            : "",
                      },
                    });
                  }}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none"
                >
                  <option value="rent">For Rent</option>
                  <option value="sale">For Sale</option>
                  <option value="both">Both (Rent & Sale)</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Availability
                </label>
                <select
                  value={editingMachinery.availability}
                  onChange={(e) =>
                    setEditingMachinery({
                      ...editingMachinery,
                      availability: e.target.value as MachineryItem["availability"],
                    })
                  }
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="Reserved">Reserved</option>
                  <option value="In-Fleet">In-Fleet</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Rate or Price
                </label>
                <input
                  type="text"
                  readOnly
                  value="Contact for Pricing"
                  className="w-full bg-[#070b14]/60 border border-slate-700/80 rounded-xl px-3 py-2 text-slate-300 outline-none cursor-not-allowed"
                />
              </div>
              <Field
                label="Badge (e.g. Fleet Ready, FOR SALE)"
                value={editingMachinery.badge}
                onChange={(v) =>
                  setEditingMachinery({ ...editingMachinery, badge: v })
                }
              />
            </div>

            {editingMachinery.type === "rent" && (
              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Operator Info
                </label>
                <select
                  value={
                    editingMachinery.specs.operator === "Operator Not Included"
                      ? "Operator Not Included"
                      : "Operator Included"
                  }
                  onChange={(e) =>
                    setEditingMachinery({
                      ...editingMachinery,
                      specs: {
                        ...editingMachinery.specs,
                        operator: e.target.value,
                      },
                    })
                  }
                  className="w-full bg-[#070b14] border border-slate-700 focus:border-amber-500 rounded-xl px-3 py-2 text-white outline-none"
                >
                  <option value="Operator Included">Operator Included</option>
                  <option value="Operator Not Included">
                    Operator Not Included
                  </option>
                </select>
              </div>
            )}

            {/* Image URL or Upload */}
            <div className="space-y-2">
              <Field
                label="Photo URL (or upload below)"
                value={editingMachinery.image || ""}
                onChange={(v) =>
                  setEditingMachinery({ ...editingMachinery, image: v })
                }
              />
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-amber-400" />
                <span>Upload Photo from Device</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const compressed = await compressImageToDataUrl(file);
                      const uploadedUrl = await uploadImageDataUrl(compressed);
                      setEditingMachinery({
                        ...editingMachinery,
                        image: uploadedUrl,
                      });
                    } catch (err: any) {
                      showToast("error", err?.message || "Could not upload image file.");
                    }
                  }}
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditingMachinery(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold cursor-pointer"
              >
                {isNewMachinery ? "Add & Save" : "Update & Save"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  required = false,
  type = "text",
  inputMode,
  maxLength,
  pattern,
  title,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  maxLength?: number;
  pattern?: string;
  title?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-slate-400 font-semibold mb-1">{label}</label>
      <input
        type={type}
        inputMode={inputMode}
        maxLength={maxLength}
        pattern={pattern}
        title={title}
        placeholder={placeholder}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-500"
      />
    </div>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-[#0c1322] border border-slate-700 rounded-2xl p-6 shadow-2xl space-y-4 my-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-extrabold text-white">{title}</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
