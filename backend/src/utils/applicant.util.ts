import { REQUIRED_COMPLIANCE_DOCUMENT_TYPES } from "../config/compliance.config";
import { Booking } from "../entities/Booking";
import { ComplianceDocument } from "../entities/ComplianceDocument";
import { User } from "../entities/User";
import { toSafeBooking } from "./booking.util";
import {
  calculateComplianceScore,
  toSafeComplianceDocument,
} from "./compliance.util";
import { toSafeUser } from "./user.util";

export function toSafeApplicant(
  booking: Booking,
  applicant: User,
  complianceDocs: ComplianceDocument[],
  completedBookings: Booking[],
) {
  const safeUserProfile = toSafeUser(applicant);

  // Calculate average hirer rating
  const ratings = completedBookings.flatMap((b) => 
    b.hirerRating ? [b.hirerRating] : [],
  );

  const averageHirerRating = 
    ratings.length > 0
      ? ratings.reduce((sum, rating) => sum + rating.rating, 0) / ratings.length
      : null;

  // Calculate compliance score
  const complianceScore = calculateComplianceScore(complianceDocs);

  // Get historical completed bookings
  if (completedBookings !== null) {
    const completedPastBookings = completedBookings.filter(
      (booking) =>
        booking !== null &&
        booking.status === "confirmed" &&
        booking.endAt < new Date(),
    );

    // Get total event count
    const eventCount = completedPastBookings.length;

    // Get number of different venues
    const numDifferentVenues = new Set(
      completedBookings.map((b) => b.venue.address),
    ).size;

    return {
      hirerProfile: safeUserProfile,
      venueName: booking.venue.name,
      location: booking.venue.address,
      eventName: booking.eventName,
      startDate: booking.startAt,
      endDate: booking.endAt,
      averageHirerRating: averageHirerRating,
      complianceScore: complianceScore,
      complianceDocumentsMetadata: complianceDocs.map(toSafeComplianceDocument),
      missingRequiredComplianceDocuments: REQUIRED_COMPLIANCE_DOCUMENT_TYPES.filter((doc) => complianceDocs.filter((d) => d.documentType === doc).length === 0),
      completedBookings: completedPastBookings.map((b) => ({
        bookingId: b.id,
        venueName: b.venue.name,
        venueLocation: b.venue.address,
        eventName: b.eventName,
        startAt: b.startAt,
        endAt: b.endAt,
        hirerRating: b.hirerRating?.rating ?? null,
      })),
      totalEventCount: eventCount,
      numberOfDifferentVenues: numDifferentVenues,
    };
  }
}
