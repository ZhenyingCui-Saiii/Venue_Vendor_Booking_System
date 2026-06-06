import { NextFunction, Request, Response } from "express";

import { Booking } from "../entities/Booking";
import { Venue } from "../entities/Venue";
import { User } from "../entities/User";
import { BlockedTimeslot } from "../entities/BlockedTimeslot";
import { VendorComment } from "../entities/VendorComment";

import { CreateBookingDTO } from "../dtos/create-booking.dto";
import { CreateVendorCommentDTO } from "../dtos/create-vendor-comment.dto";

import { AppDataSource } from "../data-source";

import { parsePositiveId } from "../utils/id.util";
import {
  calculatePrice,
  toSafeBooking,
  toSafeVendorComment,
  LATE_BOOKING_CANCELLATION,
} from "../utils/booking.util";
import { LessThan, MoreThan } from "typeorm";
import { calculateComplianceScore } from "../utils/compliance.util";
import { ComplianceDocument } from "../entities/ComplianceDocument";

export class BookingController {
  private bookingRepo = AppDataSource.getRepository(Booking);
  private venueRepo = AppDataSource.getRepository(Venue);
  private userRepo = AppDataSource.getRepository(User);
  private blockedTimeslotRepo = AppDataSource.getRepository(BlockedTimeslot);
  private vendorCommentRepo = AppDataSource.getRepository(VendorComment);
  private complianceDocsRepo = AppDataSource.getRepository(ComplianceDocument);

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "hirer" && req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    try {
      if (req.user.role === "hirer") {
        const bookings = await this.bookingRepo.find({
          where: {
            hirer: {
              id: req.user.id,
              isActive: true,
            },
          },
          relations: {
            hirer: true,
            vendor: true,
            venue: {
              vendor: true,
              keywords: true,
            },
            vendorComment: true,
          },
        });

        return res.json(bookings.map(toSafeBooking));
      } else if (req.user.role === "vendor") {
        const bookings = await this.bookingRepo.find({
          where: {
            vendor: {
              id: req.user.id,
              isActive: true,
            },
          },
          relations: {
            hirer: true,
            vendor: true,
            venue: {
              vendor: true,
              keywords: true,
            },
            vendorComment: true,
          },
        });

        const enrichedBookings = await Promise.all(
          bookings.map(async (booking) => {
            const [completedPastHirerBookings, complianceDocs] =
              await Promise.all([
                this.bookingRepo.find({
                  where: {
                    hirer: { id: booking.hirer.id },
                    status: "confirmed",
                    endAt: LessThan(new Date()),
                  },
                  relations: { hirerRating: true },
                }),
                this.complianceDocsRepo.find({
                  where: { hirer: { id: booking.hirer.id } },
                }),
              ]);

            const ratings = completedPastHirerBookings
              .map((b) => b.hirerRating?.rating)
              .filter((rating): rating is number => rating !== undefined);

            return {
              ...toSafeBooking(booking),
              applicantSummary: {
                averageHirerRating:
                  ratings.length > 0
                    ? ratings.reduce((sum, rating) => sum + rating, 0) /
                      ratings.length
                    : null,
                completedBookingsCount: completedPastHirerBookings.length,
                complianceScore: calculateComplianceScore(complianceDocs),
              },
            };
          }),
        );

        return res.json(enrichedBookings);
      }
    } catch (error) {
      return next(error);
    }
  };

  getOne = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "hirer" && req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const bookingId = parsePositiveId(req.params.id);

    if (!bookingId) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    try {
      if (req.user.role === "hirer") {
        const booking = await this.bookingRepo.findOne({
          where: {
            id: bookingId,
            hirer: {
              id: req.user.id,
              isActive: true,
            },
          },
          relations: {
            hirer: true,
            vendor: true,
            venue: {
              vendor: true,
              keywords: true,
            },
            vendorComment: true,
          },
        });

        if (!booking) {
          return res.status(404).json({ message: "Booking not found" });
        }

        return res.json(toSafeBooking(booking));
      } else if (req.user.role === "vendor") {
        const booking = await this.bookingRepo.findOne({
          where: {
            id: bookingId,
            vendor: {
              id: req.user.id,
              isActive: true,
            },
          },
          relations: {
            hirer: true,
            vendor: true,
            venue: {
              vendor: true,
              keywords: true,
            },
            vendorComment: true,
          },
        });

        if (!booking) {
          return res.status(404).json({ message: "Booking not found" });
        }

        return res.json(toSafeBooking(booking));
      }
    } catch (error) {
      return next(error);
    }
  };

  create = async (
    req: Request<{}, {}, CreateBookingDTO>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "hirer") {
      return res.status(403).json({ message: "Forbidden" });
    }

    try {
      const hirer = await this.userRepo.findOne({
        where: {
          id: req.user.id,
          isActive: true,
        },
      });

      if (!hirer) {
        return res.status(404).json({ message: "Hirer not found" });
      }

      const { venueId, numGuests, startAt, endAt, hirerNote, ...bookingData } =
        req.body;
      const startDate = new Date(startAt);
      const endDate = new Date(endAt);

      const venue = await this.venueRepo.findOne({
        where: {
          id: venueId,
          isActive: true,
        },
        relations: {
          vendor: true,
          keywords: true,
        },
      });

      if (!venue) {
        return res.status(404).json({ message: "Venue not found" });
      }

      const vendor = venue.vendor;

      // Check startAt/endAt consistency
      if (startDate >= endDate) {
        return res.status(400).json({
          message: "Start time of booking needs to be before end time",
        });
      }

      // Check venue capacity
      if (venue.capacity < numGuests) {
        return res
          .status(400)
          .json({ message: "Number of guests must not exceed venue capacity" });
      }

      // Check for overlaps with blocked timeslots for this venue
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
            "Booking timeslot overlaps with an existing blocked timeslot",
        });
      }

      // Check for overlaps with confirmed bookings for this venue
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
            "Booking timeslot overlaps with an existing confirmed booking",
        });
      }

      // Calculate price
      const totalPrice = calculatePrice(venue.pricePerHour, startDate, endDate);

      if (totalPrice < 0) {
        return res
          .status(400)
          .json({ message: "Total price must be positive" });
      }

      const booking = this.bookingRepo.create({
        hirer: hirer,
        venue: venue,
        vendor: vendor,
        numGuests: numGuests,
        startAt: startDate,
        endAt: endDate,
        totalPrice: totalPrice,
        hirerNote: hirerNote ?? null,
        status: "pending",
        cancelledAt: null,
        statusChangedAt: null,
        ...bookingData,
      });

      const savedBooking = await this.bookingRepo.save(booking);

      const bookingWithHirerVendorVenue = await this.bookingRepo.findOne({
        where: { id: savedBooking.id },
        relations: {
          venue: {
            vendor: true,
            keywords: true,
          },
          hirer: true,
          vendor: true,
          vendorComment: true,
        },
      });

      if (!bookingWithHirerVendorVenue) {
        return res
          .status(500)
          .json({ message: "Booking not found after saving" });
      }

      return res.status(201).json(toSafeBooking(bookingWithHirerVendorVenue));
    } catch (error) {
      return next(error);
    }
  };

  cancel = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "hirer") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const bookingId = parsePositiveId(req.params.id);

    if (!bookingId) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    try {
      let booking = await this.bookingRepo.findOne({
        where: {
          id: bookingId,
          hirer: { id: req.user.id },
        },
        relations: {
          venue: {
            vendor: true,
            keywords: true,
          },
          vendor: true,
          hirer: true,
          vendorComment: true,
        },
      });

      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      if (booking.status === "pending") {
        booking.status = "cancelled";
        booking.cancelledAt = new Date();
        booking.statusChangedAt = booking.cancelledAt;
      } else if (booking.status === "confirmed") {
        const cancelDate = new Date();

        if (cancelDate > booking.startAt) {
          return res
            .status(409)
            .json({ message: "Cannot cancel booking after event started" });
        }

        const msUntilStart = booking.startAt.getTime() - cancelDate.getTime();
        const daysUntilStart = msUntilStart / (1000 * 60 * 60 * 24);

        booking.status =
          daysUntilStart < LATE_BOOKING_CANCELLATION
            ? "cancelled_late"
            : "cancelled";
        booking.cancelledAt = cancelDate;
        booking.statusChangedAt = cancelDate;
      } else {
        return res.status(409).json({
          message: "Cannot cancel booking that is not pending or confirmed",
        });
      }

      const updatedBooking = await this.bookingRepo.save(booking);

      const updatedBookingWithAllRelations = await this.bookingRepo.findOne({
        where: { id: updatedBooking.id },
        relations: {
          venue: {
            vendor: true,
            keywords: true,
          },
          vendor: true,
          hirer: true,
          vendorComment: true,
        },
      });

      if (!updatedBookingWithAllRelations) {
        return res
          .status(500)
          .json({ message: "Could not find booking after cancellation" });
      }

      return res
        .status(200)
        .json(toSafeBooking(updatedBookingWithAllRelations));
    } catch (error) {
      return next(error);
    }
  };

  decline = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const bookingId = parsePositiveId(req.params.id);

    if (!bookingId) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    try {
      let booking = await this.bookingRepo.findOne({
        where: {
          id: bookingId,
          vendor: { id: req.user.id },
        },
        relations: {
          venue: {
            vendor: true,
            keywords: true,
          },
          vendor: true,
          hirer: true,
          vendorComment: true,
        },
      });

      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      if (booking.status === "pending") {
        booking.status = "declined";
        booking.statusChangedAt = new Date();
      } else {
        return res
          .status(409)
          .json({ message: "Cannot decline booking that is not pending" });
      }

      const updatedBooking = await this.bookingRepo.save(booking);

      const updatedBookingWithAllRelations = await this.bookingRepo.findOne({
        where: { id: updatedBooking.id },
        relations: {
          venue: {
            vendor: true,
            keywords: true,
          },
          vendor: true,
          hirer: true,
          vendorComment: true,
        },
      });

      if (!updatedBookingWithAllRelations) {
        return res
          .status(500)
          .json({ message: "Could not find booking after declining" });
      }

      return res
        .status(200)
        .json(toSafeBooking(updatedBookingWithAllRelations));
    } catch (error) {
      return next(error);
    }
  };

  confirm = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const bookingId = parsePositiveId(req.params.id);

    if (!bookingId) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    try {
      let booking = await this.bookingRepo.findOne({
        where: {
          id: bookingId,
          vendor: { id: req.user.id },
        },
        relations: {
          venue: {
            vendor: true,
            keywords: true,
          },
          vendor: true,
          hirer: true,
          vendorComment: true,
        },
      });

      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      if (booking.status !== "pending") {
        return res
          .status(409)
          .json({ message: "Cannot confirm booking that is not pending" });
      }

      const startDate = new Date(booking.startAt);
      const endDate = new Date(booking.endAt);

      // Check for overlaps with blocked timeslots for this venue
      const overlappingBlockedTimeslot = await this.blockedTimeslotRepo.findOne(
        {
          where: {
            venue: { id: booking.venue.id },
            startAt: LessThan(endDate),
            endAt: MoreThan(startDate),
          },
        },
      );

      if (overlappingBlockedTimeslot) {
        return res.status(409).json({
          message:
            "Booking timeslot overlaps with an existing blocked timeslot",
        });
      }

      // Check for overlaps with confirmed bookings for this venue
      const overlappingConfirmedBooking = await this.bookingRepo.findOne({
        where: {
          venue: { id: booking.venue.id },
          status: "confirmed",
          startAt: LessThan(endDate),
          endAt: MoreThan(startDate),
        },
      });

      if (overlappingConfirmedBooking) {
        return res.status(409).json({
          message:
            "Booking timeslot overlaps with an existing confirmed booking",
        });
      }

      booking.status = "confirmed";
      booking.statusChangedAt = new Date();

      const updatedBooking = await this.bookingRepo.save(booking);

      const updatedBookingWithAllRelations = await this.bookingRepo.findOne({
        where: { id: updatedBooking.id },
        relations: {
          venue: {
            vendor: true,
            keywords: true,
          },
          vendor: true,
          hirer: true,
          vendorComment: true,
        },
      });

      if (!updatedBookingWithAllRelations) {
        return res
          .status(500)
          .json({ message: "Could not find booking after confirmation" });
      }

      return res
        .status(200)
        .json(toSafeBooking(updatedBookingWithAllRelations));
    } catch (error) {
      return next(error);
    }
  };

  addVendorComment = async (
    req: Request<{ bookingId: string }, {}, CreateVendorCommentDTO>,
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
          venue: {
            vendor: true,
            keywords: true,
          },
          vendor: true,
          hirer: true,
          vendorComment: true,
        },
      });

      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      let vendorComment = booking.vendorComment;

      const commentAlreadyExisted = Boolean(vendorComment);

      if (vendorComment) {
        vendorComment.text = req.body.text;
      } else {
        vendorComment = this.vendorCommentRepo.create({
          booking,
          text: req.body.text,
        });
      }

      const savedVendorComment =
        await this.vendorCommentRepo.save(vendorComment);

      return res
        .status(commentAlreadyExisted ? 200 : 201)
        .json(toSafeVendorComment(savedVendorComment, booking.id));
    } catch (error) {
      return next(error);
    }
  };
}
