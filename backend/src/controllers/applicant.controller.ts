import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { parsePositiveId } from "../utils/id.util";
import { Booking } from "../entities/Booking";
import { ComplianceDocument } from "../entities/ComplianceDocument";
import { toSafeApplicant } from "../utils/applicant.util";
import { LessThan } from "typeorm";

export class ApplicantController {
  private bookingRepository = AppDataSource.getRepository(Booking);
  private complianceDocumentsRepository =
    AppDataSource.getRepository(ComplianceDocument);

  getApplicant = async (
    req: Request<{ bookingId: string }>,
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
      const booking = await this.bookingRepository.findOne({
        where: {
          id: bookingId,
          vendor: { id: req.user.id },
        },
        relations: { 
          hirer: true,
          venue: true, 
        },
      });

      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      const confirmedPastHirerBookings = await this.bookingRepository.find({
        where: {
          hirer: { id: booking.hirer.id },
          status: "confirmed",
          endAt: LessThan(new Date()),
        },
        relations: {
          hirerRating: true,
          venue: true,
        },
        order: { endAt: "DESC" },
      });

      const complianceDocs = await this.complianceDocumentsRepository.find({
        where: { hirer: { id: booking.hirer.id } },
        relations: { hirer: true },
      });

      return res
        .status(200)
        .json(
          toSafeApplicant(
            booking,
            booking.hirer,
            complianceDocs,
            confirmedPastHirerBookings,
          ),
        );
    } catch (error) {
      return next(error);
    }
  };
}
