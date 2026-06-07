import { NextFunction, Request, Response } from "express";
import { ComplianceDocument } from "../entities/ComplianceDocument";
import { CreateComplianceDocumentDTO } from "../dtos/create-compliance-document.dto";
import { AppDataSource } from "../data-source";
import {
  calculateComplianceScore,
  toSafeComplianceDocument,
} from "../utils/compliance.util";
import { parsePositiveId } from "../utils/id.util";

export class ComplianceController {
  private complianceDocumentsRepository =
    AppDataSource.getRepository(ComplianceDocument);

  getMine = async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "hirer") {
      return res.status(403).json({ message: "Forbidden" });
    }

    try {
      const complianceDocuments = await this.complianceDocumentsRepository.find(
        {
          where: { hirer: { id: req.user.id } },
          relations: { hirer: true },
        },
      );

      // Calculate score
      const complianceScore = calculateComplianceScore(complianceDocuments);

      return res.status(200).json({
        complianceScore,
        documents: complianceDocuments.map(toSafeComplianceDocument),
      });
    } catch (error) {
      return next(error);
    }
  };

  upload = async (
    req: Request<{}, {}, CreateComplianceDocumentDTO>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "hirer") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "Valid file required" });
    }

    try {
      let complianceDoc = await this.complianceDocumentsRepository.findOne({
        where: {
          hirer: { id: req.user.id },
          documentType: req.body.documentType,
        },
        relations: { hirer: true },
      });

      const alreadyExisted = Boolean(complianceDoc);

      // Upsert document
      complianceDoc ??= this.complianceDocumentsRepository.create({
        hirer: { id: req.user.id },
        documentType: req.body.documentType,
      });

      // Update file data
      Object.assign(complianceDoc, {
        fileName: file.originalname,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        fileData: file.buffer,
        uploadedAt: new Date(),
      });

      const savedComplianceDoc =
        await this.complianceDocumentsRepository.save(complianceDoc);

      if (!savedComplianceDoc) {
        return res.status(500).json({ message: "Error saving compliance doc" });
      }

      return res
        .status(alreadyExisted ? 200 : 201)
        .json(toSafeComplianceDocument(savedComplianceDoc));
    } catch (error) {
      return next(error);
    }
  };

  deleteMine = async (
    req: Request<{ documentId: string }, {}, {}>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "hirer") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const documentId = parsePositiveId(req.params.documentId);

    if (!documentId) {
      return res.status(400).json({ message: "Invalid document ID" });
    }

    try {
      const complianceDoc = await this.complianceDocumentsRepository.findOne({
        where: {
          hirer: { id: req.user.id },
          id: documentId,
        },
        relations: { hirer: true },
      });

      if (!complianceDoc) {
        return res
          .status(404)
          .json({ message: "Compliance document not found" });
      }

      await this.complianceDocumentsRepository.remove(complianceDoc);

      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  };

  downloadMine = async (
    req: Request<{ documentId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "hirer") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const documentId = parsePositiveId(req.params.documentId);

    if (!documentId) {
      return res.status(400).json({ message: "Invalid document ID" });
    }

    try {
      const complianceDoc = await this.complianceDocumentsRepository.findOne({
        where: {
          hirer: { id: req.user.id },
          id: documentId,
        },
        relations: { hirer: true },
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
