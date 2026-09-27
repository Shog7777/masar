import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

/** "2026-09-21" → "21 سبتمبر 2026" */
export function formatDate(iso: string, withYear = true) {
  const [y, m, d] = iso.split("-").map(Number);
  return withYear ? `${d} ${MONTHS[m - 1]} ${y}` : `${d} ${MONTHS[m - 1]}`;
}

export function sar(n: number) {
  return `${Math.round(n).toLocaleString("en-US")} ر.س`;
}

export function pct(n: number) {
  return `${Math.round(n)}%`;
}

/** The demo's "today" so every relative date stays stable. */
export const TODAY = "2026-09-27";

export function daysAgo(iso: string) {
  const ms = new Date(TODAY).getTime() - new Date(iso).getTime();
  return Math.round(ms / 86_400_000);
}
