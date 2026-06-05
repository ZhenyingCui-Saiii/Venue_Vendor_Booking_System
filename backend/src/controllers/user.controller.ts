import { NextFunction, Request, Response } from "express";
import { User } from "../entities/User";
import { AppDataSource } from "../data-source";
import { toSafeUser } from "../utils/user.util";
import { Booking } from "../entities/Booking";
import { LessThan } from "typeorm";
import { toSafeBooking } from "../utils/booking.util";

export class UserController {
  private userRepo = AppDataSource.getRepository(User);
  private bookingRepo = AppDataSource.getRepository(Booking);

  /**
   * Retrieves current user by user_id
   * @param req - Express request object containing user_id in params
   * @param res - Express response object
   * @returns JSON object of the user, 401 if not authenticated, 404 if not found
   */
  getMe = async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const user = await this.userRepo.findOneBy({
        id: req.user.id,
      });

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      return res.json(toSafeUser(user));
    } catch (error) {
      return next(error);
    }
  };

  getMyReputation = async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "hirer") {
      return res.status(403).json({ message: "Forbidden" });
    }

    try {
      const completedPastBookings = await this.bookingRepo.find({
        where: {
          hirer: { id: req.user.id },
          status: "confirmed",
          endAt: LessThan(new Date()),
        },
        relations: {
          hirerRating: true,
          venue: true,
        },
        order: { endAt: "DESC" },
      });

      // Get total event count
      const eventCount = completedPastBookings.length;

      // Get number of different venues
      const numDifferentVenues = new Set(
        completedPastBookings.map((b) => b.venue.address),
      ).size;

      // Calculate average rating
      let averageRating = 0;
      completedPastBookings
        .filter((booking) => booking.hirerRating !== null)
        .forEach((booking) => (averageRating += booking.hirerRating!.rating));

      const numRatings = completedPastBookings.filter((booking) => booking.hirerRating !== null).length;
      if (numRatings > 0) {
        averageRating /= numRatings;
      }

      return res.status(200).json({
        averageRating,
        totalEventCount: completedPastBookings.length,
        numDifferentVenues,
        completedPastBookings: completedPastBookings.map((b) => ({
          bookingId: b.id,
          venueName: b.venue.name,
          venueAddress: b.venue.address,
          eventName: b.eventName,
          startAt: b.startAt,
          endAt: b.endAt,
          rating: b.hirerRating?.rating ?? null,
          comment: b.hirerRating?.comment ?? null,
        })),
      });
    } catch (error) {
      return next(error);
    }
  };

  /**
   * Updates current user record
   * @param req - Express request object containing user_id in params and update data in body
   * @param res - Express response object
   * @returns JSON object of the updated user, 401 if not authenticated, 404 if not found, 500 if saving user fails
   */
  updateMe = async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      /** Retrieve the user from the database */
      let user = await this.userRepo.findOneBy({
        id: req.user.id,
      });

      /** Check if the user exists, if not, return a 404 error */
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      /** Merge the existing user with the new data from the request body */
      this.userRepo.merge(user, req.body);

      /** Save the updated user to the database */

      await this.userRepo.save(user);

      /** Return the updated user */
      return res.json(toSafeUser(user));
    } catch (error) {
      return next(error);
    }
  };

  /**
   * Deactivate current user record
   * @param req - Express request object containing user_id in params
   * @param res - Express response object
   * @returns 204 status on success, 401 if not authenticated, 404 if user not found, 500 if deactivating/updating user fails
   */
  deactivateMe = async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      /** Deactivate the user in the database */
      const user = await this.userRepo.findOneBy({
        id: req.user.id,
      });

      /** Check if the user exists, if not, return a 404 error */
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Deactivate user
      user.isActive = false;

      // Save deactivated user to database

      await this.userRepo.save(user);

      /** Return a 204 status on success */
      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  };
}
