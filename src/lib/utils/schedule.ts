import type { BarberSchedule } from "@/types/database";

export interface ShopOpenStatus {
  isOpen: boolean;
  label: string;
  todaySchedule: BarberSchedule | null;
}

/**
 * Determine whether a shop is currently open based on a barber's weekly schedule.
 * `now` defaults to the current time but can be passed in for testing.
 */
export function isShopOpen(schedules: BarberSchedule[], now: Date = new Date()): ShopOpenStatus {
  const dayOfWeek = now.getDay();
  const todaySchedule = schedules.find((s) => s.day_of_week === dayOfWeek) ?? null;

  if (!todaySchedule || !todaySchedule.is_available) {
    return { isOpen: false, label: "Closed today", todaySchedule };
  }

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const startMinutes = timeToMinutes(todaySchedule.start_time);
  const endMinutes = timeToMinutes(todaySchedule.end_time);

  if (nowMinutes < startMinutes) {
    return { isOpen: false, label: `Opens at ${formatTimeShort(todaySchedule.start_time)}`, todaySchedule };
  }

  if (nowMinutes >= endMinutes) {
    return { isOpen: false, label: "Closed", todaySchedule };
  }

  return { isOpen: true, label: `Open now · closes ${formatTimeShort(todaySchedule.end_time)}`, todaySchedule };
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function formatTimeShort(time: string): string {
  const [hours, minutes] = time.split(":");
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? "PM" : "AM";
  const displayHour = h % 12 || 12;
  return minutes === "00" ? `${displayHour} ${ampm}` : `${displayHour}:${minutes} ${ampm}`;
}
