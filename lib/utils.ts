/**
 * Returns the ISO date string (YYYY-MM-DD) of the Monday
 * of the week containing the given date (defaults to today).
 */
export function getWeekStart(date: Date = new Date()): string {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sunday, 1 = Monday, ...
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // shift to Monday
  d.setDate(diff);
  return d.toISOString().split("T")[0]; // YYYY-MM-DD
}

/**
 * Returns a human-readable label like "Week of Mar 2, 2026"
 */
export function formatWeekLabel(weekStart: string): string {
  const date = new Date(weekStart + "T00:00:00");
  return `Week of ${date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}

/**
 * Returns the Monday of the previous week
 */
export function getPrevWeek(weekStart: string): string {
  const d = new Date(weekStart + "T00:00:00");
  d.setDate(d.getDate() - 7);
  return d.toISOString().split("T")[0];
}

/**
 * Returns the Monday of the next week
 */
export function getNextWeek(weekStart: string): string {
  const d = new Date(weekStart + "T00:00:00");
  d.setDate(d.getDate() + 7);
  return d.toISOString().split("T")[0];
}

/**
 * Generates a short 6-character alphanumeric invite code (uppercase)
 */
export function generateInviteCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

