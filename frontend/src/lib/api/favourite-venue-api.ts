import { Venue } from "../common-datatypes";
import { apiRequest } from "./api-base";

// Define favourite venue from backend side (includes whole venue)
type ApiFavouriteVenue = {
  id: number;
  venueId: number;
  rankOrder: number;
  savedAt: string;
  venue: Venue;
};

// Define favourite venue api
export const favouriteApi = {
  // Get all favourites for hirer
  getAll() {
    return apiRequest<ApiFavouriteVenue[]>("/favourites", { auth: true });
  },

  // Add venue to favourites of hirer
  add(venueId: number) {
    return apiRequest<ApiFavouriteVenue>("/favourites", {
      method: "POST",
      auth: true,
      body: { venueId },
    });
  },

  // Update order of hirer's favourites
  updateOrder(venueIds: number[]) {
    return apiRequest<ApiFavouriteVenue[]>("/favourites/order", {
      method: "PUT",
      auth: true,
      body: { venueIds },
    });
  },

  // Remove venue from hirer's favourites
  remove(venueId: number) {
    return apiRequest<void>(`/favourites/${venueId}`, {
      method: "DELETE",
      auth: true,
    });
  },
};
