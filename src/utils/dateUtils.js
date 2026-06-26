// Date utility helpers for MindFlex

/**
 * Get today's date as YYYY-MM-DD string
 */
export function getToday() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Get yesterday's date as YYYY-MM-DD string
 */
export function getYesterday() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Format a date string to a short readable format
 * e.g. "Jun 24"
 */
export function formatDateShort(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
}

/**
 * Get the last N days as an array of YYYY-MM-DD strings
 */
export function getLastNDays(n) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}
