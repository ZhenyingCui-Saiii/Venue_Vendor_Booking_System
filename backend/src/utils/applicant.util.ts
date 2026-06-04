import { Booking } from "../entities/Booking";
import { ComplianceDocument } from "../entities/ComplianceDocument";
import { HirerRating } from "../entities/HirerRating";
import { User } from "../entities/User";
import { calculateComplianceScore } from "./compliance.util";
import { toSafeUser } from "./user.util";

export function toSafeApplicant(
  applicant: User,
  hirerRatings: (HirerRating | null)[],
  complianceDocs: (ComplianceDocument | null)[],
  bookings: (Booking | null)[],
) {
  const safeUserProfile = toSafeUser(applicant);

  // Calculate average hirer rating
  let averageRating = 0;
  if (hirerRatings !== null) {
    hirerRatings.forEach((rating) => (averageRating += rating!.rating));
    averageRating /= hirerRatings.length;
  }

  // Calculate compliance score
  const complianceScore = calculateComplianceScore(complianceDocs);

  // Get historical completed bookings
  if (bookings !== null) {
  let completedPastBookings = bookings.filter(
    (booking) => booking.status === "confirmed" && booking.endAt < new Date(),
  );
  }

  // Get total event count
  const eventCount = completedPastBookings.length;

  // Get number of different venues
  const numDifferentVenues = 0; // TODO:

  return {
    hirerProfile: safeUserProfile,
    averageHirerRating: averageRating,
    complianceScore: complianceScore,
    complianceDocumentsMetaData:,
    completedBookings: completedPastBookings,
    totalEventCount: eventCount,
    numberOfDifferentVenues: numDifferentVenues,
  };
}
