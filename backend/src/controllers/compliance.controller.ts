import { NextFunction, Request, Response } from "express";
import { ComplianceDocument } from "../entities/ComplianceDocument";
import { CreateComplianceDocumentDTO } from "../dtos/create-compliance-document.dto";
import { AppDataSource } from "../data-source";
import {
  toSafeComplianceDocument,
  validateDocumentType,
} from "../utils/compliance.util";
import { User } from "../entities/User";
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

      return res
        .status(201)
        .json(complianceDocuments.map(toSafeComplianceDocument));
    } catch (error) {
      return next(error);
    }
  };

  upload = async (
    req: Request<{ file: File }, {}, CreateComplianceDocumentDTO>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "hirer") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const validatedDoc = validateDocumentType(req.params.file);

    try {
      let complianceDoc = await this.complianceDocumentsRepository.findOne({
        where: { documentType: validatedDoc.documentType },
      });

      const alreadyExisted = Boolean(complianceDoc);

      if (alreadyExisted) {
        complianceDoc!.fileData = await req.params.file.arrayBuffer();
        complianceDoc!.fileName = req.params.file.name;
        complianceDoc!.mimeType = req.params.file.type;
        complianceDoc!.sizeBytes = req.params.file.size;
        complianceDoc!.uploadedAt = new Date();
      } else {
        complianceDoc = this.complianceDocumentsRepository.create({
          hirer: req.user,
          documentType: validatedDoc.documentType,
          fileName: req.params.file.name,
          mimeType: req.params.file.type,
          sizeBytes: req.params.file.size,
          fileData: req.params.file.arrayBuffer(),
        });
      }

      const savedComplianceDoc =
        await this.complianceDocumentsRepository.save(complianceDoc);

      if (!savedComplianceDoc) {
        return res.status(500).json({ message: "Error saving compliance doc" });
      }

      return res.status(alreadyExisted ? 200 : 201).json(savedComplianceDoc);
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
      return res.status(409).json({ message: "Invalid document ID" });
    }

    try {
      const complianceDoc = await this.complianceDocumentsRepository.findOne({
        where: { id: documentId },
      });

      if (!complianceDoc) {
        return res
          .status(404)
          .json({ message: "Compliance document not found" });
      }

      await this.complianceDocumentsRepository.delete(complianceDoc);

      return res.status(200).json({ message: "Compliance document deleted" });
    } catch (error) {
      return next(error);
    }
  };

  downloadMine = async (req: Request, res: Response, next: NextFunction) => {};
}
