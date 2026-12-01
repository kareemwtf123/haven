import {
  addDays,
  addMonths,
  addWeeks,
  endOfDay,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  isWithinInterval,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
  eachDayOfInterval,
} from "date-fns";

export function toDate(value: string | Date): Date {
  return typeof value === "string" ? parseISO(value) : value;
}

export function formatShortDate(value: string | Date): string {
  return format(toDate(value), "MMM d");
}

export function formatLongDate(value: string | Date): string {
  return format(toDate(value), "EEEE, MMMM d");
}

export function formatTime(value: string | Date): string {
  return format(toDate(value), "h:mm a");
}

export function formatDateTime(value: string | Date): string {
  return format(toDate(value), "MMM d · h:mm a");
}

export function formatMonthYear(value: Date): string {
  return format(value, "MMMM yyyy");
}

export function formatWeekRange(value: Date): string {
  const start = startOfWeek(value, { weekStartsOn: 0 });
  const end = endOfWeek(value, { weekStartsOn: 0 });
  if (isSameMonth(start, end)) {
    return `${format(start, "MMM d")} – ${format(end, "d, yyyy")}`;
  }
  return `${format(start, "MMM d")} – ${format(end, "MMM d, yyyy")}`;
}

export function dateKey(value: string | Date): string {
  return format(toDate(value), "yyyy-MM-dd");
}

export function isDueToday(value: string | null | undefined): boolean {
  if (!value) return false;
  return isToday(toDate(value));
}

export function isDueOnDay(value: string | null | undefined, day: Date): boolean {
  if (!value) return false;
  return isSameDay(toDate(value), day);
}

export function isWithinDay(start: string, end: string, day: Date): boolean {
  const interval = {
    start: startOfDay(day),
    end: endOfDay(day),
  };
  const s = toDate(start);
  const e = toDate(end);
  return (
    isWithinInterval(s, interval) ||
    isWithinInterval(e, interval) ||
    (s <= interval.start && e >= interval.end)
  );
}

export function monthGrid(anchor: Date): Date[] {
  const start = startOfWeek(startOfMonth(anchor), { weekStartsOn: 0 });
  const end = endOfWeek(endOfMonth(anchor), { weekStartsOn: 0 });
  return eachDayOfInterval({ start, end });
}

export function weekDays(anchor: Date): Date[] {
  const start = startOfWeek(anchor, { weekStartsOn: 0 });
  const end = endOfWeek(anchor, { weekStartsOn: 0 });
  return eachDayOfInterval({ start, end });
}

export function shiftMonth(anchor: Date, delta: number): Date {
  return addMonths(anchor, delta);
}

export function shiftWeek(anchor: Date, delta: number): Date {
  return addWeeks(anchor, delta);
}

export function shiftDay(anchor: Date, delta: number): Date {
  return addDays(anchor, delta);
}

export function toLocalInputDate(value: string | Date | null | undefined): string {
  if (!value) return "";
  return format(toDate(value), "yyyy-MM-dd");
}

export function toLocalInputTime(value: string | Date | null | undefined): string {
  if (!value) return "";
  return format(toDate(value), "HH:mm");
}

export function toLocalInputDateTime(
  value: string | Date | null | undefined
): string {
  if (!value) return "";
  return format(toDate(value), "yyyy-MM-dd'T'HH:mm");
}

export function fromLocalDateAndTime(date: string, time: string): string {
  const safeTime = time || "09:00";
  return new Date(`${date}T${safeTime}`).toISOString();
}

export function fromLocalDateTime(value: string): string {
  return new Date(value).toISOString();
}

export function startOfTodayIso(): string {
  return startOfDay(new Date()).toISOString();
}

export function endOfTodayIso(): string {
  return endOfDay(new Date()).toISOString();
}

export { isToday, isSameDay, isSameMonth, startOfDay, endOfDay, format };
