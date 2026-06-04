import { Router } from "express";
import { ComplianceController } from "../controllers/compliance.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { CreateComplianceDocumentDTO } from "../dtos/create-compliance-document.dto";
import { validateDto } from "../middleware/validate-dto.middleware";

const complianceController = new ComplianceController();

const router = Router();

router.get("/", requireAuth, complianceController.getMine);
router.post(
  "/",
  requireAuth,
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
