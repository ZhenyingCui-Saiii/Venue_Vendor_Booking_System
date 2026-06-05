import { NextFunction, Request, Response } from "express";
import { verifyToken } from "../utils/jwt.util";
import { AppDataSource } from "../data-source";
import { User } from "../entities/User";

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required" });
  }

  let tokenUser;

  try {
    const token = authHeader.replace("Bearer ", "");
    tokenUser = verifyToken(token);
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  try {
    const user = await AppDataSource.getRepository(User).findOne({
      where: {
        id: tokenUser.id,
        isActive: true,
      },
    });

    if (!user) {
      return res
        .status(401)
        .json({ message: "User no longer exists or is inactive" });
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    return next();
  } catch (error) {
    return next(error);
  }
}
