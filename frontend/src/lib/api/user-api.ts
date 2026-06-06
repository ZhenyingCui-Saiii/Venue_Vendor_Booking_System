import { User } from "../common-datatypes";
import { apiRequest } from "./api-base";

// Hirer reputation
export type UserReputationResponse = {
  averageRating: number | null;
  totalEventCount: number;
  numDifferentVenues: number;
  completedPastBookings: {
    bookingId: number;
    venueName: string;
    venueAddress: string;
    eventName: string;
    startAt: string;
    endAt: string;
    rating: number | null;
    comment: string | null;
  }[];
};

// Define user api
export const userApi = {
  // Get current user
  getMe() {
    return apiRequest<User>("/users/me", { auth: true });
  },

  // Get reputation for hirers
  getReputation() {
    return apiRequest<UserReputationResponse>("/users/me/reputation", {
      auth: true,
    });
  },

  // Update current user
  updateMe(payload: Partial<Pick<User, "firstName" | "lastName" | "phone" | "avatarUrl" | "bio">>) {
    return apiRequest<User>("/users/me", {
      method: "PATCH",
      auth: true,
      body: payload,
    });
  },

  // Delete/deactivate current user
  deactivateMe() {
    return apiRequest<void>("/users/me", {
      method: "DELETE",
      auth: true,
    });
  },
};
