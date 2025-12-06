import { format } from "date-fns";

/**
 * Format a date consistently for display
 * Uses date-fns to ensure server and client render the same format
 */
export function formatDateTime(date: Date | string | number): string {
  const dateObj = typeof date === "string" || typeof date === "number" 
    ? new Date(date) 
    : date;
  
  // Use a consistent format that works across locales
  // Format: "24 Nov 2025, 9:21 PM"
  return format(dateObj, "dd MMM yyyy, h:mm a");
}

/**
 * Format a date for short display (date only)
 */
export function formatDate(date: Date | string | number): string {
  const dateObj = typeof date === "string" || typeof date === "number" 
    ? new Date(date) 
    : date;
  
  // Format: "24 Nov 2025"
  return format(dateObj, "dd MMM yyyy");
}

/**
 * Format a time for short display (time only)
 */
export function formatTime(date: Date | string | number): string {
  const dateObj = typeof date === "string" || typeof date === "number" 
    ? new Date(date) 
    : date;
  
  // Format: "9:21 PM"
  return format(dateObj, "h:mm a");
}

