import { VenueReview } from "../entities/VenueReview";

export function toSafeVenueReview(review: VenueReview) {
  return {
    id: review.id,
    bookingId: review.booking.id,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
  };
}
