import { NextFunction, Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { Booking } from "../entities/Booking";
import {
  hirerActivity,
  hirerBookingsAcrossAllVenues,
  utilization,
  venuesWithBookingsCountAndHirers,
} from "../utils/vendor-report.util";
import { Venue } from "../entities/Venue";
import { User } from "../entities/User";

export class VendorReportController {
  private bookingRepo = AppDataSource.getRepository(Booking);
  private venueRepo = AppDataSource.getRepository(Venue);

  getSummary = async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    try {
      const bookings = await this.bookingRepo.find({
        where: {
          vendor: {
            id: req.user.id,
          },
        },
        relations: {
          hirer: true,
          venue: {
            keywords: true,
          },
        },
      });

      // Count confirmed per hirer
      const confirmedCountPerHirer = new Map<
        number,
        { hirer: User; count: number }
      >();

      bookings
        .filter((booking) => booking.status === "confirmed")
        .forEach((booking) => {
          const hirer = booking.hirer;

          const existing = confirmedCountPerHirer.get(hirer.id);

          if (existing) {
            existing.count += 1;
          } else {
            confirmedCountPerHirer.set(hirer.id, {
              hirer,
              count: 1,
            });
          }
        });

      const hirerCounts = Array.from(confirmedCountPerHirer.values());

      const highestConfirmedCount =
        hirerCounts.length > 0
          ? Math.max(...hirerCounts.map((entry) => entry.count))
          : 0;

      const mostChosenApplicants =
        hirerCounts.length === 0
          ? []
          : hirerCounts
              .filter((entry) => entry.count === highestConfirmedCount)
              .map((hirerCount) => ({
                hirerId: hirerCount.hirer.id,
                name:
                  hirerCount.hirer.firstName + " " + hirerCount.hirer.lastName,
                confirmedCount: hirerCount.count,
              }));

      const lowestConfirmedCount =
        hirerCounts.length > 0
          ? Math.min(...hirerCounts.map((entry) => entry.count))
          : 0;

      const leastChosenApplicants =
        hirerCounts.length === 0
          ? []
          : hirerCounts
              .filter((entry) => entry.count === lowestConfirmedCount)
              .map((hirerCount) => ({
                hirerId: hirerCount.hirer.id,
                name:
                  hirerCount.hirer.firstName + " " + hirerCount.hirer.lastName,
                confirmedCount: hirerCount.count,
              }));

      // Count declined per hirer
      const declinedCountPerHirer = new Map<
        number,
        { hirer: User; count: number }
      >();

      bookings
        .filter((booking) => booking.status === "declined")
        .forEach((booking) => {
          const hirer = booking.hirer;

          const existing = declinedCountPerHirer.get(hirer.id);

          if (existing) {
            existing.count += 1;
          } else {
            declinedCountPerHirer.set(hirer.id, {
              hirer,
              count: 1,
            });
          }
        });

      const unsuccessfulApplicants = Array.from(
        declinedCountPerHirer.values(),
      ).map((hirerCount) => ({
        hirerId: hirerCount.hirer.id,
        name: hirerCount.hirer.firstName + " " + hirerCount.hirer.lastName,
        declinedCount: hirerCount.count,
      }));

      // Build totals
      const totals = {
        applications: bookings.length,
        confirmed: bookings.filter((booking) => booking.status === "confirmed")
          .length,
        declined: bookings.filter((booking) => booking.status === "declined")
          .length,
        pending: bookings.filter((booking) => booking.status === "pending")
          .length,
        cancelled: bookings.filter(
          (booking) =>
            booking.status === "cancelled" ||
            booking.status === "cancelled_late",
        ).length,
      };

      return res.status(200).json({
        mostChosenApplicants,
        leastChosenApplicants,
        unsuccessfulApplicants,
        totals,
      });
    } catch (error) {
      return next(error);
    }
  };

  getVenueHirerTallies = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    try {
      const bookings = await this.bookingRepo.find({
        where: {
          vendor: {
            id: req.user.id,
          },
        },
        relations: {
          hirer: true,
          venue: {
            keywords: true,
          },
        },
      });

      // Load venues
      const venues = await this.venueRepo.find({
        where: {
          vendor: { id: req.user.id },
          isActive: true,
        },
      });

      const enrichedVenues = venuesWithBookingsCountAndHirers(venues, bookings);

      return res.status(200).json(enrichedVenues);
    } catch (error) {
      return next(error);
    }
  };

  getCombinedHirerTallies = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    try {
      const bookings = await this.bookingRepo.find({
        where: {
          vendor: {
            id: req.user.id,
          },
        },
        relations: {
          hirer: true,
          venue: {
            keywords: true,
          },
        },
      });

      const combinedHirerTallies = hirerBookingsAcrossAllVenues(bookings);

      return res.status(200).json(combinedHirerTallies);
    } catch (error) {
      return next(error);
    }
  };

  getHirerActivity = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    try {
      const bookings = await this.bookingRepo.find({
        where: {
          vendor: {
            id: req.user.id,
          },
        },
        relations: {
          hirer: true,
          venue: {
            keywords: true,
          },
        },
      });

      const mostActiveAndLeastActiveHirers = hirerActivity(bookings);

      return res.status(200).json(mostActiveAndLeastActiveHirers);
    } catch (error) {
      return next(error);
    }
  };

  getUtilization = async (
    req: Request<{}, {}, {}, { range?: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const range = req.query.range;

    // Validate range
    if (range !== "week" && range !== "month" && range !== "all") {
      return res.status(400).json({ message: "Invalid range" });
    }

    try {
      const bookings = await this.bookingRepo.find({
        where: {
          vendor: {
            id: req.user.id,
          },
        },
        relations: {
          hirer: true,
          venue: {
            keywords: true,
          },
        },
      });

      // Load venues
      const venues = await this.venueRepo.find({
        where: {
          vendor: { id: req.user.id },
          isActive: true,
        },
      });

      const venueUtilization = utilization(range, venues, bookings);

      return res.status(200).json(venueUtilization);
    } catch (error) {
      return next(error);
    }
  };
}
