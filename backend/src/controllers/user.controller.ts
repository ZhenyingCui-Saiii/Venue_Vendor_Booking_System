import { Request, Response } from "express";
import { User } from "../entities/User";
import { AppDataSource } from "../data-source";
import { toSafeUser } from "../utils/user";

export class UserController {
  private userRepo = AppDataSource.getRepository(User);

  /**
   * Retrieves current user by user_id
   * @param req - Express request object containing user_id in params
   * @param res - Express response object
   * @returns JSON object of the user, 401 if not authenticated, 404 if not found
   */
  getMe = async (req: Request, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const user = await this.userRepo.findOneBy({
      id: req.user.id,
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(toSafeUser(user));
  };

  /**
   * Updates current user record
   * @param req - Express request object containing user_id in params and update data in body
   * @param res - Express response object
   * @returns JSON object of the updated user, 401 if not authenticated, 404 if not found, 500 if saving user fails
   */
  updateMe = async (req: Request, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    /** Retrieve the user from the database */
    let user = await this.userRepo.findOneBy({
      id: req.user.id,
    });

    /** Check if the user exists, if not, return a 404 error */
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    /** Merge the existing user with the new data from the request body */
    this.userRepo.merge(user, req.body);

    /** Save the updated user to the database */
    try {
      await this.userRepo.save(user);
    } catch (error) {
      return res.status(500).json({ message: "Error saving user", error });
    }

    /** Return the updated user */
    res.json(toSafeUser(user));
  };

  /**
   * Deactivate current user record
   * @param req - Express request object containing user_id in params
   * @param res - Express response object
   * @returns 204 status on success, 401 if not authenticated, 404 if user not found, 500 if deactivating/updating user fails
   */
  deactivateMe = async (req: Request, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    /** Deactivate the user in the database */
    const user = await this.userRepo.findOneBy({
      id: req.user.id,
    });

    /** Check if the user exists, if not, return a 404 error */
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Deactivate user
    user.isActive = false;

    // Save deactivated user to database
    try {
      await this.userRepo.save(user);
    } catch (error) {
      return res.status(500).json({ message: "Error deactivating user", error });
    }

    /** Return a 204 status on success */
    res.status(204).send();
  };
}
