import { Router } from "express";
import { ComplianceController } from "../controllers/compliance.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { CreateComplianceDocumentDTO } from "../dtos/create-compliance-document.dto";
import { validateDto } from "../middleware/validate-dto.middleware";
import { complianceUpload } from "../middleware/upload.middleware";
import { requireRole } from "../middleware/role.middleware";

const complianceController = new ComplianceController();

const router = Router();

router.get(
  "/",
  requireAuth,
  requireRole("hirer"),
  complianceController.getMine,
);

router.post(
  "/",
  requireAuth,
  requireRole("hirer"),
  complianceUpload.single("file"),
  validateDto(CreateComplianceDocumentDTO),
  complianceController.upload,
);

router.delete(
  "/:documentId",
  requireAuth,
  requireRole("hirer"),
  complianceController.deleteMine,
);

router.get(
  "/:documentId/download",
  requireAuth,
  requireRole("hirer"),
  complianceController.downloadMine,
);

export default router;
