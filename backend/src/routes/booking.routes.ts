import { Router } from "express";
import { BookingController } from "../controllers/booking.controller";
import { CreateBookingDTO } from "../dtos/create-booking.dto";
import { requireAuth } from "../middleware/auth.middleware";
import { validateDto } from "../middleware/validate-dto.middleware";
import { CreateVendorCommentDTO } from "../dtos/create-vendor-comment.dto";

const router = Router();
const bookingController = new BookingController();

router.get("/", requireAuth, bookingController.getAll);
router.get("/:id", requireAuth, bookingController.getOne);
router.post(
  "/",
  requireAuth,
  validateDto(CreateBookingDTO),
  bookingController.create,
);

router.patch("/:id/cancel", requireAuth, bookingController.cancel);
router.patch("/:id/confirm", requireAuth, bookingController.confirm);
router.patch("/:id/decline", requireAuth, bookingController.decline);

router.post(
  "/:id/vendor-comments",
  requireAuth,
  validateDto(CreateVendorCommentDTO),
  bookingController.addVendorComment,
);

export default router;
