import { Venue } from "@/lib/common-datatypes";
import { storageKeys, readStorage, writeStorage } from "@/lib/storage";

// Sample venues
export const sampleVenues: Venue[] = [
  {
    id: 1,
    name: "Wedding Venue North",
    address: "57 Flemington Rd, North Melbourne, VIC 3051",
    coords: null,
    capacity: 250,
    price: 1200,
    /**Photo of <a href="https://unsplash.com/de/@ibrahimboran?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText">Ibrahim Boran</a> on <a href="https://unsplash.com/de/fotos/formelle-tischdekoration-m8YjB0noWiY?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText">Unsplash</a>*/
    img: "/images/ibrahim-boran-m8YjB0noWiY-unsplash.jpg",
    desc: "Spacious venue for weddings with many guests.",
    vendorId: 0,
    blockedDates: [],
  },
  {
    id: 2,
    name: "Concert Venue South",
    address: "315 Clarendon St, South Melbourne, VIC 3205",
    coords: null,
    capacity: 520,
    price: 1500,
    /**Photo of <a href="https://unsplash.com/de/@seththr?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText">Seth Reese</a> on <a href="https://unsplash.com/de/fotos/band-mit-instrumenten-auf-der-buhne-lA2qXhn4L2A?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText">Unsplash</a>*/
    img: "/images/seth-reese-lA2qXhn4L2A-unsplash.jpg",
    desc: "Large venue for concerts which takes up to 520 persons at once.",
    vendorId: 0,
    blockedDates: [],
  },
  {
    id: 3,
    name: "Conference Venue West",
    address: "432 Church St, Richmond, VIC 3121",
    coords: null,
    capacity: 20,
    price: 500,
    /**Photo of <a href="https://unsplash.com/de/@evangelineshaw?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText">Evangeline Shaw</a> on <a href="https://unsplash.com/de/fotos/personen-in-der-konferenz-nwLTVwb7DbU?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText">Unsplash</a>*/
    img: "/images/evangeline-shaw-nwLTVwb7DbU-unsplash.jpg",
    desc: "Medium sized conference room with enough space for your company's next meeting.",
    vendorId: 0,
    blockedDates: [],
  },
];

// Generates initial sample venues
export function ensureInitialVenues() {
  const existingVenues = readStorage<Venue[]>(storageKeys.venues, []);
  if (existingVenues.length === 0) {
    writeStorage<Venue[]>(storageKeys.venues, sampleVenues);
  }
}
