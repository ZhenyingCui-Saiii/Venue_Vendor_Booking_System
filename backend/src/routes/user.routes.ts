import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { UpdateUserDTO } from "../dtos/update-user.dto";
import { requireAuth } from "../middleware/auth.middleware";
import { validateDto } from "../middleware/validate-dto.middleware";
import { requireRole } from "../middleware/role.middleware";

const router = Router();
const userController = new UserController();

router.get("/me", requireAuth, userController.getMe);

router.get(
  "/me/reputation",
  requireAuth,
  requireRole("hirer"),
  userController.getMyReputation,
);

router.patch(
  "/me",
  requireAuth,
  validateDto(UpdateUserDTO),
  userController.updateMe,
);

router.delete("/me", requireAuth, userController.deactivateMe);

export default router;
