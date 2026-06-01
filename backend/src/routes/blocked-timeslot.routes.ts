import { Router } from "express";
import { BlockedTimeslotController } from "../controllers/blocked-timeslot.controller";
import { CreateBlockedTimeslotDTO } from "../dtos/create-blocked-timeslot.dto";
import { requireAuth } from "../middleware/auth.middleware";
import { validateDto } from "../middleware/validate-dto.middleware";

const router = Router();
const blockedTimeslotController = new BlockedTimeslotController();

router.get("/venue/:venueId", requireAuth, blockedTimeslotController.getAll);
router.post(
  "/",
  requireAuth,
  validateDto(CreateBlockedTimeslotDTO),
  blockedTimeslotController.create,
);
router.delete("/:id", requireAuth, blockedTimeslotController.delete);

export default router;
