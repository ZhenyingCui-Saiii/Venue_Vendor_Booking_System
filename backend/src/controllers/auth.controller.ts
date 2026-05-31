import { NextFunction, Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { CreateUserDTO } from "../dtos/create-user.dto";
import { User } from "../entities/User";
import { generateToken } from "../utils/jwt";
import { hashPassword, verifyPassword } from "../utils/password";

function toSafeUser(user: User) {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    isActive: user.isActive,
  };
}

export class AuthController {
  private userRepo = AppDataSource.getRepository(User);

  register = async (
    req: Request<{}, {}, CreateUserDTO>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const dto = req.body;

      const existingUser = await this.userRepo.findOne({
        where: { email: dto.email },
      });

      if (existingUser) {
        return res.status(409).json({ message: "Email is already registered" });
      }

      const user = this.userRepo.create({
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        passwordHash: await hashPassword(dto.password),
        phone: dto.phone ?? null,
        role: dto.role,
        avatarUrl: dto.avatarUrl ?? null,
        bio: dto.bio ?? null,
        isActive: true,
      });

      const savedUser = await this.userRepo.save(user);

      return res.status(201).json({
        message: "User registered successfully",
        user: toSafeUser(savedUser),
      });
    } catch (error) {
      next(error);
    }
  };

  signIn = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;

      const user = await this.userRepo.findOne({
        where: { email },
      });

      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const passwordMatches = await verifyPassword(password, user.passwordHash);

      if (!passwordMatches) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role,
      });

      return res.json({
        token,
        user: toSafeUser(user),
      });
    } catch (error) {
      next(error);
    }
  };

  me = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const user = await this.userRepo.findOne({
        where: { id: req.user.id },
      });

      if (!user || !user.isActive) {
        return res.status(404).json({ message: "User not found" });
      }

      return res.json(toSafeUser(user));
    } catch (error) {
      next(error);
    }
  };

  signOut = async (_req: Request, res: Response) => {
    return res.json({ message: "Logged out successfully" });
  };
}
