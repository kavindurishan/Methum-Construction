/**
 * Sri Lankan 10-digit phone number utilities.
 * Enforces digits-only, max 10 digits, formatted as `XXX XXX XXXX` (e.g. `077 123 4567`).
 */

export const PHONE_10_MAX_LENGTH = 12; // 10 digits + 2 spaces ("077 123 4567")
export const PHONE_10_PATTERN = "[0-9]{3} [0-9]{3} [0-9]{4}";
export const PHONE_10_TITLE =
  "Please enter a valid 10-digit phone number (e.g. 077 123 4567)";

/**
 * Extracts up to 10 local digits from raw input.
 * Automatically normalizes pasted +94 / 94XXXXXXXXX numbers to 0XXXXXXXXX.
 */
export function extractPhoneDigits(raw: string): string {
  const trimmed = (raw || "").trim();
  let digits = trimmed.replace(/\D/g, "");

  if (
    (trimmed.startsWith("+94") && digits.startsWith("94")) ||
    (digits.startsWith("94") && digits.length >= 11)
  ) {
    digits = `0${digits.slice(2)}`;
  }

  return digits.slice(0, 10);
}

/**
 * Formats any raw input into the 10-digit Sri Lankan phone structure: `XXX XXX XXXX`.
 */
export function formatPhone10(raw: string): string {
  const digits = extractPhoneDigits(raw);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 10)}`;
}

/**
 * Returns true only when the phone number has exactly 10 digits.
 */
export function isValidPhone10(value: string): boolean {
  return extractPhoneDigits(value).length === 10;
}

/**
 * Converts a 10-digit Sri Lankan local number (e.g. `077 726 5015`) into E.164 (`+94777265015`)
 * for WhatsApp `wa.me` links.
 */
export function toWhatsAppE164(raw: string): string {
  const digits = extractPhoneDigits(raw);
  if (!digits) return "";
  if (digits.startsWith("0")) {
    return `+94${digits.slice(1)}`;
  }
  return `+94${digits}`;
}
