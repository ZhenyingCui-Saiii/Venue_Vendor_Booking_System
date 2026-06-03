import { Router } from "express";
import { FavouriteController } from "../controllers/favourite.controller";
import { CreateFavouriteVenueDTO } from "../dtos/create-favourite-venue.dto";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/role.middleware";
import { validateDto } from "../middleware/validate-dto.middleware";

const router = Router();
const favouriteController = new FavouriteController();

router.get("/", requireAuth, requireRole("hirer"), favouriteController.getAll);
router.post("/", requireAuth, requireRole("hirer"), validateDto(CreateFavouriteVenueDTO), favouriteController.add);
router.delete("/:venueId", requireAuth, requireRole("hirer"), favouriteController.remove);

export default router;
