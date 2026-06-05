import { Router } from "express";
import { VenueController } from "../controllers/venue.controller";
import { CreateVenueDTO } from "../dtos/create-venue.dto";
import { UpdateVenueDTO } from "../dtos/update-venue.dto";
import { requireAuth } from "../middleware/auth.middleware";
import { validateDto } from "../middleware/validate-dto.middleware";
import { BlockedTimeslotController } from "../controllers/blocked-timeslot.controller";
import { CreateBlockedTimeslotDTO } from "../dtos/create-blocked-timeslot.dto";
import { VenueReviewController } from "../controllers/venue-review.controller";
import { requireRole } from "../middleware/role.middleware";

const router = Router();
const venueController = new VenueController();
const blockedTimeslotController = new BlockedTimeslotController();
const venueReviewController = new VenueReviewController();

router.get("/", venueController.getAll);

router.get("/:id", venueController.getOne);

router.post(
  "/",
  requireAuth,
  requireRole("vendor"),
  validateDto(CreateVenueDTO),
  venueController.create,
);

// Routes for vendor
router.get(
  "/mine",
  requireAuth,
  requireRole("vendor"),
  venueController.getMine,
);

router.get(
  "/:venueId/blocked-timeslots",
  requireAuth,
  requireRole("vendor"),
  blockedTimeslotController.getAll,
);

router.post(
  "/:venueId/blocked-timeslots",
  requireAuth,
  requireRole("vendor"),
  validateDto(CreateBlockedTimeslotDTO),
  blockedTimeslotController.create,
);

router.delete(
  "/:venueId/blocked-timeslots/:blockId",
  requireAuth,
  requireRole("vendor"),
  blockedTimeslotController.delete,
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("vendor"),
  validateDto(UpdateVenueDTO),
  venueController.update,
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("vendor"),
  venueController.deactivate,
);

// Blocked timeslots
// Route for everyone
router.get("/:venueId/availability", blockedTimeslotController.availability);

// Reviews after confirmed booking
router.get("/:venueId/reviews", venueReviewController.getAllForVenue);

export default router;
