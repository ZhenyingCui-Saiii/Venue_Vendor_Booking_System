import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { CreateUserDTO } from "../dtos/create-user.dto";
import { SignInDTO } from "../dtos/sign-in.dto";
import { requireAuth } from "../middleware/auth.middleware";
import { validateDto } from "../middleware/validate-dto.middleware";

const router = Router();
const authController = new AuthController();

router.post("/register", validateDto(CreateUserDTO), authController.register);
router.post("/sign-in", validateDto(SignInDTO), authController.signIn);
router.get("/me", requireAuth, authController.me);
router.post("/sign-out", requireAuth, authController.signOut);

export default router;
