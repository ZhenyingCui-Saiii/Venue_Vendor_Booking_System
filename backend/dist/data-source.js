"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const BlockedTimeslot_1 = require("./entities/BlockedTimeslot");
const Booking_1 = require("./entities/Booking");
const ComplianceDocument_1 = require("./entities/ComplianceDocument");
const FavouriteVenue_1 = require("./entities/FavouriteVenue");
const HirerRating_1 = require("./entities/HirerRating");
const User_1 = require("./entities/User");
const VendorComment_1 = require("./entities/VendorComment");
const Venue_1 = require("./entities/Venue");
const VenueKeyword_1 = require("./entities/VenueKeyword");
const VenueReview_1 = require("./entities/VenueReview");
exports.AppDataSource = new typeorm_1.DataSource({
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
        BlockedTimeslot_1.BlockedTimeslot,
        Booking_1.Booking,
        ComplianceDocument_1.ComplianceDocument,
        FavouriteVenue_1.FavouriteVenue,
        HirerRating_1.HirerRating,
        User_1.User,
        VendorComment_1.VendorComment,
        Venue_1.Venue,
        VenueKeyword_1.VenueKeyword,
        VenueReview_1.VenueReview
    ], // Register entities with TypeORM, allowing it to manage the corresponding database table and perform CRUD operations based on the defined schema.
    migrations: [],
    subscribers: [],
});
//# sourceMappingURL=data-source.js.map