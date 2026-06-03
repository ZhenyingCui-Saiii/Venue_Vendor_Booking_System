import { NextFunction, Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { FavouriteVenue } from "../entities/FavouriteVenue";
import { Venue } from "../entities/Venue";
import { CreateFavouriteVenueDTO } from "../dtos/create-favourite-venue.dto";

export class FavouriteController {
  private favouriteRepo = AppDataSource.getRepository(FavouriteVenue);
  private venueRepo = AppDataSource.getRepository(Venue);

  // Get favourites
  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const hirerId = req.user!.id;

      const favourites = await this.favouriteRepo.find({
        where: { hirer: { id: hirerId } },
        relations: { venue: true },
        order: { rankOrder: "ASC" },
      });

      return res.json({
        favourites: favourites.map((f) => ({
          id: f.id,
          venueId: f.venue.id,
          rankOrder: f.rankOrder,
          savedAt: f.savedAt,
          venue: f.venue,
        })),
      });
    } catch (error) {
      next(error);
    }
  };

  // Add favourite
  add = async (
    req: Request<{}, {}, CreateFavouriteVenueDTO>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const hirerId = req.user!.id;
      const { venueId, rankOrder } = req.body;

      // Check venue exists
      const venue = await this.venueRepo.findOne({ where: { id: venueId } });
      if (!venue) {
        return res.status(404).json({ message: "Venue not found" });
      }

      // Check duplicate venue
      const existing = await this.favouriteRepo.findOne({
        where: { hirer: { id: hirerId }, venue: { id: venueId } },
      });
      if (existing) {
        return res.status(409).json({ message: "Venue already in favourites" });
      }

      // Check rankOrder not already used
      const rankTaken = await this.favouriteRepo.findOne({
        where: { hirer: { id: hirerId }, rankOrder },
      });
      if (rankTaken) {
        return res.status(409).json({ message: "Rank order already in use" });
      }

      // Save favourite
      const favourite = this.favouriteRepo.create({
        hirer: { id: hirerId },
        venue: { id: venueId },
        rankOrder,
      });
      const saved = await this.favouriteRepo.save(favourite);

      return res.status(201).json({
        id: saved.id,
        venueId,
        rankOrder: saved.rankOrder,
        savedAt: saved.savedAt,
      });
    } catch (error) {
      next(error);
    }
  };

  // Remove favourite
  remove = async (
    req: Request<{ venueId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const hirerId = req.user!.id;
      const venueId = Number(req.params.venueId);

      if (isNaN(venueId)) {
        return res.status(400).json({ message: "Invalid venue ID" });
      }

      const favourite = await this.favouriteRepo.findOne({
        where: { hirer: { id: hirerId }, venue: { id: venueId } },
      });

      if (!favourite) {
        return res.status(404).json({ message: "Favourite not found" });
      }

      await this.favouriteRepo.remove(favourite);

      return res.json({ message: "Favourite removed" });
    } catch (error) {
      next(error);
    }
  };
}
