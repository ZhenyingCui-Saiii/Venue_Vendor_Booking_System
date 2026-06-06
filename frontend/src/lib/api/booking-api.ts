import { BookingStatus, ComplianceDoc, Rating, User, VendorComment, Venue } from "../common-datatypes";
import { apiDownload, apiRequest } from "./api-base";

// Payload for making booking
type CreateBookingPayload = {
  venueId: number;
  eventName: string;
  numGuests: number;
  startAt: string;
  endAt: string;
  hirerNote?: string;
};

// Payload for rating hirer as vendor
type CreateRatingPayload = {
  rating: number;
  comment?: string;
};

// Payload for adding comment to booking as vendor
type CreateVendorCommentPayload = {
  text: string;
};

// Define booking api responses
type ApiBaseBooking = {
  id: number;
  hirer: User;
  venue: Venue;
  vendor: User;
  eventName: string;
  numGuests: number;
  startAt: string;
  endAt: string;
  hirerNote: string | null;
  totalPrice: number;
  status: BookingStatus;
  cancelledAt: string | null;
  statusChangedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

// Booking response type for hirers
type ApiHirerBooking = ApiBaseBooking;

// Booking response type for vendors with additional info
type ApiVendorBooking = ApiBaseBooking & {
  vendorComment: VendorComment | null;
  applicantSummary?: ApplicantSummary;
}

// Applicant summary type for vendor booking responses
type ApplicantSummary = {
    averageHirerRating: number | null;
    completedBookingsCount: number;
    complianceScore: number;
}

// Define applicant response type for vendors
type ApplicantResponse = {
  hirerProfile: User;
  venueName: string;
  location: string;
  eventName: string;
  startDate: string;
  endDate: string;
  averageHirerRating: number | null;
  complianceScore: number;
  complianceDocumentsMetadata: ComplianceDoc[];
  missingRequiredComplianceDocuments: string[];
  completedBookings: {
    bookingId: number;
    venueName: string;
    venueLocation: string;
    eventName: string;
    startAt: string;
    endAt: string;
    hirerRating: number | null;
  }[];
  totalEventCount: number;
  numberOfDifferentVenues: number;
};

// Define booking api
export const bookingApi = {
  // Get all bookings 
  getAll() {
    return apiRequest<ApiHirerBooking[] | ApiVendorBooking[]>("/bookings", { auth: true });
  },

  getOne(bookingId: number) {
    return apiRequest<ApiHirerBooking| ApiVendorBooking>(`/bookings/${bookingId}`, { auth: true });
  },

  create(payload: CreateBookingPayload) {
    return apiRequest<ApiHirerBooking>("/bookings", {
      method: "POST",
      auth: true,
      body: payload,
    });
  },

  cancel(bookingId: number) {
    return apiRequest<ApiHirerBooking>(`/bookings/${bookingId}/cancel`, {
      method: "PATCH",
      auth: true,
    });
  },

  confirm(bookingId: number) {
    return apiRequest<ApiVendorBooking>(`/bookings/${bookingId}/confirm`, {
      method: "PATCH",
      auth: true,
    });
  },

  decline(bookingId: number) {
    return apiRequest<ApiVendorBooking>(`/bookings/${bookingId}/decline`, {
      method: "PATCH",
      auth: true,
    });
  },

  addVendorComment(bookingId: number, payload: CreateVendorCommentPayload) {
    return apiRequest<VendorComment>(`/bookings/${bookingId}/vendor-comment`, {
      method: "PUT",
      auth: true,
      body: payload,
    });
  },

  rateHirer(bookingId: number, payload: CreateRatingPayload) {
    return apiRequest<Rating>(`/bookings/${bookingId}/hirer-rating`, {
      method: "PUT",
      auth: true,
      body: payload,
    });
  },

  reviewVenue(bookingId: number, payload: CreateRatingPayload) {
    return apiRequest<Rating>(`/bookings/${bookingId}/venue-review`, {
      method: "PUT",
      auth: true,
      body: payload,
    });
  },

  getApplicant(bookingId: number) {
    return apiRequest<ApplicantResponse>(`/bookings/${bookingId}/applicant`, {
      auth: true,
    });
  },

  getApplicantComplianceDocuments(bookingId: number) {
    return apiRequest<ComplianceDoc[]>(
      `/bookings/${bookingId}/applicant/compliance-documents`,
      { auth: true },
    );
  },

  downloadApplicantComplianceDocument(bookingId: number, documentId: number) {
    return apiDownload(
      `/bookings/${bookingId}/applicant/compliance-documents/${documentId}/download`,
    );
  },
};
