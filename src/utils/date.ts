import { format, parseISO, differenceInDays, differenceInMonths, isPast, addDays, startOfDay, endOfDay } from 'date-fns';

export function formatDate(date: string | Date, pattern: string = 'MMM d, yyyy'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, pattern);
}

export function formatShortDate(date: string | Date): string {
  return formatDate(date, 'MMM d');
}

export function formatLongDate(date: string | Date): string {
  return formatDate(date, 'MMMM d, yyyy');
}

export function formatRelativeDate(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const now = startOfDay(new Date());
  const target = startOfDay(d);
  const diffDays = differenceInDays(target, now);

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays > 0 && diffDays <= 7) return `In ${diffDays} days`;
  if (diffDays < 0 && diffDays >= -7) return `${Math.abs(diffDays)} days ago`;
  if (diffDays > 0) return `In ${Math.ceil(diffDays / 7)} weeks`;
  return `${Math.ceil(Math.abs(diffDays) / 7)} weeks ago`;
}

export function daysUntil(date: string | Date): number {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return differenceInDays(startOfDay(d), startOfDay(new Date()));
}

export function monthsUntil(date: string | Date): number {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return differenceInMonths(d, new Date());
}

export function isOverdue(date: string | Date): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isPast(endOfDay(d));
}

export function getProgress(startDate: string, targetDate: string): number {
  const start = startOfDay(parseISO(startDate));
  const target = startOfDay(parseISO(targetDate));
  const now = startOfDay(new Date());

  const totalDays = differenceInDays(target, start);
  const elapsedDays = differenceInDays(now, start);

  if (elapsedDays <= 0) return 0;
  if (elapsedDays >= totalDays) return 100;

  return Math.round((elapsedDays / totalDays) * 100);
}

export function getTimeRemaining(targetDate: string): { days: number; hours: number; minutes: number; seconds: number } {
  const target = new Date(targetDate).getTime();
  const now = new Date().getTime();
  const diff = target - now;

  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function generateMilestoneDates(startDate: string, targetDate: string, count: number): string[] {
  const start = parseISO(startDate);
  const target = parseISO(targetDate);
  const totalDays = differenceInDays(target, start);
  const interval = totalDays / (count + 1);

  return Array.from({ length: count }, (_, i) => {
    const date = addDays(start, Math.round(interval * (i + 1)));
    return format(date, 'yyyy-MM-dd');
  });
}