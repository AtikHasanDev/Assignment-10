export const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function inSeason(season: string, month: string) {
  const current = months.indexOf(month);
  if (current < 0) return false;
  const label = season.trim().toLowerCase();
  if (/^year[- ]round$/.test(label)) return true;

  const range = label.split(/\s+to\s+|\s*[-–]\s*/);
  const [start, end = start] = range.map(name => months.findIndex(m => m.toLowerCase() === name));
  if (range.length > 2 || start < 0 || end < 0) return false;
  // Winter harvests can span December and January.
  return start <= end ? current >= start && current <= end : current >= start || current <= end;
}
