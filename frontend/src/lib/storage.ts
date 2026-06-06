/* Read value of given type with given key and given fallback value
 * from local storage
 */
export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = localStorage.getItem(key);

    // If item not found in storage, return fallback value
    if (!raw) return fallback;

    // Parse JSON object from storage
    return JSON.parse(raw) as T;
  } catch {
    // If an error occurs, return fallback value
    return fallback;
  }
}

// Writes given value of given type to given key in local storage
export function writeStorage<T>(key: string, value: T) {
  if (typeof window === "undefined") return;

  try {
    // Set given value for given key to JSON object of value
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Log errors
    console.error(`Failed to write ${key} to localStorage`, error);
  }
}

// Constant for used storage keys
export const storageKeys = {
  authToken: "vv_token",
  currentUser: "vv_current_user",
  venues: "vv_venues",
  users: "vv_users",
  hirerFavourites: (hirerId: number) => `vv_hirer_favourites_${hirerId}`,
  hirerBookings: (hirerId: number) => `vv_hirer_bookings_${hirerId}`,
  applications: "vv_applications",
  hireHistory: "vv_hire_history",
  documents: "vv_documents",
  vendorNotes: "vv_comments",
  blockedDates: "vv_blocked_dates",
  hirerComplianceDocs: (hirerId: number) =>
    `vv_hirer_compliance_docs_${hirerId}`,
};
