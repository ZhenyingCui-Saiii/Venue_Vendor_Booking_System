import { BlockedTimeslot } from "../entities/BlockedTimeslot";

export function toSafeBlockedTimeslot(blockedTimeslot: BlockedTimeslot) {
  return {
    id: blockedTimeslot.id,
    venueId: blockedTimeslot.venue.id,
    startAt: blockedTimeslot.startAt,
    endAt: blockedTimeslot.endAt,
    reason: blockedTimeslot.reason,
    createdAt: blockedTimeslot.createdAt,
  };
}
