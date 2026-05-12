// Common data types are stored here

// Data type for venues
export type Venue = {
  id: number;
  vendorId: number;
  name: string;
  address: string;
  coords: { latitude: number; longitude: number } | null;
  capacity: number;
  price: number;
  img?: string;
  desc: string;
  blockedDates: string[];
};

// Data type for coordinates used in location filter
export interface Coordinates {
  latitude: number;
  longitude: number;
}

// Constant to define late booking cancellation
export const LATE_BOOKING_CANCELLATION = 14;

// Enum type for booking status
export enum BookingStatus {
  PENDING = 0,
  CONFIRMED = 1,
  DECLINED = 2,
  CANCELLED = 3,
  CANCELLED_LATE = 4,
}

// Data type for bookings
export type Booking = {
  id: number;
  hirerId: number;
  venueId: number;
  eventName: string;
  numGuests: number;
  startDate: string;
  endDate: string;
  price: number;
  status: BookingStatus;
  confirmOrDeclineDate?: string;
  cancelDate?: string;
};

// Data type for booking applications in vendor view
export interface Application {
  id: number;
  name: string;
  email: string;
  venue: string;
  date: string;
  status: "pending" | "approved" | "rejected";
  note?: string;
  confirmed?: boolean;
}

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
  hirer: string;
  docName: string;
  type: string;
  uploadedAt: string;
  required: boolean;
  score: number;
  verified: boolean;

  fileName?: string;
  mimeType?: string;
  sizeBytes?: number;

  base64Data?: string;
}

// Data type for vendor comments on hirers
export interface VendorComment {
  id: number;
  applicantId: number;
  applicantName: string;
  text: string;
  createdAt: string;
}

// Data type for blocked dates for venues
export interface BlockedDate {
  id: number;
  venue: string;
  from: string;
  to: string;
}
