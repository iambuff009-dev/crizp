/**
 * Formats a JS Date into local YYYY-MM-DD without UTC timezone drift.
 */
export function toLocalDateISO(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a local YYYY-MM-DD string safely into a Date at local midnight.
 */
export function parseLocalDateISO(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

/**
 * Adds a number of days to today (or a base Date) and returns YYYY-MM-DD.
 */
export function addDaysISO(days: number, base: Date = new Date()): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
  return toLocalDateISO(d);
}

/**
 * Returns the next upcoming Saturday as YYYY-MM-DD (if today is Saturday, picks next week).
 */
export function getUpcomingSaturdayISO(base: Date = new Date()): string {
  const dayOfWeek = base.getDay(); // 0 = Sun, 6 = Sat
  const diff = dayOfWeek === 6 ? 7 : 6 - dayOfWeek;
  return addDaysISO(diff, base);
}

/**
 * Converts 24-hour "HH:mm" into "h:mm AM/PM".
 */
export function formatTime12h(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24;
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${period}`;
}

/**
 * Formats YYYY-MM-DD into a friendly label like "Today", "Tomorrow", or "Sat, Nov 28".
 */
export function formatFriendlyDate(dateStr: string): string {
  const today = toLocalDateISO();
  const tomorrow = addDaysISO(1);
  const yesterday = addDaysISO(-1);

  if (dateStr === today) return 'Today';
  if (dateStr === tomorrow) return 'Tomorrow';
  if (dateStr === yesterday) return 'Yesterday';

  const date = parseLocalDateISO(dateStr);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Formats full date for the dashboard header (e.g. "Saturday, November 21, 2026").
 */
export function formatDashboardDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Returns time-of-day greeting prefix.
 */
export function getTimeGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Formats an ISO timestamp for email display.
 */
export function formatEmailDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  const today = toLocalDateISO(new Date());
  const emailDay = toLocalDateISO(date);

  if (emailDay === today) {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Current local time as HH:mm for subtle past-time hint on Today's tasks.
 */
export function getCurrentTimeHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}
