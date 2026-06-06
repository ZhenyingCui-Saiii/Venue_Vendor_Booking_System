import { Rating, Venue } from "../common-datatypes";
import { apiRequest } from "./api-base";

type CreateVenuePayload = {
  name: string;
  description: string;
  address: string;
  latitude?: number;
  longitude?: number;
  capacity: number;
  pricePerHour: number;
  imageUrl: string;
  keywords?: string[];
};

type UpdateVenuePayload = Partial<CreateVenuePayload> & {
  isActive?: boolean;
};

export const venueApi = {
  getAll() {
    return apiRequest<Venue[]>("/venues");
  },

  getOne(venueId: number) {
    return apiRequest<Venue>(`/venues/${venueId}`);
  },

  getMine() {
    return apiRequest<Venue[]>("/venues/mine", { auth: true });
  },

  create(payload: CreateVenuePayload) {
    return apiRequest<Venue>("/venues", {
      method: "POST",
      auth: true,
      body: payload,
    });
  },

  update(venueId: number, payload: UpdateVenuePayload) {
    return apiRequest<Venue>(`/venues/${venueId}`, {
      method: "PATCH",
      auth: true,
      body: payload,
    });
  },

  deactivate(venueId: number) {
    return apiRequest<void>(`/venues/${venueId}`, {
      method: "DELETE",
      auth: true,
    });
  },

  getAvailability(venueId: number) {
    return apiRequest<{
      unavailableTimeslots: {
        type: "blocked" | "confirmed_booking";
        id: number;
        startAt: string;
        endAt: string;
      }[];
    }>(`/venues/${venueId}/availability`);
  },

  getReviews(venueId: number) {
    return apiRequest<Rating[]>(`/venues/${venueId}/reviews`);
  },
};
