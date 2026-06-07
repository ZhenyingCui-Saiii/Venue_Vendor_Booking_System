import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { parsePositiveId } from "../utils/id.util";
import { Booking } from "../entities/Booking";
import { ComplianceDocument } from "../entities/ComplianceDocument";
import { toSafeApplicant } from "../utils/applicant.util";
import { LessThan } from "typeorm";
import { toSafeComplianceDocument } from "../utils/compliance.util";

export class ApplicantController {
  private bookingRepo = AppDataSource.getRepository(Booking);
  private complianceDocumentsRepo =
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
      const booking = await this.bookingRepo.findOne({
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

      // Get past bookings
      const confirmedPastHirerBookings = await this.bookingRepo.find({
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

      // Get compliance docs
      const complianceDocs = await this.complianceDocumentsRepo.find({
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

  getApplicantComplianceDocuments = async (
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
      const booking = await this.bookingRepo.findOne({
        where: {
          id: bookingId,
          vendor: {
            id: req.user.id,
          },
        },
        relations: {
          hirer: true,
        },
      });

      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      // Get compliance docs
      const complianceDocs = await this.complianceDocumentsRepo.find({
        where: { hirer: { id: booking.hirer.id } },
        relations: { hirer: true },
      });

      return res.status(200).json(complianceDocs.map(toSafeComplianceDocument));
    } catch (error) {
      return next(error);
    }
  };

  downloadApplicantComplianceDocument = async (
    req: Request<{ bookingId: string; documentId: string }>,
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

    const documentId = parsePositiveId(req.params.documentId);

    if (!documentId) {
      return res.status(400).json({ message: "Invalid document ID" });
    }

    try {
      const booking = await this.bookingRepo.findOne({
        where: {
          id: bookingId,
          vendor: { id: req.user.id },
        },
        relations: { hirer: true },
      });

      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      const complianceDoc = await this.complianceDocumentsRepo.findOne({
        where: {
          id: documentId,
          hirer: { id: booking.hirer.id },
        },
      });

      if (!complianceDoc) {
        return res
          .status(404)
          .json({ message: "Compliance document not found" });
      }

      if (!complianceDoc.fileData) {
        return res.status(404).json({ message: "File data not found" });
      }

      // Ensure buffer type
      const fileBuffer = Buffer.isBuffer(complianceDoc.fileData)
        ? complianceDoc.fileData
        : Buffer.from(complianceDoc.fileData);

      // Set download headers
      res.setHeader("Content-Type", complianceDoc.mimeType);
      res.setHeader("Content-Length", fileBuffer.length);

      res.setHeader(
        "Content-Disposition",
        `inline; filename*=UTF-8''${encodeURIComponent(complianceDoc.fileName)}`,
      );

      return res.status(200).end(fileBuffer);
    } catch (error) {
      return next(error);
    }
  };
}
