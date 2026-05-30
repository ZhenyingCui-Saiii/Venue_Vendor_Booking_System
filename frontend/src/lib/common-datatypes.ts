// Common data types are stored here

export type UserRole = "hirer" | "vendor" | "admin";

// Interface for user
export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatarUrl?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

// Data type for venues
export type Venue = {
  id: number;
  vendorId: number;
  name: string;
  description: string;
  address: string;
  latitude?: number;
  longitude?: number;
  capacity: number;
  pricePerHour: number;
  imageUrl?: string;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  keywords?: string[]; // suitability tags
};

// Data type for coordinates used in location filter
export interface Coordinates {
  latitude?: number;
  longitude?: number;
}

// Constant to define late booking cancellation
export const LATE_BOOKING_CANCELLATION = 14;

// Type for booking status
export type BookingStatus =
  | "pending"
  | "confirmed"
  | "declined"
  | "cancelled"
  | "cancelled_late";

// Data type for bookings
export type Booking = {
  id: number;
  hirerId: number;
  venueId: number;
  vendorId: number;       // Venue possession can change but data should not be lost
  eventName: string;
  numGuests: number;
  startAt: string;
  endAt: string;
  totalPrice: number;
  status: BookingStatus;
  hirerNote?: string;
  statusChangedAt?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
};

// Data type for blocked dates for venues
export interface BlockedTimeslot {
  id: number;
  venueId: number;
  startAt: string;
  endAt: string;
  reason?: string;
  createdAt: string;
}

// Data type for favourite venue/saved venue by hirer
export interface FavouriteVenue {
  id: number;
  hirerId: number;
  venueId: number;
  rankOrder: number;
  savedAt: string;
}

// Data type for booking applications in vendor view
// USE BOOKING DATA TYPE INSTEAD
/*export interface Application {
  id: number;
  name: string;
  email: string;
  venue: string;
  date: string;
  status: "pending" | "approved" | "rejected";
  note?: string;
  confirmed?: boolean;
}*/

// Data type for hiring history of venues in vendor's view
export interface HireRecord {
  id: number;
  hirer: string;
  venue: string;
  from: string;
  to: string;
  total: number;
  email?: string;
  phone?: string;
  eventName?: string;
  guestCount?: number;
}

// Constant for maximum file uploads for compliance docs
export const MAX_UPLOAD_FILE_SIZE = 2 * 1024 * 1024;

// Constant for allowed file types for compliance docs
export const SUPPORTED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];

// Data type for compliance docs
export interface ComplianceDoc {
  id: number;
  hirerId: number;
  documentType: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  fileData?: string;
  score: number;
  required: boolean;
  verified: boolean;
  uploadedAt: string;
}

// Data type for public ratings:
// Used by vendors to rate hirers and by hirers to rate venues
export interface Rating {
  id: number;
  bookingId: number;
  rating: number;
  comment?: string;
  createdAt: string;
}

export type HirerRating = Rating;
export type VenueReview = Rating;

// Data type for vendor comments on hirers
// before confirming booking (application note)
export interface VendorComment {
  id: number;
  bookingId: number;
  text: string;
  createdAt: string;
}