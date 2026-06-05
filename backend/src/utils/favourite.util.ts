import { FavouriteVenue } from "../entities/FavouriteVenue";
import { toSafeVenue } from "./venue.util";

export function toSafeFavourite(favourite: FavouriteVenue) {
  return {
    id: favourite.id,
    venueId: favourite.venue.id,
    rankOrder: favourite.rankOrder,
    savedAt: favourite.savedAt,
    venue: toSafeVenue(favourite.venue),
  };
}
