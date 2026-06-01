import { Venue } from "../entities/Venue";

export function toSafeVenue(venue: Venue) {
  return {
    id: venue.id,
    vendorId: venue.vendor?.id,
    name: venue.name,
    description: venue.description,
    address: venue.address,
    latitude: venue.latitude === null ? null : Number(venue.latitude),
    longitude: venue.longitude === null ? null : Number(venue.longitude),
    capacity: venue.capacity,
    pricePerHour: Number(venue.pricePerHour),
    imageUrl: venue.imageUrl,
    isFeatured: venue.isFeatured,
    isActive: venue.isActive,
    createdAt: venue.createdAt,
    updatedAt: venue.updatedAt,
    keywords: venue.keywords?.map((keyword) => keyword.keyword) ?? [],
  };
}

export function canManageVenue(
  venue: Venue,
  user: { id: number; role: string },
) {
  return user.role === "admin" || venue.vendor.id === user.id;
}
