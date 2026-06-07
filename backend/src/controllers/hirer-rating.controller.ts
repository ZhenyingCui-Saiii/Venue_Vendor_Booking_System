import { NextFunction, Request, Response } from "express";
import { CreateHirerRatingDTO } from "../dtos/create-hirer-rating.dto";
import { HirerRating } from "../entities/HirerRating";
import { AppDataSource } from "../data-source";
import { Booking } from "../entities/Booking";
import { toSafeHirerRating } from "../utils/hirer-rating.util";
import { parsePositiveId } from "../utils/id.util";

export class HirerRatingController {
  private hirerRatingRepo = AppDataSource.getRepository(HirerRating);
  private bookingRepo = AppDataSource.getRepository(Booking);

  create = async (
    req: Request<{ bookingId: string }, {}, CreateHirerRatingDTO>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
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
          vendor: { id: req.user.id },
        },
        relations: {
          hirerRating: true,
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
          .json({ message: "Cannot rate hirer before event ended" });
      }

      const { rating, comment } = req.body;

      // Upsert rating
      const alreadyExisted = Boolean(booking.hirerRating);

      const hirerRating = booking.hirerRating ?? this.hirerRatingRepo.create();

      hirerRating.booking = booking;
      hirerRating.rating = rating;
      hirerRating.comment = comment ?? null;

      const savedHirerRating = await this.hirerRatingRepo.save(hirerRating);

      return res
        .status(alreadyExisted ? 200 : 201)
        .json(toSafeHirerRating(savedHirerRating));
    } catch (error) {
      return next(error);
    }
  };
}
