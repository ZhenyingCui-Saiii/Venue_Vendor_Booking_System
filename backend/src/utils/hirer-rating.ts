import { HirerRating } from "../entities/HirerRating";

export function toSafeHirerRating(rating: HirerRating) {
  return {
    id: rating.id,
    bookingId: rating.booking.id,
    rating: rating.rating,
    comment: rating.comment,
    createdAt: rating.createdAt,
  };
}
