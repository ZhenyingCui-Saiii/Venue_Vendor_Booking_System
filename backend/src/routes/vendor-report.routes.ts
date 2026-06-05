import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/role.middleware";
import { VendorReportController } from "../controllers/vendor-report.controller";

const vendorReportController = new VendorReportController();

const router = Router();

router.get(
  "/summary",
  requireAuth,
  requireRole("vendor"),
  vendorReportController.getSummary,
);

router.get(
  "/venue-hirer-tallies",
  requireAuth,
  requireRole("vendor"),
  vendorReportController.getVenueHirerTallies,
);

router.get(
  "/combined-hirer-tallies",
  requireAuth,
  requireRole("vendor"),
  vendorReportController.getCombinedHirerTallies,
);

router.get(
  "/hirer-activity",
  requireAuth,
  requireRole("vendor"),
  vendorReportController.getHirerActivity
);

router.get(
  "/utilization?range=week|month|all",
  requireAuth,
  requireRole("vendor"),
  vendorReportController.getUtilization
);

export default router;