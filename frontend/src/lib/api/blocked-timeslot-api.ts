import { BlockedTimeslot } from "../common-datatypes";
import { apiRequest } from "./api-base";

type CreateBlockedTimeslotPayload = {
  startAt: string;
  endAt: string;
  reason?: string;
};

export const blockedTimeslotApi = {
  getAll(venueId: number) {
    return apiRequest<BlockedTimeslot[]>(
      `/venues/${venueId}/blocked-timeslots`,
      { auth: true },
    );
  },

  create(venueId: number, payload: CreateBlockedTimeslotPayload) {
    return apiRequest<BlockedTimeslot>(`/venues/${venueId}/blocked-timeslots`, {
      method: "POST",
      auth: true,
      body: payload,
    });
  },

  remove(venueId: number, blockId: number) {
    return apiRequest<void>(`/venues/${venueId}/blocked-timeslots/${blockId}`, {
      method: "DELETE",
      auth: true,
    });
  },
};
