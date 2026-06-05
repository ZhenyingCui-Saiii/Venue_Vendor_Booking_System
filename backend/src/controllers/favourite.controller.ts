import { NextFunction, Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { FavouriteVenue } from "../entities/FavouriteVenue";
import { Venue } from "../entities/Venue";
import { CreateFavouriteVenueDTO } from "../dtos/create-favourite-venue.dto";
import { UpdateFavouriteVenueDTO } from "../dtos/update-favourite-venue.dto";
import { parsePositiveId } from "../utils/id.util";
import { toSafeFavourite } from "../utils/favourite.util";

export class FavouriteController {
  private favouriteRepo = AppDataSource.getRepository(FavouriteVenue);
  private venueRepo = AppDataSource.getRepository(Venue);

  // Get favourites
  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Authentication required" });
      } else if (req.user.role !== "hirer") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const favourites = await this.favouriteRepo.find({
        where: { hirer: { id: req.user.id } },
        relations: {
          venue: {
            vendor: true,
            keywords: true,
          },
        },
        order: { rankOrder: "ASC" },
      });

      return res.json(favourites.map(toSafeFavourite));
    } catch (error) {
      return next(error);
    }
  };

  // Add favourite
  add = async (
    req: Request<{}, {}, CreateFavouriteVenueDTO>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Authentication required" });
      } else if (req.user.role !== "hirer") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const { venueId } = req.body;

      // Check venue exists
      const venue = await this.venueRepo.findOne({
        where: {
          id: venueId,
          isActive: true,
        },
        relations: {
          vendor: true,
          keywords: true,
        },
      });

      if (!venue) {
        return res.status(404).json({ message: "Venue not found" });
      }

      // Check duplicate venue
      const existing = await this.favouriteRepo.findOne({
        where: {
          hirer: { id: req.user.id },
          venue: { id: venueId },
        },
      });

      if (existing) {
        return res.status(409).json({ message: "Venue already in favourites" });
      }

      const lastFavourite = await this.favouriteRepo.findOne({
        where: { hirer: { id: req.user.id } },
        order: { rankOrder: "DESC" },
      });

      // Create favourite with calculated rank
      const favourite = this.favouriteRepo.create({
        hirer: { id: req.user.id },
        venue,
        rankOrder: (lastFavourite?.rankOrder ?? 0) + 1,
      });

      const savedFavourite = await this.favouriteRepo.save(favourite);

      return res.status(201).json(toSafeFavourite(savedFavourite));
    } catch (error) {
      return next(error);
    }
  };

  // Remove favourite
  remove = async (
    req: Request<{ venueId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Authentication required" });
      } else if (req.user.role !== "hirer") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const venueId = parsePositiveId(req.params.venueId);

      if (!venueId) {
        return res.status(400).json({ message: "Invalid venue ID" });
      }

      const favourite = await this.favouriteRepo.findOne({
        where: {
          hirer: { id: req.user.id },
          venue: { id: venueId },
        },
      });

      if (!favourite) {
        return res.status(404).json({ message: "Favourite not found" });
      }

      // Remove favourite
      await this.favouriteRepo.remove(favourite);

      // Get remaining favourites
      const remaining = await this.favouriteRepo.find({
        where: {
          hirer: { id: req.user.id },
        },
        order: { rankOrder: "ASC" },
      });

      // Update rank order for remaining favourites
      remaining.forEach((fav, index) => {
        fav.rankOrder = index + 1;
      });

      await this.favouriteRepo.save(remaining);

      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  };

  updateOrder = async (
    req: Request<{}, {}, UpdateFavouriteVenueDTO>,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "hirer") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const hirerId = req.user.id;
    const { venueIds } = req.body;

    try {
      const favourites = await this.favouriteRepo.find({
        where: { hirer: { id: hirerId } },
        relations: {
          venue: {
            vendor: true,
            keywords: true,
          },
        },
        order: { rankOrder: "ASC" },
      });

      if (venueIds.length !== favourites.length) {
        return res
          .status(400)
          .json({ message: "Favourite order must include all favourites" });
      }

      const byVenueId = new Map(favourites.map((fav) => [fav.venue.id, fav]));

      if (venueIds.some((venueId) => !byVenueId.has(venueId))) {
        return res
          .status(400)
          .json({ message: "Favourite order contains unknown venue" });
      }

      const reordered = venueIds.map((venueId, index) => {
        const favourite = byVenueId.get(venueId)!;
        favourite.rankOrder = index + 1;
        return favourite;
      });

      await this.favouriteRepo.save(reordered);

      const updatedFavourites = await this.favouriteRepo.find({
        where: { hirer: { id: hirerId } },
        relations: {
          venue: {
            vendor: true,
            keywords: true,
          },
        },
        order: { rankOrder: "ASC" },
      });

      return res.json(updatedFavourites.map(toSafeFavourite));
    } catch (error) {
      return next(error);
    }
  };
}
