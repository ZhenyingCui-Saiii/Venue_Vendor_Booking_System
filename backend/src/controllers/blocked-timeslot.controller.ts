import { NextFunction, Request, Response } from "express";
import { LessThan, MoreThan } from "typeorm";
import { AppDataSource } from "../data-source";
import { CreateBlockedTimeslotDTO } from "../dtos/create-blocked-timeslot.dto";
import { BlockedTimeslot } from "../entities/BlockedTimeslot";
import { Booking } from "../entities/Booking";
import { Venue } from "../entities/Venue";
import { parsePositiveId } from "../utils/id.util";
import { ownsVenue } from "../utils/venue.util";
import { toSafeBlockedTimeslot } from "../utils/blocked-timeslot.util";
import { getUnavailableVenueTimeslots } from "../utils/availability.util";

export class BlockedTimeslotController {
  private blockedTimeslotRepo = AppDataSource.getRepository(BlockedTimeslot);
  private bookingRepo = AppDataSource.getRepository(Booking);
  private venueRepo = AppDataSource.getRepository(Venue);

  create = async (
    req: Request<{ venueId: string }, {}, CreateBlockedTimeslotDTO>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const { startAt, endAt, reason } = req.body;
    const startDate = new Date(startAt);
    const endDate = new Date(endAt);

    const venueId = parsePositiveId(req.params.venueId);

    if (!venueId) {
      return res.status(400).json({ message: "Invalid venue ID" });
    }

    try {
      const venue = await this.venueRepo.findOne({
        where: {
          id: venueId,
          isActive: true,
        },
        relations: { vendor: true },
      });

      if (!venue) {
        return res.status(404).json({ message: "Venue not found" });
      } else if (!ownsVenue(venue, req.user)) {
        return res.status(403).json({ message: "Forbidden" });
      }

      // Check date order
      if (startDate >= endDate) {
        return res.status(400).json({
          message: "Start time of blocked timeslot needs to be before end time",
        });
      }

      // Check block overlap
      const overlappingBlockedTimeslot = await this.blockedTimeslotRepo.findOne(
        {
          where: {
            venue: { id: venue.id },
            startAt: LessThan(endDate),
            endAt: MoreThan(startDate),
          },
        },
      );

      if (overlappingBlockedTimeslot) {
        return res.status(409).json({
          message:
            "Blocked timeslot overlaps with an existing blocked timeslot",
        });
      }

      // Check booking overlap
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
          message:
            "Blocked timeslot overlaps with an existing confirmed booking",
        });
      }

      const blockedTimeslot = this.blockedTimeslotRepo.create({
        venue,
        startAt: startDate,
        endAt: endDate,
        reason: reason ?? null,
      });

      const savedBlockedTimeslot =
        await this.blockedTimeslotRepo.save(blockedTimeslot);

      return res.status(201).json(toSafeBlockedTimeslot(savedBlockedTimeslot));
    } catch (error) {
      return next(error);
    }
  };

  availability = async (
    req: Request<{ venueId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const venueId = parsePositiveId(req.params.venueId);

    if (!venueId) {
      return res.status(400).json({ message: "Invalid venue ID" });
    }

    try {
      const venue = await this.venueRepo.findOne({
        where: {
          id: venueId,
          isActive: true,
        },
      });

      if (!venue) {
        return res.status(404).json({ message: "Venue not found" });
      }

      // Load timeslots and bookings
      const [blockedTimeslots, confirmedBookings] = await Promise.all([
        this.blockedTimeslotRepo.find({
          where: { venue: { id: venueId } },
        }),
        this.bookingRepo.find({
          where: {
            venue: { id: venueId },
            status: "confirmed",
          },
        }),
      ]);

      const unavailableTimeslots = getUnavailableVenueTimeslots(
        blockedTimeslots,
        confirmedBookings,
      );

      return res.json(unavailableTimeslots);
    } catch (error) {
      return next(error);
    }
  };

  getAll = async (
    req: Request<{ venueId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const venueId = parsePositiveId(req.params.venueId);

    if (!venueId) {
      return res.status(400).json({ message: "Invalid venue ID" });
    }

    try {
      const venue = await this.venueRepo.findOne({
        where: {
          id: venueId,
          isActive: true,
        },
        relations: { vendor: true },
      });

      if (!venue) {
        return res.status(404).json({ message: "Venue not found" });
      } else if (!ownsVenue(venue, req.user)) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const blockedTimeslots = await this.blockedTimeslotRepo.find({
        where: { venue: { id: venueId } },
        relations: { venue: true },
        order: { startAt: "ASC" },
      });

      return res.json(
        blockedTimeslots.map((blockedTimeslot) =>
          toSafeBlockedTimeslot(blockedTimeslot),
        ),
      );
    } catch (error) {
      return next(error);
    }
  };

  delete = async (
    req: Request<{ venueId: string; blockId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const venueId = parsePositiveId(req.params.venueId);

    if (!venueId) {
      return res.status(400).json({ message: "Invalid venue id" });
    }

    const blockedTimeslotId = parsePositiveId(req.params.blockId);

    if (!blockedTimeslotId) {
      return res.status(400).json({ message: "Invalid blocked timeslot ID" });
    }

    try {
      const blockedTimeslot = await this.blockedTimeslotRepo.findOne({
        where: {
          id: blockedTimeslotId,
          venue: {
            id: venueId,
            isActive: true,
          },
        },
        relations: {
          venue: { vendor: true },
        },
      });

      if (!blockedTimeslot) {
        return res.status(404).json({ message: "Blocked timeslot not found" });
      } else if (!ownsVenue(blockedTimeslot.venue, req.user)) {
        return res.status(403).json({ message: "Forbidden" });
      }

      await this.blockedTimeslotRepo.remove(blockedTimeslot);

      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  };
}
