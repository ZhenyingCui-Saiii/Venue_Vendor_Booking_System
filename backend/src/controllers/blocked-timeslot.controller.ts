import { Request, Response } from "express";
import { LessThan, MoreThan } from "typeorm";
import { AppDataSource } from "../data-source";
import { CreateBlockedTimeslotDTO } from "../dtos/create-blocked-timeslot.dto";
import { BlockedTimeslot } from "../entities/BlockedTimeslot";
import { Booking } from "../entities/Booking";
import { Venue } from "../entities/Venue";
import { parsePositiveId } from "../utils/id";
import { canManageVenue } from "../utils/venue";
import { toSafeBlockedTimeslot } from "../utils/blocked-timeslot";

export class BlockedTimeslotController {
  private blockedTimeslotRepo = AppDataSource.getRepository(BlockedTimeslot);
  private bookingRepo = AppDataSource.getRepository(Booking);
  private venueRepo = AppDataSource.getRepository(Venue);

  create = async (
    req: Request<{}, {}, CreateBlockedTimeslotDTO>,
    res: Response,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor" && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const { startAt, endAt, reason } = req.body;
    const startDate = new Date(startAt);
    const endDate = new Date(endAt);

    const venueId = parsePositiveId(req.body.venueId);

    if (!venueId) {
      return res.status(400).json({ message: "Invalid venue ID" });
    }

    const venue = await this.venueRepo.findOne({
      where: { id: venueId },
      relations: { vendor: true },
    });

    if (!venue) {
      return res.status(404).json({ message: "Venue not found" });
    } else if (!canManageVenue(venue, req.user)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (startDate >= endDate) {
      return res.status(400).json({
        message: "Start time of blocked timeslot needs to be before end time",
      });
    }

    const overlappingBlockedTimeslot = await this.blockedTimeslotRepo.findOne({
      where: {
        venue: { id: venue.id },
        startAt: LessThan(endDate),
        endAt: MoreThan(startDate),
      },
    });

    if (overlappingBlockedTimeslot) {
      return res.status(409).json({
        message: "Blocked timeslot overlaps with an existing blocked timeslot",
      });
    }

    const overlappingConfirmedBooking = await this.bookingRepo.findOne({
      where: {
        venue: { id: venue.id },
        status: "confirmed",
        startAt: LessThan(endDate),
        endAt: MoreThan(startDate),
      },
    });

    if (overlappingConfirmedBooking) {
      return res.status(409).json({
        message: "Blocked timeslot overlaps with an existing confirmed booking",
      });
    }

    const blockedTimeslot = this.blockedTimeslotRepo.create({
      venue,
      startAt: startDate,
      endAt: endDate,
      reason: reason ?? null,
    });

    try {
      const savedBlockedTimeslot =
        await this.blockedTimeslotRepo.save(blockedTimeslot);

      return res.status(201).json(toSafeBlockedTimeslot(savedBlockedTimeslot));
    } catch (error) {
      return res
        .status(500)
        .json({ message: "Error saving blocked timeslot", error });
    }
  };

  getAll = async (req: Request<{ venueId: string }>, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor" && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const venueId = parsePositiveId(req.params.venueId);

    if (!venueId) {
      return res.status(400).json({ message: "Invalid venue ID" });
    }

    const venue = await this.venueRepo.findOne({
      where: { id: venueId },
      relations: { vendor: true },
    });

    if (!venue) {
      return res.status(404).json({ message: "Venue not found" });
    } else if (!canManageVenue(venue, req.user)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const blockedTimeslots = await this.blockedTimeslotRepo.find({
      where: { venue: { id: venueId } },
      relations: { venue: true },
      order: { startAt: "ASC" },
    });

    res.json(
      blockedTimeslots.map((blockedTimeslot) =>
        toSafeBlockedTimeslot(blockedTimeslot),
      ),
    );
  };

  delete = async (req: Request<{ id: string }>, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor" && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const blockedTimeslotId = parsePositiveId(req.params.id);

    if (!blockedTimeslotId) {
      return res.status(400).json({ message: "Invalid blocked timeslot ID" });
    }

    const blockedTimeslot = await this.blockedTimeslotRepo.findOne({
      where: { id: blockedTimeslotId },
      relations: {
        venue: {
          vendor: true,
        },
      },
    });

    if (!blockedTimeslot) {
      return res.status(404).json({ message: "Blocked timeslot not found" });
    } else if (!canManageVenue(blockedTimeslot.venue, req.user)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    try {
      await this.blockedTimeslotRepo.remove(blockedTimeslot);
    } catch (error) {
      return res
        .status(500)
        .json({ message: "Error deleting blocked timeslot", error });
    }

    res.status(204).send();
  };
}
