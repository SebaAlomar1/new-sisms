/** Shorten agency/technician display names for compact chart labels. */
export function shortTechnicianName(fullName: string): string {
  return fullName
    .replace(/\s*[—–-]\s*حساب الجهة\s*$/u, "")
    .replace(/\s*[—–-]\s*Agency account\s*$/iu, "")
    .replace(/^قسم\s+/u, "")
    .trim();
}

export function technicianChartLabelWidth(names: string[], min = 148, max = 200): number {
  const longest = names.reduce((m, n) => Math.max(m, shortTechnicianName(n).length), 0);
  return Math.min(max, Math.max(min, longest * 7 + 36));
}
