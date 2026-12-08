import type { LaunchSettings } from "@/data/siteData";

/**
 * Parses a datetime string (such as HTML datetime-local "2026-12-20T09:30")
 * explicitly in Sri Lanka Standard Time (UTC+05:30) if no timezone offset is present,
 * ensuring Vercel UTC servers and Sri Lankan client browsers unlock at the exact same second.
 */
export function parseSriLankaLaunchDate(raw?: string): Date | null {
  if (!raw || !raw.trim()) return null;
  const trimmed = raw.trim();

  // Already includes Z or +/-HH:MM offset
  const hasOffset = /([zZ]|[+-]\d{2}:\d{2})$/.test(trimmed);
  let iso = trimmed;
  if (!hasOffset) {
    // HTML datetime-local gives YYYY-MM-DDTHH:mm or YYYY-MM-DDTHH:mm:ss
    const timePart = trimmed.split("T")[1] || "";
    const colonCount = (timePart.match(/:/g) || []).length;
    iso = colonCount === 1 ? `${trimmed}:00+05:30` : `${trimmed}+05:30`;
  }

  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function isComingSoonActive(
  launch?: LaunchSettings,
  envForceComingSoon = false
): boolean {
  if (envForceComingSoon) return true;
  if (!launch?.enabled) return false;

  if (launch.autoUnlock && launch.launchDate) {
    const target = parseSriLankaLaunchDate(launch.launchDate);
    if (target && Date.now() >= target.getTime()) {
      return false;
    }
  }

  return true;
}
