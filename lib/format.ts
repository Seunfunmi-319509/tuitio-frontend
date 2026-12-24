// Formatting helpers shared across pages and components.
import { t } from "./i18n";

export function shortAddress(address: string, size = 4): string {
  if (address.length <= size * 2 + 3) return address;
  return `${address.slice(0, size)}…${address.slice(-size)}`;
}

// Contract amounts are integers in the token's smallest unit.
function stripTrailingZeros(s: string): string {
  const cleaned = s.replace(/0+$/, "");
  // Return empty string when all digits were zero (no fractional part).
  return cleaned.length > 0 ? cleaned : "";
}

/// Format a smallest-unit amount, without passing through JavaScript `number`
/// to avoid IEEE-754 precision loss for values above Number.MAX_SAFE_INTEGER.
/// Accepts string, number, or bigint; always converts to string internally.
export function formatAmount(
  amount: string | number | bigint,
  decimals: number,
  symbol: string,
): string {
  const s = String(amount);

  if (decimals === 0) {
    return `${s} ${symbol}`;
  }

  let wholePart: string;
  let fractionalPart: string;

  if (s.length <= decimals) {
    fractionalPart = s.padStart(decimals, "0");
    wholePart = "0";
  } else {
    wholePart = s.slice(0, s.length - decimals) || "0";
    fractionalPart = s.slice(s.length - decimals);
  }

  const fractional = stripTrailingZeros(fractionalPart);
  if (fractional === "") {
    return `${wholePart} ${symbol}`;
  }
  return `${wholePart}.${fractional} ${symbol}`;
}

export function formatTimestamp(seconds: number): string {
  if (!seconds) return "—";
  return new Date(seconds * 1000).toLocaleString();
}

export const GRANT_STATUS_LABEL: Record<string, string> = {
  active: t("grantStatus.active"),
  completed: t("grantStatus.completed"),
  cancelled: t("grantStatus.cancelled"),
};

export const TERM_STATUS_LABEL: Record<string, string> = {
  pending: t("termStatus.pending"),
  attested: t("termStatus.attested"),
  disputed: t("termStatus.disputed"),
  released: t("termStatus.released"),
  refunded: t("termStatus.refunded"),
};

// Colours are theme tokens defined in app/globals.css.
export const TERM_STATUS_STYLE: Record<string, string> = {
  pending: "bg-status-pending-bg text-status-pending",
  attested: "bg-status-attested-bg text-status-attested",
  disputed: "bg-status-disputed-bg text-status-disputed",
  released: "bg-status-released-bg text-status-released",
  refunded: "bg-status-refunded-bg text-status-refunded",
};

/// Solid fill and glyph for a term's marker on the milestone timeline. The glyph
/// means the status never depends on color alone.
export const TERM_STATUS_MARKER: Record<string, { style: string; glyph: string }> = {
  pending: { style: "border-neutral-600 bg-neutral-900 text-neutral-400", glyph: "○" },
  attested: { style: "border-amber-400 bg-amber-950 text-amber-300", glyph: "◷" },
  disputed: { style: "border-red-400 bg-red-950 text-red-300", glyph: "!" },
  released: { style: "border-emerald-400 bg-emerald-950 text-emerald-300", glyph: "✓" },
  refunded: { style: "border-sky-400 bg-sky-950 text-sky-300", glyph: "↩" },
};

/// Renders the time left until a unix timestamp as a coarse countdown.
/// Returns null once the moment has passed, so callers can switch UI.
export function countdownTo(unixSeconds: number, nowMs: number): string | null {
  if (!unixSeconds) return null;
  const remaining = unixSeconds * 1000 - nowMs;
  if (remaining <= 0) return null;

  const minutes = Math.floor(remaining / 60_000);
  const days = Math.floor(minutes / (60 * 24));
  const hours = Math.floor((minutes % (60 * 24)) / 60);
  const mins = minutes % 60;

  if (days > 0) return t("countdown.daysHours", { days, hours });
  if (hours > 0) return t("countdown.hoursMinutes", { hours, minutes: mins });
  if (mins > 0) return t("countdown.minutes", { minutes: mins });
  return t("countdown.underAMinute");
}

/// Renders a length of time as at most two coarse units, e.g. "3d 4h",
/// "5h 12m" or "under a minute". Used for durations rather than countdowns.
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 60) return "under a minute";
  const minutes = Math.floor(seconds / 60);
  const days = Math.floor(minutes / (60 * 24));
  const hours = Math.floor((minutes % (60 * 24)) / 60);
  const mins = minutes % 60;
  if (days > 0) return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  if (hours > 0) return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  return `${mins}m`;
}
