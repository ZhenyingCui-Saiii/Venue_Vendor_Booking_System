import { Router } from "express";
import { VenueController } from "../controllers/venue.controller";
import { CreateVenueDTO } from "../dtos/create-venue.dto";
import { UpdateVenueDTO } from "../dtos/update-venue.dto";
import { requireAuth } from "../middleware/auth.middleware";
import { validateDto } from "../middleware/validate-dto.middleware";

const router = Router();
const venueController = new VenueController();

router.get("/", venueController.getAll);
router.get("/:id", venueController.getOne);
router.post(
  "/",
  requireAuth,
  validateDto(CreateVenueDTO),
  venueController.create,
);
router.patch(
  "/:id",
  requireAuth,
  validateDto(UpdateVenueDTO),
  venueController.update,
);
router.delete("/:id", requireAuth, venueController.deactivate);

export default router;
