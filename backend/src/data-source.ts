import "reflect-metadata";
import { DataSource } from "typeorm";
import { BlockedTimeslot } from "./entities/BlockedTimeslot";
import { Booking } from "./entities/Booking";
import { ComplianceDocument } from "./entities/ComplianceDocument";
import { FavouriteVenue } from "./entities/FavouriteVenue";
import { HirerRating } from "./entities/HirerRating";
import { User } from "./entities/User";
import { VendorComment } from "./entities/VendorComment";
import { Venue } from "./entities/Venue";
import { VenueKeyword } from "./entities/VenueKeyword";
import { VenueReview } from "./entities/VenueReview";

export const AppDataSource = new DataSource({
  type: "mssql",
  host: "dipto-database.cn2ems8y2mfe.ap-southeast-2.rds.amazonaws.com",
  username: "diptoStudent",
  password: "COSC2758-2026@!",
  database: "diptoStudent",
      options: {
        encrypt: false, // Use this for Azure SQL Database
        //trustedConnection: false // Use this for Windows Authentication (if applicable)
    },
  // synchronize: true will automatically create database tables based on entity definitions
  // and update them when entity definitions change. This is useful during development
  // but should be disabled in production to prevent accidental data loss.
  synchronize: true, 
  logging: true, // Enable logging for debugging purposes
  entities: [
        BlockedTimeslot,
        Booking,
        ComplianceDocument,
        FavouriteVenue,
        HirerRating,
        User,
        VendorComment,
        Venue,
        VenueKeyword,
        VenueReview
    ], // Register entities with TypeORM, allowing it to manage the corresponding database table and perform CRUD operations based on the defined schema.
  migrations: [],
  subscribers: [],
});