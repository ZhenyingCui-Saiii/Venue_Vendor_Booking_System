import "reflect-metadata";
import { DataSource } from "typeorm";
import { env } from "./config/env";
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
  host: env.db.host,
  port: env.db.port,
  username: env.db.username,
  password: env.db.password,
  database: env.db.database,
      options: {
        encrypt: env.db.encrypt, // Use this for Azure SQL Database
        //trustedConnection: false // Use this for Windows Authentication (if applicable)
    },
  // synchronize: true will automatically create database tables based on entity definitions
  // and update them when entity definitions change. This is useful during development
  // but should be disabled in production to prevent accidental data loss.
  synchronize: env.db.synchronize, 
  logging: env.db.logging, // Enable logging for debugging purposes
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