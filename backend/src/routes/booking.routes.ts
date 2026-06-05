import { Router } from "express";
import { BookingController } from "../controllers/booking.controller";
import { CreateBookingDTO } from "../dtos/create-booking.dto";
import { requireAuth } from "../middleware/auth.middleware";
import { validateDto } from "../middleware/validate-dto.middleware";
import { CreateVendorCommentDTO } from "../dtos/create-vendor-comment.dto";
import { CreateHirerRatingDTO } from "../dtos/create-hirer-rating.dto";
import { HirerRatingController } from "../controllers/hirer-rating.controller";
import { CreateVenueReviewDTO } from "../dtos/create-venue-review.dto";
import { VenueReviewController } from "../controllers/venue-review.controller";
import { ApplicantController } from "../controllers/applicant.controller";
import { requireRole } from "../middleware/role.middleware";

const router = Router();
const bookingController = new BookingController();
const hirerRatingController = new HirerRatingController();
const venueReviewController = new VenueReviewController();
const applicantController = new ApplicantController();

router.get("/", requireAuth, bookingController.getAll);
router.get("/:id", requireAuth, bookingController.getOne);
router.post(
  "/",
  requireAuth,
  requireRole("hirer"),
  validateDto(CreateBookingDTO),
  bookingController.create,
);

router.patch(
  "/:id/cancel",
  requireAuth,
  requireRole("hirer"),
  bookingController.cancel,
);
router.patch(
  "/:id/confirm",
  requireAuth,
  requireRole("vendor"),
  bookingController.confirm,
);
router.patch(
  "/:id/decline",
  requireAuth,
  requireRole("vendor"),
  bookingController.decline,
);

router.put(
  "/:bookingId/vendor-comment",
  requireAuth,
  requireRole("vendor"),
  validateDto(CreateVendorCommentDTO),
  bookingController.addVendorComment,
);

// Hirer rating
router.put(
  "/:bookingId/hirer-rating",
  requireAuth,
  requireRole("vendor"),
  validateDto(CreateHirerRatingDTO),
  hirerRatingController.create,
);

// Venue reviews
router.put(
  "/:bookingId/venue-review",
  requireAuth,
  requireRole("hirer"),
  validateDto(CreateVenueReviewDTO),
  venueReviewController.create,
);

// Applicant for vendor
router.get(
  "/:bookingId/applicant",
  requireAuth,
  requireRole("vendor"),
  applicantController.getApplicant,
);

router.get(
  "/:bookingId/applicant/compliance-documents",
  requireAuth,
  requireRole("vendor"),
  applicantController.getApplicantComplianceDocuments,
);

router.get(
  "/:bookingId/applicant/compliance-documents/:documentId/download",
  requireAuth,
  requireRole("vendor"),
  applicantController.downloadApplicantComplianceDocument,
);

export default router;
