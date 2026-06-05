import { NextFunction, Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { Booking } from "../entities/Booking";

export class VendorReportController {
  private bookingRepository = AppDataSource.getRepository(Booking);
  
  getSummary = async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    // TODO:
    try {
      const bookings = await this.bookingRepository.find({
        where: {
          vendor: {
            id: req.user.id
          },
        },
        relations: {
          hirer: true,
          venue: {
            keywords: true,
          },
        },
      });

      
    } catch (error) {
      return next(error);
    }
  }

  getVenueHirerTallies = async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    // TODO:
    try {
      const bookings = await this.bookingRepository.find({
        where: {
          vendor: {
            id: req.user.id
          },
        },
        relations: {
          hirer: true,
          venue: {
            keywords: true,
          },
        },
      });

      
    } catch (error) {
      return next(error);
    }
  }

  getCombinedHirerTallies = async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    // TODO:
    try {
      const bookings = await this.bookingRepository.find({
        where: {
          vendor: {
            id: req.user.id
          },
        },
        relations: {
          hirer: true,
          venue: {
            keywords: true,
          },
        },
      });

      
    } catch (error) {
      return next(error);
    }
  }

  getHirerActivity = async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    // TODO:
    try {
      const bookings = await this.bookingRepository.find({
        where: {
          vendor: {
            id: req.user.id
          },
        },
        relations: {
          hirer: true,
          venue: {
            keywords: true,
          },
        },
      });

      
    } catch (error) {
      return next(error);
    }
  }

  getUtilization = async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    } else if (req.user.role !== "vendor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    // TODO:
    try {
      const bookings = await this.bookingRepository.find({
        where: {
          vendor: {
            id: req.user.id
          },
        },
        relations: {
          hirer: true,
          venue: {
            keywords: true,
          },
        },
      });

      
    } catch (error) {
      return next(error);
    }
  }
}