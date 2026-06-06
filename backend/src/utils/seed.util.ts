import { Repository } from "typeorm";
import { BlockedTimeslot } from "../entities/BlockedTimeslot";
import { Booking, BookingStatus } from "../entities/Booking";
import { ComplianceDocument } from "../entities/ComplianceDocument";
import { FavouriteVenue } from "../entities/FavouriteVenue";
import { HirerRating } from "../entities/HirerRating";
import { User } from "../entities/User";
import { VendorComment } from "../entities/VendorComment";
import { Venue } from "../entities/Venue";
import { VenueKeyword } from "../entities/VenueKeyword";
import { VenueReview } from "../entities/VenueReview";
import { hashPassword } from "./password.util";

type EntityMap<T> = Record<string, T>;

function toDate(value: string): Date {
  return new Date(value);
}

export async function seedUsers(
  userRepo: Repository<User>,
): Promise<EntityMap<User>> {
  const users: {
    key: string;
    firstName: string;
    lastName: string;
    email: string;
    plainPassword: string;
    phone: string;
    role: "hirer" | "vendor" | "admin";
    bio: string;
    avatarUrl: string | null;
    isActive: boolean;
  }[] = [
    {
      key: "saiHirer",
      firstName: "Sai",
      lastName: "Hirer",
      email: "sai_hirer@gmail.com",
      plainPassword: "Sai@1234",
      phone: "0411000001",
      role: "hirer",
      bio: "Regular hirer looking for flexible event spaces.",
      avatarUrl: null,
      isActive: true,
    },
    {
      key: "paulHirer",
      firstName: "Paul",
      lastName: "Hirer",
      email: "paul_hirer@gmail.com",
      plainPassword: "Paul@1234",
      phone: "0411000002",
      role: "hirer",
      bio: "Organises community and private events.",
      avatarUrl: null,
      isActive: true,
    },
    {
      key: "frankHirer",
      firstName: "Frank",
      lastName: "Hirer",
      email: "frank_hirer@gmail.com",
      plainPassword: "Frank@1234",
      phone: "0411000003",
      role: "hirer",
      bio: "Books venues for workshops and meetups.",
      avatarUrl: null,
      isActive: true,
    },
    {
      key: "saiVendor",
      firstName: "Sai",
      lastName: "Vendor",
      email: "sai_vendor@gmail.com",
      plainPassword: "Sai@1234",
      phone: "0422000001",
      role: "vendor",
      bio: "Manages premium Melbourne event venues.",
      avatarUrl: null,
      isActive: true,
    },
    {
      key: "paulVendor",
      firstName: "Paul",
      lastName: "Vendor",
      email: "paul_vendor@gmail.com",
      plainPassword: "Paul@1234",
      phone: "0422000002",
      role: "vendor",
      bio: "Vendor account for secondary ownership tests.",
      avatarUrl: null,
      isActive: true,
    },
    {
      key: "frankVendor",
      firstName: "Frank",
      lastName: "Vendor",
      email: "frank_vendor@gmail.com",
      plainPassword: "Frank@1234",
      phone: "0422000003",
      role: "vendor",
      bio: "Vendor account for access-control tests.",
      avatarUrl: null,
      isActive: true,
    },
    {
      key: "alice",
      firstName: "Alice",
      lastName: "Wang",
      email: "alice@example.com",
      plainPassword: "Alice@1234",
      phone: "0411000001",
      role: "hirer",
      bio: "Plans weddings and formal private events.",
      avatarUrl: null,
      isActive: true,
    },
    {
      key: "bob",
      firstName: "Bob",
      lastName: "Chen",
      email: "bob@example.com",
      plainPassword: "Bob@1234",
      phone: "0422000002",
      role: "hirer",
      bio: "Organises live music and entertainment events.",
      avatarUrl: null,
      isActive: true,
    },
    {
      key: "carol",
      firstName: "Carol",
      lastName: "Smith",
      email: "carol@example.com",
      plainPassword: "Carol@1234",
      phone: "0433000003",
      role: "hirer",
      bio: "Runs corporate meetings and strategy workshops.",
      avatarUrl: null,
      isActive: true,
    },
    {
      key: "david",
      firstName: "David",
      lastName: "Lee",
      email: "david@example.com",
      plainPassword: "David@1234",
      phone: "0444000004",
      role: "hirer",
      bio: "Occasional hirer for private celebrations.",
      avatarUrl: null,
      isActive: true,
    },
    {
      key: "emma",
      firstName: "Emma",
      lastName: "Johnson",
      email: "emma@example.com",
      plainPassword: "Emma@1234",
      phone: "0444000005",
      role: "hirer",
      bio: "Experienced event organiser.",
      avatarUrl: null,
      isActive: true,
    },
  ];

  const usersByKey: EntityMap<User> = {};

  for (const userData of users) {
    const user = userRepo.create({
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      passwordHash: await hashPassword(userData.plainPassword),
      phone: userData.phone,
      role: userData.role,
      bio: userData.bio,
      avatarUrl: userData.avatarUrl,
      isActive: userData.isActive,
    });

    usersByKey[userData.key] = await userRepo.save(user);
  }

  return usersByKey;
}

export async function seedVenues(
  venueRepo: Repository<Venue>,
  usersByKey: EntityMap<User>,
): Promise<EntityMap<Venue>> {
  const venues = [
    {
      key: "weddingNorth",
      vendorKey: "saiVendor",
      name: "Wedding Venue North",
      description: "Spacious venue for weddings with many guests.",
      address: "57 Flemington Rd, North Melbourne, VIC 3051",
      latitude: null,
      longitude: null,
      capacity: 250,
      pricePerHour: 1200,
      imageUrl: "/images/ibrahim-boran-m8YjB0noWiY-unsplash.jpg",
      isFeatured: true,
      isActive: true,
    },
    {
      key: "concertSouth",
      vendorKey: "saiVendor",
      name: "Concert Venue South",
      description: "Large venue for concerts which takes up to 520 persons at once.",
      address: "315 Clarendon St, South Melbourne, VIC 3205",
      latitude: null,
      longitude: null,
      capacity: 520,
      pricePerHour: 1500,
      imageUrl: "/images/seth-reese-lA2qXhn4L2A-unsplash.jpg",
      isFeatured: true,
      isActive: true,
    },
    {
      key: "conferenceWest",
      vendorKey: "saiVendor",
      name: "Conference Venue West",
      description:
        "Medium sized conference room with enough space for your company's next meeting.",
      address: "432 Church St, Richmond, VIC 3121",
      latitude: null,
      longitude: null,
      capacity: 20,
      pricePerHour: 500,
      imageUrl: "/images/evangeline-shaw-nwLTVwb7DbU-unsplash.jpg",
      isFeatured: false,
      isActive: true,
    },
  ];

  const venuesByKey: EntityMap<Venue> = {};

  for (const venueData of venues) {
    const venue = venueRepo.create({
      vendor: usersByKey[venueData.vendorKey],
      name: venueData.name,
      description: venueData.description,
      address: venueData.address,
      latitude: venueData.latitude,
      longitude: venueData.longitude,
      capacity: venueData.capacity,
      pricePerHour: venueData.pricePerHour,
      imageUrl: venueData.imageUrl,
      isFeatured: venueData.isFeatured,
      isActive: venueData.isActive,
    });

    venuesByKey[venueData.key] = await venueRepo.save(venue);
  }

  return venuesByKey;
}

export async function seedVenueKeywords(
  venueKeywordRepo: Repository<VenueKeyword>,
  venuesByKey: EntityMap<Venue>,
): Promise<VenueKeyword[]> {
  const venueKeywords = [
    { venueKey: "weddingNorth", keyword: "wedding" },
    { venueKey: "weddingNorth", keyword: "formal" },
    { venueKey: "weddingNorth", keyword: "reception" },
    { venueKey: "concertSouth", keyword: "concert" },
    { venueKey: "concertSouth", keyword: "live music" },
    { venueKey: "concertSouth", keyword: "stage" },
    { venueKey: "conferenceWest", keyword: "conference" },
    { venueKey: "conferenceWest", keyword: "meeting" },
    { venueKey: "conferenceWest", keyword: "corporate" },
  ];

  const keywords = venueKeywords.map((keywordData) =>
    venueKeywordRepo.create({
      venue: venuesByKey[keywordData.venueKey],
      keyword: keywordData.keyword,
    }),
  );

  return venueKeywordRepo.save(keywords);
}

export async function seedBlockedTimeslots(
  blockedTimeslotRepo: Repository<BlockedTimeslot>,
  venuesByKey: EntityMap<Venue>,
): Promise<BlockedTimeslot[]> {
  const blockedTimeslots = [
    {
      venueKey: "weddingNorth",
      startAt: "2026-07-05T08:00:00.000Z",
      endAt: "2026-07-05T18:00:00.000Z",
      reason: "Private maintenance booking",
    },
    {
      venueKey: "concertSouth",
      startAt: "2026-06-20T09:00:00.000Z",
      endAt: "2026-06-20T23:00:00.000Z",
      reason: "Sound system maintenance",
    },
    {
      venueKey: "conferenceWest",
      startAt: "2026-07-09T09:00:00.000Z",
      endAt: "2026-07-09T17:00:00.000Z",
      reason: "Internal vendor event",
    },
  ];

  const blocks = blockedTimeslots.map((blockedTimeslotData) =>
    blockedTimeslotRepo.create({
      venue: venuesByKey[blockedTimeslotData.venueKey],
      startAt: toDate(blockedTimeslotData.startAt),
      endAt: toDate(blockedTimeslotData.endAt),
      reason: blockedTimeslotData.reason,
    }),
  );

  return blockedTimeslotRepo.save(blocks);
}

export async function seedBookings(
  bookingRepo: Repository<Booking>,
  usersByKey: EntityMap<User>,
  venuesByKey: EntityMap<Venue>,
): Promise<EntityMap<Booking>> {
  const bookings: {
    key: string;
    hirerKey: string;
    venueKey: string;
    vendorKey: string;
    eventName: string;
    numGuests: number;
    startAt: string;
    endAt: string;
    hirerNote: string;
    totalPrice: number;
    status: BookingStatus;
    statusChangedAt: string | null;
    cancelledAt: string | null;
  }[] = [
    {
      key: "aliceSpringWedding",
      hirerKey: "alice",
      venueKey: "weddingNorth",
      vendorKey: "saiVendor",
      eventName: "Spring Wedding",
      numGuests: 180,
      startAt: "2026-02-10T10:00:00.000Z",
      endAt: "2026-02-11T10:00:00.000Z",
      hirerNote: "Wedding reception with dinner and dancing.",
      totalPrice: 28800,
      status: "confirmed",
      statusChangedAt: "2026-01-20T09:00:00.000Z",
      cancelledAt: null,
    },
    {
      key: "bobIndieNight",
      hirerKey: "bob",
      venueKey: "concertSouth",
      vendorKey: "saiVendor",
      eventName: "Indie Music Night",
      numGuests: 320,
      startAt: "2026-03-15T18:00:00.000Z",
      endAt: "2026-03-15T23:00:00.000Z",
      hirerNote: "Live music night with three local acts.",
      totalPrice: 7500,
      status: "confirmed",
      statusChangedAt: "2026-02-22T10:30:00.000Z",
      cancelledAt: null,
    },
    {
      key: "carolStrategyMeeting",
      hirerKey: "carol",
      venueKey: "conferenceWest",
      vendorKey: "saiVendor",
      eventName: "Q2 Strategy Meeting",
      numGuests: 15,
      startAt: "2026-04-05T09:00:00.000Z",
      endAt: "2026-04-05T13:00:00.000Z",
      hirerNote: "Corporate strategy meeting with projector setup.",
      totalPrice: 2000,
      status: "confirmed",
      statusChangedAt: "2026-03-16T08:00:00.000Z",
      cancelledAt: null,
    },
    {
      key: "emmaGardenWedding",
      hirerKey: "emma",
      venueKey: "weddingNorth",
      vendorKey: "saiVendor",
      eventName: "Garden Wedding",
      numGuests: 200,
      startAt: "2026-03-01T11:00:00.000Z",
      endAt: "2026-03-02T11:00:00.000Z",
      hirerNote: "Large wedding with external catering.",
      totalPrice: 28800,
      status: "confirmed",
      statusChangedAt: "2026-02-01T09:00:00.000Z",
      cancelledAt: null,
    },
    {
      key: "aliceFutureWedding",
      hirerKey: "alice",
      venueKey: "weddingNorth",
      vendorKey: "saiVendor",
      eventName: "Winter Wedding Preview",
      numGuests: 160,
      startAt: "2026-07-10T10:00:00.000Z",
      endAt: "2026-07-10T18:00:00.000Z",
      hirerNote: "Future wedding booking application.",
      totalPrice: 9600,
      status: "pending",
      statusChangedAt: null,
      cancelledAt: null,
    },
    {
      key: "bobFutureConcert",
      hirerKey: "bob",
      venueKey: "concertSouth",
      vendorKey: "saiVendor",
      eventName: "Southside Music Showcase",
      numGuests: 400,
      startAt: "2026-07-14T18:00:00.000Z",
      endAt: "2026-07-14T23:00:00.000Z",
      hirerNote: "Confirmed future concert booking.",
      totalPrice: 7500,
      status: "confirmed",
      statusChangedAt: "2026-06-01T10:00:00.000Z",
      cancelledAt: null,
    },
    {
      key: "carolFutureConference",
      hirerKey: "carol",
      venueKey: "conferenceWest",
      vendorKey: "saiVendor",
      eventName: "Leadership Workshop",
      numGuests: 18,
      startAt: "2026-07-18T09:00:00.000Z",
      endAt: "2026-07-18T13:00:00.000Z",
      hirerNote: "Workshop for senior staff.",
      totalPrice: 2000,
      status: "pending",
      statusChangedAt: null,
      cancelledAt: null,
    },
    {
      key: "davidDeclinedWedding",
      hirerKey: "david",
      venueKey: "weddingNorth",
      vendorKey: "saiVendor",
      eventName: "Birthday Celebration",
      numGuests: 230,
      startAt: "2026-07-22T10:00:00.000Z",
      endAt: "2026-07-22T16:00:00.000Z",
      hirerNote: "Large birthday celebration request.",
      totalPrice: 7200,
      status: "declined",
      statusChangedAt: "2026-06-02T12:00:00.000Z",
      cancelledAt: null,
    },
    {
      key: "paulCancelledConcert",
      hirerKey: "paulHirer",
      venueKey: "concertSouth",
      vendorKey: "saiVendor",
      eventName: "Community Fundraiser",
      numGuests: 250,
      startAt: "2026-06-25T18:00:00.000Z",
      endAt: "2026-06-25T22:00:00.000Z",
      hirerNote: "Cancelled by hirer before confirmation.",
      totalPrice: 6000,
      status: "cancelled",
      statusChangedAt: "2026-06-03T10:00:00.000Z",
      cancelledAt: "2026-06-03T10:00:00.000Z",
    },
    {
      key: "frankLateCancelledWedding",
      hirerKey: "frankHirer",
      venueKey: "weddingNorth",
      vendorKey: "saiVendor",
      eventName: "Networking Dinner",
      numGuests: 120,
      startAt: "2026-06-12T18:00:00.000Z",
      endAt: "2026-06-12T22:00:00.000Z",
      hirerNote: "Cancelled late after confirmation.",
      totalPrice: 4800,
      status: "cancelled_late",
      statusChangedAt: "2026-06-04T11:00:00.000Z",
      cancelledAt: "2026-06-04T11:00:00.000Z",
    },
  ];

  const bookingsByKey: EntityMap<Booking> = {};

  for (const bookingData of bookings) {
    const booking = bookingRepo.create({
      hirer: usersByKey[bookingData.hirerKey],
      venue: venuesByKey[bookingData.venueKey],
      vendor: usersByKey[bookingData.vendorKey],
      eventName: bookingData.eventName,
      numGuests: bookingData.numGuests,
      startAt: toDate(bookingData.startAt),
      endAt: toDate(bookingData.endAt),
      hirerNote: bookingData.hirerNote,
      totalPrice: bookingData.totalPrice,
      status: bookingData.status,
      statusChangedAt: bookingData.statusChangedAt
        ? toDate(bookingData.statusChangedAt)
        : null,
      cancelledAt: bookingData.cancelledAt
        ? toDate(bookingData.cancelledAt)
        : null,
    });

    bookingsByKey[bookingData.key] = await bookingRepo.save(booking);
  }

  return bookingsByKey;
}

export async function seedFavouriteVenues(
  favouriteVenueRepo: Repository<FavouriteVenue>,
  usersByKey: EntityMap<User>,
  venuesByKey: EntityMap<Venue>,
): Promise<FavouriteVenue[]> {
  const favouriteVenues = [
    { hirerKey: "saiHirer", venueKey: "weddingNorth", rankOrder: 1 },
    { hirerKey: "saiHirer", venueKey: "conferenceWest", rankOrder: 2 },
    { hirerKey: "paulHirer", venueKey: "concertSouth", rankOrder: 1 },
    { hirerKey: "paulHirer", venueKey: "weddingNorth", rankOrder: 2 },
    { hirerKey: "frankHirer", venueKey: "conferenceWest", rankOrder: 1 },
    { hirerKey: "alice", venueKey: "weddingNorth", rankOrder: 1 },
  ];

  const favourites = favouriteVenues.map((favouriteVenueData) =>
    favouriteVenueRepo.create({
      hirer: usersByKey[favouriteVenueData.hirerKey],
      venue: venuesByKey[favouriteVenueData.venueKey],
      rankOrder: favouriteVenueData.rankOrder,
    }),
  );

  return favouriteVenueRepo.save(favourites);
}

export async function seedComplianceDocuments(
  complianceDocumentRepo: Repository<ComplianceDocument>,
  usersByKey: EntityMap<User>,
): Promise<ComplianceDocument[]> {
  const complianceDocuments = [
    {
      hirerKey: "alice",
      documentType: "drivers_license",
      fileName: "alice-drivers-license.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 180000,
      fileDataText: "Seed driver license for Alice",
      uploadedAt: "2026-04-01T09:00:00.000Z",
    },
    {
      hirerKey: "alice",
      documentType: "insurance_certificate",
      fileName: "alice-public-liability-insurance.pdf",
      mimeType: "application/pdf",
      sizeBytes: 320000,
      fileDataText: "Seed insurance certificate for Alice",
      uploadedAt: "2026-04-01T09:10:00.000Z",
    },
    {
      hirerKey: "alice",
      documentType: "business_registration",
      fileName: "alice-business-registration.pdf",
      mimeType: "application/pdf",
      sizeBytes: 210000,
      fileDataText: "Seed business registration for Alice",
      uploadedAt: "2026-04-03T09:00:00.000Z",
    },
    {
      hirerKey: "bob",
      documentType: "insurance_certificate",
      fileName: "bob-public-liability-insurance.pdf",
      mimeType: "application/pdf",
      sizeBytes: 300000,
      fileDataText: "Seed insurance certificate for Bob",
      uploadedAt: "2026-04-10T11:00:00.000Z",
    },
    {
      hirerKey: "carol",
      documentType: "drivers_license",
      fileName: "carol-drivers-license.png",
      mimeType: "image/png",
      sizeBytes: 160000,
      fileDataText: "Seed driver license for Carol",
      uploadedAt: "2026-04-12T10:00:00.000Z",
    },
    {
      hirerKey: "carol",
      documentType: "insurance_certificate",
      fileName: "carol-insurance-certificate.pdf",
      mimeType: "application/pdf",
      sizeBytes: 280000,
      fileDataText: "Seed insurance certificate for Carol",
      uploadedAt: "2026-04-13T10:00:00.000Z",
    },
    {
      hirerKey: "paulHirer",
      documentType: "drivers_license",
      fileName: "paul-drivers-license.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 150000,
      fileDataText: "Seed driver license for Paul",
      uploadedAt: "2026-05-01T09:00:00.000Z",
    },
  ];

  const documents = complianceDocuments.map((documentData) =>
    complianceDocumentRepo.create({
      hirer: usersByKey[documentData.hirerKey],
      documentType: documentData.documentType,
      fileName: documentData.fileName,
      mimeType: documentData.mimeType,
      sizeBytes: documentData.sizeBytes,
      fileData: Buffer.from(documentData.fileDataText),
      uploadedAt: toDate(documentData.uploadedAt),
    }),
  );

  return complianceDocumentRepo.save(documents);
}

export async function seedVendorComments(
  vendorCommentRepo: Repository<VendorComment>,
  bookingsByKey: EntityMap<Booking>,
): Promise<VendorComment[]> {
  const vendorComments = [
    {
      bookingKey: "aliceSpringWedding",
      text: "Very professional and easy to work with. Communication was clear throughout the booking process, and the venue was left in excellent condition after the event.",
    },
    {
      bookingKey: "bobIndieNight",
      text: "Well organised concert booking. Setup requirements were communicated early.",
    },
    {
      bookingKey: "carolStrategyMeeting",
      text: "Small professional group. The conference room was returned clean and on time.",
    },
    {
      bookingKey: "davidDeclinedWedding",
      text: "Request was declined because the proposed guest count and setup were not suitable for the available date.",
    },
  ];

  const comments = vendorComments.map((vendorCommentData) =>
    vendorCommentRepo.create({
      booking: bookingsByKey[vendorCommentData.bookingKey],
      text: vendorCommentData.text,
    }),
  );

  return vendorCommentRepo.save(comments);
}

export async function seedHirerRatings(
  hirerRatingRepo: Repository<HirerRating>,
  bookingsByKey: EntityMap<Booking>,
): Promise<HirerRating[]> {
  const hirerRatings = [
    {
      bookingKey: "aliceSpringWedding",
      rating: 5,
      comment:
        "Excellent hirer. Clear communication and respectful use of the venue.",
    },
    {
      bookingKey: "bobIndieNight",
      rating: 4,
      comment: "Good event organiser. Minor setup changes were handled well.",
    },
    {
      bookingKey: "carolStrategyMeeting",
      rating: 4,
      comment: "Professional and punctual corporate booking.",
    },
    {
      bookingKey: "emmaGardenWedding",
      rating: 5,
      comment: "Very smooth booking and excellent post-event cleanup.",
    },
  ];

  const ratings = hirerRatings.map((hirerRatingData) =>
    hirerRatingRepo.create({
      booking: bookingsByKey[hirerRatingData.bookingKey],
      rating: hirerRatingData.rating,
      comment: hirerRatingData.comment,
    }),
  );

  return hirerRatingRepo.save(ratings);
}

export async function seedVenueReviews(
  venueReviewRepo: Repository<VenueReview>,
  bookingsByKey: EntityMap<Booking>,
): Promise<VenueReview[]> {
  const venueReviews = [
    {
      bookingKey: "aliceSpringWedding",
      rating: 5,
      comment: "Beautiful wedding space with plenty of room for guests.",
    },
    {
      bookingKey: "bobIndieNight",
      rating: 4,
      comment: "Great concert venue with strong stage facilities.",
    },
    {
      bookingKey: "carolStrategyMeeting",
      rating: 4,
      comment: "Good meeting room for a focused workshop.",
    },
    {
      bookingKey: "emmaGardenWedding",
      rating: 5,
      comment: "Excellent wedding venue and very helpful vendor.",
    },
  ];

  const reviews = venueReviews.map((venueReviewData) =>
    venueReviewRepo.create({
      booking: bookingsByKey[venueReviewData.bookingKey],
      rating: venueReviewData.rating,
      comment: venueReviewData.comment,
    }),
  );

  return venueReviewRepo.save(reviews);
}
