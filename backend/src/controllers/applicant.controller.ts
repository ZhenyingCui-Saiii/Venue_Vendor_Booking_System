import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { parsePositiveId } from "../utils/id.util";
import { Booking } from "../entities/Booking";
import { ComplianceDocument } from "../entities/ComplianceDocument";
import { toSafeApplicant } from "../utils/applicant.util";

export class ApplicantController {
  private bookingRepository = AppDataSource.getRepository(Booking);
  private complianceDocumentsRepository =
    AppDataSource.getRepository(ComplianceDocument);

  applicant = async (
    req: Request<{ bookingId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(402).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const bookingId = parsePositiveId(req.params.bookingId);

    if (!bookingId) {
      return res.status(409).json({ message: "Invalid booking ID" });
    }

    try {
      const booking = await this.bookingRepository.findOne({
        where: { id: bookingId },
        relations: { hirer: true },
      });

      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      const hirerBookings = await this.bookingRepository.find({
        where: {
          hirer: {
            id: booking.hirer.id,
          },
        },
        relations: {
          hirer: true,
          hirerRating: true,
        },
      });

      const hirerRatings = hirerBookings.map((booking) => booking.hirerRating);

      const complianceDocs = await this.complianceDocumentsRepository.find({
        where: { hirer: { id: booking.hirer.id } },
        relations: { hirer: true },
      });

      return res.status(200).json(toSafeApplicant(booking.hirer, hirerRatings, complianceDocs, hirerBookings));
    } catch (error) {
      return next(error);
    }
  };
}
