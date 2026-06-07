import { NextFunction, Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { Booking } from "../entities/Booking";
import { toSafeVenueReview } from "../utils/venue-review.util";
import { parsePositiveId } from "../utils/id.util";
import { CreateVenueReviewDTO } from "../dtos/create-venue-review.dto";
import { VenueReview } from "../entities/VenueReview";
import { Venue } from "../entities/Venue";

export class VenueReviewController {
  private venueReviewRepo = AppDataSource.getRepository(VenueReview);
  private bookingRepo = AppDataSource.getRepository(Booking);
  private venueRepo = AppDataSource.getRepository(Venue);

  create = async (
    req: Request<{ bookingId: string }, {}, CreateVenueReviewDTO>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "hirer") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const bookingId = parsePositiveId(req.params.bookingId);

    if (!bookingId) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    try {
      const booking = await this.bookingRepo.findOne({
        where: {
          id: bookingId,
          hirer: { id: req.user.id },
        },
        relations: {
          venueReview: true,
        },
      });

      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      // Check confirmed status
      if (booking.status !== "confirmed") {
        return res
          .status(409)
          .json({ message: "Only confirmed completed bookings can be rated" });
      }

      // Check event ended
      const currentDate = new Date();
      if (booking.endAt.getTime() > currentDate.getTime()) {
        return res
          .status(409)
          .json({ message: "Cannot rate venue before event ended" });
      }

      const { rating, comment } = req.body;

      // Upsert review
      const alreadyExisted = Boolean(booking.venueReview);

      const venueReview = booking.venueReview ?? this.venueReviewRepo.create();

      venueReview.booking = booking;
      venueReview.rating = rating;
      venueReview.comment = comment ?? null;

      const savedVenueReview = await this.venueReviewRepo.save(venueReview);

      return res
        .status(alreadyExisted ? 200 : 201)
        .json(toSafeVenueReview(savedVenueReview));
    } catch (error) {
      return next(error);
    }
  };

  getAllForVenue = async (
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

      // Load reviews
      const reviews = await this.venueReviewRepo.find({
        where: { booking: { venue: { id: venueId } } },
        relations: { booking: { venue: true } },
        order: { createdAt: "ASC" },
      });

      return res.status(200).json(reviews.map(toSafeVenueReview));
    } catch (error) {
      return next(error);
    }
  };
}
