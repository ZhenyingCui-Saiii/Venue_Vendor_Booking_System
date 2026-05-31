export type UserRole = "hirer" | "vendor" | "admin";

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

export interface Coordinates {
  latitude?: number;
  longitude?: number;
}

// Constant to define late booking cancellation
export const LATE_BOOKING_CANCELLATION = 14;

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "declined"
  | "cancelled"
  | "cancelled_late";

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

export interface BlockedTimeslot {
  id: number;
  venueId: number;
  startAt: string;
  endAt: string;
  reason?: string;
  createdAt: string;
}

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

export interface Rating {
  id: number;
  bookingId: number;
  rating: number;
  comment?: string;
  createdAt: string;
}

export type HirerRating = Rating;
export type VenueReview = Rating;

export interface VendorComment {
  id: number;
  bookingId: number;
  text: string;
  createdAt: string;
}