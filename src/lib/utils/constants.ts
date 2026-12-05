export const BOOKING_STATUSES = {
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
  confirmed: { label: "Confirmed", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  in_progress: { label: "In Progress", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" },
  completed: { label: "Completed", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
  no_show: { label: "No Show", color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400" },
} as const;

export const QUEUE_STATUSES = {
  waiting: { label: "Waiting", color: "bg-yellow-100 text-yellow-800" },
  in_service: { label: "In Service", color: "bg-blue-100 text-blue-800" },
  completed: { label: "Completed", color: "bg-green-100 text-green-800" },
  removed: { label: "Removed", color: "bg-gray-100 text-gray-800" },
} as const;

export const DAYS_OF_WEEK = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const APP_NAME = "BarberBook";
export const APP_DESCRIPTION = "Book your barber, skip the wait. Real-time queue tracking and instant appointments.";

export const SWAP_STATUSES = {
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
  accepted: { label: "Accepted", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  declined: { label: "Declined", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
  expired: { label: "Expired", color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400" },
  cancelled: { label: "Cancelled", color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400" },
} as const;

export const SLOT_LABELS = {
  cutting: { label: "Cutting", icon: "scissors", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" },
  next_up: { label: "Next Up", icon: "arrow-right", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  waiting: { label: "Waiting", icon: "clock", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
  booked: { label: "Booked", icon: "calendar", color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400" },
  available: { label: "Available", icon: "check", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
} as const;

export const DEPOSIT_PERCENTAGE = 50;
export const BOOKING_EXPIRY_MINUTES = 15;
export const DEFAULT_SLOT_DURATION = 30;
export const CANCELLATION_CUTOFF_HOURS = 2;
