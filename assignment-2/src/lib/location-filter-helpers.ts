import { setKey, setLanguage, setRegion, fromAddress } from "react-geocode";
import { Coordinates } from "./common-datatypes";

// Set google API key for geocoding
setKey("AIzaSyADgm-R848HzSUB9ZDedCfiaqTv-tL6qwM");

// Set language
setLanguage("en");

// Set region
setRegion("aus");

// Returns distance between two coordinate sets (lat and long) in kilometres
export function getDistanceInKm(
  lat1: number,
  long1: number,
  lat2: number,
  long2: number,
): number {
  // Converts given lat and long vals from degrees to radians for calculation
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

  // Constant for earth radius
  const earthRadiusKm = 6371;

  // Distance in latitude
  const dLat = toRadians(lat2 - lat1);
  // Distance in longitude
  const dLong = toRadians(long2 - long1);

  // Calculate distance based on Haversine formula
  // Link: https://stackoverflow.com/questions/4913349/haversine-formula-in-python-bearing-and-distance-between-two-gps-points
  // Formula based on post from stackoverflow
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLong / 2) *
      Math.sin(dLong / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadiusKm * c;
}

/* Returns geocode (coordinates) of given full address string
 * or null if address is invalid
 */
export async function geocodeAddress(
  address: string,
): Promise<Coordinates | null> {
  try {
    // Call geocode api
    const { results } = await fromAddress(address);
    // Extract coordinates
    const { lat, lng } = results[0].geometry.location;

    // Use Coordinates interface
    const coords: Coordinates = {
      latitude: lat,
      longitude: lng,
    };

    // Return geocode (coordinates) of given address
    return coords;
  } catch (error) {
    console.error(error);
    return null;
  }
}
