import { ObjectLiteral, Repository } from "typeorm";
import { AppDataSource } from "../data-source";
import { BlockedTimeslot } from "../entities/BlockedTimeslot";
import { Booking } from "../entities/Booking";
import { ComplianceDocument } from "../entities/ComplianceDocument";
import { FavouriteVenue } from "../entities/FavouriteVenue";
import { HirerRating } from "../entities/HirerRating";
import { User } from "../entities/User";
import { VendorComment } from "../entities/VendorComment";
import { Venue } from "../entities/Venue";
import { VenueKeyword } from "../entities/VenueKeyword";
import { VenueReview } from "../entities/VenueReview";
import {
  seedBlockedTimeslots,
  seedBookings,
  seedComplianceDocuments,
  seedFavouriteVenues,
  seedHirerRatings,
  seedUsers,
  seedVendorComments,
  seedVenueKeywords,
  seedVenueReviews,
  seedVenues,
} from "../utils/seed.util";

// Function to clear repository
async function clearRepository<T extends ObjectLiteral>(repo: Repository<T>) {
  await repo.query(`DELETE FROM [${repo.metadata.tableName}]`);
}

// Initialize database with seed values
async function main() {
  // Initialize database
  await AppDataSource.initialize();

  // Get all repos
  const vendorCommentRepo = AppDataSource.getRepository(VendorComment);
  const hirerRatingRepo = AppDataSource.getRepository(HirerRating);
  const venueReviewRepo = AppDataSource.getRepository(VenueReview);
  const favouriteVenueRepo = AppDataSource.getRepository(FavouriteVenue);
  const complianceDocumentRepo =
    AppDataSource.getRepository(ComplianceDocument);
  const blockedTimeslotRepo = AppDataSource.getRepository(BlockedTimeslot);
  const bookingRepo = AppDataSource.getRepository(Booking);
  const venueKeywordRepo = AppDataSource.getRepository(VenueKeyword);
  const venueRepo = AppDataSource.getRepository(Venue);
  const userRepo = AppDataSource.getRepository(User);

  // Clear all repos
  await clearRepository(vendorCommentRepo);
  await clearRepository(hirerRatingRepo);
  await clearRepository(venueReviewRepo);
  await clearRepository(favouriteVenueRepo);
  await clearRepository(complianceDocumentRepo);
  await clearRepository(blockedTimeslotRepo);
  await clearRepository(bookingRepo);
  await clearRepository(venueKeywordRepo);
  await clearRepository(venueRepo);
  await clearRepository(userRepo);

  // Seed users
  const usersByKey = await seedUsers(userRepo);
  // Seed venues
  const venuesByKey = await seedVenues(venueRepo, usersByKey);

  // Seed venue keywords
  await seedVenueKeywords(venueKeywordRepo, venuesByKey);
  // Seed blocked timeslots
  await seedBlockedTimeslots(blockedTimeslotRepo, venuesByKey);

  // Seed bookings
  const bookingsByKey = await seedBookings(
    bookingRepo,
    usersByKey,
    venuesByKey,
  );

  // Seed favourite venues
  await seedFavouriteVenues(favouriteVenueRepo, usersByKey, venuesByKey);
  // Seed compliance documents
  await seedComplianceDocuments(complianceDocumentRepo, usersByKey);
  // Seed vendor comments
  await seedVendorComments(vendorCommentRepo, bookingsByKey);
  // Seed hirer ratings
  await seedHirerRatings(hirerRatingRepo, bookingsByKey);
  // Seed venue reviews
  await seedVenueReviews(venueReviewRepo, bookingsByKey);

  console.log("Database seeded successfully.");
}

// Call initialization procedure
main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  });
