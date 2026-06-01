import { Request, Response } from "express";
import { Venue } from "../entities/Venue";
import { CreateVenueDTO } from "../dtos/create-venue.dto";
import { VenueKeyword } from "../entities/VenueKeyword";
import { AppDataSource } from "../data-source";
import { normalizeKeywords } from "../utils/keywords";
import { canManageVenue, toSafeVenue } from "../utils/venue";
import { parsePositiveId } from "../utils/id";

export class VenueController {
  private venueRepo = AppDataSource.getRepository(Venue);
  private keywordRepo = AppDataSource.getRepository(VenueKeyword);

  getAll = async (req: Request, res: Response) => {
    const venues = await this.venueRepo.find({
      where: { isActive: true },
      relations: {
        keywords: true,
        vendor: true,
      },
    });

    res.json(venues.map(toSafeVenue));
  };

  getOne = async (req: Request, res: Response) => {
    const venueId = Number(req.params.id);

    if (parsePositiveId(venueId)) {
      return res.status(400).json({ message: "Invalid venue ID" });
    }

    const venue = await this.venueRepo.findOne({
      where: {
        isActive: true,
        id: venueId,
      },
      relations: {
        keywords: true,
        vendor: true,
      },
    });

    if (!venue) {
      return res.status(404).json({ message: "Venue not found" });
    }

    res.json(toSafeVenue(venue));
  };

  create = async (req: Request<{}, {}, CreateVenueDTO>, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor" && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const { keywords, ...venueData } = req.body;

    const venue = this.venueRepo.create({
      ...venueData,
      vendor: { id: req.user.id },
    });

    try {
      const savedVenue = await this.venueRepo.save(venue);

      if (keywords !== undefined) {
        const keywordEntities = normalizeKeywords(keywords).map((keyword) =>
          this.keywordRepo.create({
            venue: savedVenue,
            keyword,
          }),
        );

        await this.keywordRepo.save(keywordEntities);
      }

      const venueWithKeywords = await this.venueRepo.findOne({
        where: { id: savedVenue.id },
        relations: {
          keywords: true,
          vendor: true,
        },
      });

      if (!venueWithKeywords) {
        return res
          .status(404)
          .json({ message: "Venue not found after saving" });
      }

      return res.status(201).json(toSafeVenue(venueWithKeywords));
    } catch (error) {
      return res.status(500).json({ message: "Error saving venue", error });
    }
  };

  update = async (req: Request, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor" && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const venueId = Number(req.params.id);

    if (Number.isNaN(venueId)) {
      return res.status(400).json({ message: "Invalid venue ID" });
    }

    let venue = await this.venueRepo.findOne({
      where: { id: venueId },
      relations: {
        keywords: true,
        vendor: true,
      },
    });

    if (!venue) {
      return res.status(404).json({ message: "Venue not found" });
    }

    // Check if current user is owner of venue
    if (!canManageVenue(venue, req.user)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const { keywords, ...venueData } = req.body;

    this.venueRepo.merge(venue, venueData);

    try {
      const savedVenue = await this.venueRepo.save(venue);

      if (keywords !== undefined) {
        await this.keywordRepo.delete({
          venue: { id: savedVenue.id },
        });

        const keywordEntities = normalizeKeywords(keywords).map((keyword) =>
          this.keywordRepo.create({
            venue: savedVenue,
            keyword,
          }),
        );

        await this.keywordRepo.save(keywordEntities);
      }

      const venueWithKeywords = await this.venueRepo.findOne({
        where: { id: savedVenue.id },
        relations: {
          keywords: true,
          vendor: true,
        },
      });

      if (!venueWithKeywords) {
        return res
          .status(404)
          .json({ message: "Venue not found after saving" });
      }

      return res.status(200).json(toSafeVenue(venueWithKeywords));
    } catch (error) {
      return res.status(500).json({ message: "Error saving venue", error });
    }
  };

  /**
   * Deactivate venue record
   * @param req - Express request object containing venue_id in params
   * @param res - Express response object
   * @returns 204 status on success, 401 if not authenticated, 403 if venue not owned by current user, 404 if venue not found, 500 if deactivating/updating venue fails
   */
  deactivate = async (req: Request, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor" && req.user.role != "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    /** Deactivate the venue in the database */
    const venueId = Number(req.params.id);

    if (Number.isNaN(venueId)) {
      return res.status(400).json({ message: "Invalid venue ID" });
    }

    const venue = await this.venueRepo.findOne({
      where: { id: venueId },
      relations: { vendor: true },
    });

    /** Check if the venue exists, if not, return a 404 error */
    if (!venue) {
      return res.status(404).json({ message: "Venue not found" });
    }

    // Check if current user is owner of venue
    if (!canManageVenue(venue, req.user)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    // Deactivate venue
    venue.isActive = false;

    // Save deactivated venue to database
    try {
      await this.venueRepo.save(venue);
    } catch (error) {
      return res
        .status(500)
        .json({ message: "Error deactivating venue", error });
    }

    /** Return a 204 status on success */
    res.status(204).send();
  };
}
