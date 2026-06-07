import { HirerRating } from "../entities/HirerRating";

export function toSafeHirerRating(rating: HirerRating, bookingId?: number) {
  return {
    id: rating.id,
    bookingId: rating.booking?.id ?? bookingId,
    rating: rating.rating,
    comment: rating.comment,
    createdAt: rating.createdAt,
  };
}
