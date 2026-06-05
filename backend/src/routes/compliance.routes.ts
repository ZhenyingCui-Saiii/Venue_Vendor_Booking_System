import { Router } from "express";
import { ComplianceController } from "../controllers/compliance.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { CreateComplianceDocumentDTO } from "../dtos/create-compliance-document.dto";
import { validateDto } from "../middleware/validate-dto.middleware";
import { complianceUpload } from "../middleware/upload.middleware";

const complianceController = new ComplianceController();

const router = Router();

router.get("/", requireAuth, complianceController.getMine);
router.post(
  "/",
  requireAuth,
  complianceUpload.single("file"),
  validateDto(CreateComplianceDocumentDTO),
  complianceController.upload,
);
router.delete("/:documentId", requireAuth, complianceController.deleteMine);
router.get(
  "/:documentId/download",
  requireAuth,
  complianceController.downloadMine,
);

export default router;
