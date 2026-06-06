import { Booking } from "../entities/Booking";
import { Venue } from "../entities/Venue";

export function venuesWithBookingsCountAndHirers(
  venues: Venue[],
  bookings: Booking[],
): {
  venueId: number;
  venueName: string;
  hirers: {
    hirerId: number;
    name: string;
    applicationCount: number;
    confirmedCount: number;
    declinedCount: number;
    cancelledCount: number;
  }[];
}[] {
  return venues.map((venue) => {
    // Generate map for hirer tallies for this venue
    const hirerTallies = new Map<
      number,
      {
        hirerId: number;
        name: string;
        applicationCount: number;
        confirmedCount: number;
        declinedCount: number;
        cancelledCount: number;
      }
    >();

    // Filter bookings for this venue
    const venueBookings = bookings.filter(
      (booking) => booking.venue.id === venue.id,
    );

    // For every booking of this venue
    for (const booking of venueBookings) {
      const hirer = booking.hirer;

      // Add or get tally for hirer
      const tally = hirerTallies.get(hirer.id) ?? {
        hirerId: hirer.id,
        name: hirer.firstName + " " + hirer.lastName,
        applicationCount: 0,
        confirmedCount: 0,
        declinedCount: 0,
        cancelledCount: 0,
      };

      // Increment application count
      tally.applicationCount += 1;

      // Update status-specific count
      if (booking.status === "confirmed") {
        tally.confirmedCount += 1;
      } else if (booking.status === "declined") {
        tally.declinedCount += 1;
      } else if (
        booking.status === "cancelled" ||
        booking.status === "cancelled_late"
      ) {
        tally.cancelledCount += 1;
      }

      // Update hirer tally
      hirerTallies.set(hirer.id, tally);
    }

    /* Return venue id and name with hirers including
     * hirer tallies sorted by application count and then
     * by name
     */
    return {
      venueId: venue.id,
      venueName: venue.name,
      hirers: [...hirerTallies.values()].sort(
        (a, b) =>
          b.applicationCount - a.applicationCount ||
          a.name.localeCompare(b.name),
      ),
    };
  });
}

export function hirerBookingsAcrossAllVenues(bookings: Booking[]): {
  hirerId: number;
  name: string;
  applicationCount: number;
  confirmedCount: number;
  declinedCount: number;
  cancelledCount: number;
}[] {
  // Create hirerTallies map
  const hirerTallies = new Map<
    number,
    {
      hirerId: number;
      name: string;
      applicationCount: number;
      confirmedCount: number;
      declinedCount: number;
      cancelledCount: number;
    }
  >();

  // Go through all bookings of vendor
  for (const booking of bookings) {
    // Take hirer of each booking
    const hirer = booking.hirer;

    // If no tally exists for hirer yet, create one
    const existingTally = hirerTallies.get(hirer.id) ?? {
      hirerId: hirer.id,
      name: hirer.firstName + " " + hirer.lastName,
      applicationCount: 0,
      confirmedCount: 0,
      declinedCount: 0,
      cancelledCount: 0,
    };

    // Increment the application count for this hirer
    existingTally.applicationCount += 1;

    // Increment status count for this hirer based on this booking
    if (booking.status === "confirmed") {
      existingTally.confirmedCount += 1;
    } else if (booking.status === "declined") {
      existingTally.declinedCount += 1;
    } else if (
      booking.status === "cancelled" ||
      booking.status === "cancelled_late"
    ) {
      existingTally.cancelledCount += 1;
    }

    // Update hirer tally
    hirerTallies.set(hirer.id, existingTally);
  }

  // Sort by application count, then by name
  const hirers = [...hirerTallies.values()].sort(
    (a, b) =>
      b.applicationCount - a.applicationCount || a.name.localeCompare(b.name),
  );

  return hirers;
}

export function hirerActivity(bookings: Booking[]): {
  mostActive: {
    hirerId: number;
    name: string;
    applicationCount: number;
    confirmedCount: number;
    declinedCount: number;
    cancelledCount: number;
  }[];
  leastActive: {
    hirerId: number;
    name: string;
    applicationCount: number;
    confirmedCount: number;
    declinedCount: number;
    cancelledCount: number;
  }[];
  hirers: {
    hirerId: number;
    name: string;
    applicationCount: number;
    confirmedCount: number;
    declinedCount: number;
    cancelledCount: number;
  }[];
} {
  // Create hirerTallies map
  const hirerTallies = new Map<
    number,
    {
      hirerId: number;
      name: string;
      applicationCount: number;
      confirmedCount: number;
      declinedCount: number;
      cancelledCount: number;
    }
  >();

  // Go through all bookings of vendor
  for (const booking of bookings) {
    // Take hirer of each booking
    const hirer = booking.hirer;

    // If no tally exists for hirer yet, create one
    const existingTally = hirerTallies.get(hirer.id) ?? {
      hirerId: hirer.id,
      name: hirer.firstName + " " + hirer.lastName,
      applicationCount: 0,
      confirmedCount: 0,
      declinedCount: 0,
      cancelledCount: 0,
    };

    // Increment the application count for this hirer
    existingTally.applicationCount += 1;

    // Increment status count for this hirer based on this booking
    if (booking.status === "confirmed") {
      existingTally.confirmedCount += 1;
    } else if (booking.status === "declined") {
      existingTally.declinedCount += 1;
    } else if (
      booking.status === "cancelled" ||
      booking.status === "cancelled_late"
    ) {
      existingTally.cancelledCount += 1;
    }

    // Update hirer tally
    hirerTallies.set(hirer.id, existingTally);
  }

  // Sort by application count, then by name
  const hirers = [...hirerTallies.values()].sort(
    (a, b) =>
      b.applicationCount - a.applicationCount || a.name.localeCompare(b.name),
  );

  // Return empty arrays if no applications have been done for vendor's venues yet
  if (hirers.length === 0) {
    return {
      mostActive: [],
      leastActive: [],
      hirers: [],
    };
  }

  // Retrieve most active hirer application count
  const mostActiveCount = hirers[0].applicationCount;
  // Retrieve least active hirer application count
  const leastActiveCount = hirers[hirers.length - 1].applicationCount;

  /* Return all hirers that have the most application count
   * and all hirers that have the least application count
   * and all hirers that have made bookings for vendor's venues
   * in general
   */
  return {
    mostActive: hirers.filter(
      (hirer) => hirer.applicationCount === mostActiveCount,
    ),
    leastActive: hirers.filter(
      (hirer) => hirer.applicationCount === leastActiveCount,
    ),
    hirers,
  };
}

/* Gets utilizations of each venue for given range.
 * Periods for week and month are days. Periods for
 * all are months. Returns venueId, venueName, and utilization
 * given in periods for each venue.
 */
export function utilization(
  range: "week" | "month" | "all",
  venues: Venue[],
  bookings: Booking[],
): {
  venueId: number;
  venueName: string;
  utilization: {
    period: string;
    confirmedBookingCount: number;
    bookedHours: number;
  }[];
}[] {
  if (range !== "week" && range !== "month" && range !== "all") {
    return [];
  }

  // Sort copy of bookings by start date ascending
  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "confirmed",
  );
  const sortedConfirmedBookings = confirmedBookings.sort(
    (a, b) => a.startAt.getTime() - b.startAt.getTime(),
  );

  const periods = generatePeriods(range, sortedConfirmedBookings);

  // Map venues to their utilizations and general info
  const allVenuesUtilizations = venues.map((venue) => {
    // Get empty utilization object by mapping periods
    const utilization = periods.map((period) => ({
      period,
      confirmedBookingCount: 0,
      bookedHours: 0,
    }));

    // Create map for utilizations by period
    const utilizationByPeriod = new Map(
      utilization.map((entry) => [entry.period, entry]),
    );

    // Get confirmed bookings for this venue
    const venueConfirmedBookings = sortedConfirmedBookings.filter(
      (booking) => booking.venue.id === venue.id,
    );

    // Loop through confirmed bookings for this venue to get utilization
    venueConfirmedBookings.forEach((booking) => {
      // Compute booking period key
      const periodKey = getBookingPeriodKey(range, booking);

      // Check if entry is in ultization per period map
      const entry = utilizationByPeriod.get(periodKey);

      // If entry is not given, booking is not within period => skip booking
      if (!entry) {
        return;
      }

      // Increase confirmed booking count for this booking
      entry.confirmedBookingCount += 1;

      // Calculate booked hours for this booking
      const bookedHours =
        (booking.endAt.getTime() - booking.startAt.getTime()) /
        (1000 * 60 * 60);

      // Add booked hours to utilization entry
      entry.bookedHours += bookedHours;
    });

    return {
      venueId: venue.id,
      venueName: venue.name,
      utilization: utilization,
    };
  });

  return allVenuesUtilizations;
}

// Returns date key YYYY-MM-DD of a given date
function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Return start of day of a given date
function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// Generates daily periods from today given a number of days
function generateDailyPeriods(days: number): string[] {
  const today = startOfDay(new Date());

  const periods: string[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = addDays(today, -i);
    periods.push(toDateKey(date));
  }

  return periods;
}

// Adds a given number of days to a given date
function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

// Returns month key YYYY-MM of a given date
function toMonthKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

// Returns the start of the month of a given date
function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

// Adds a given number of months to a given date
function addMonths(date: Date, months: number): Date {
  const copy = new Date(date);
  copy.setMonth(copy.getMonth() + months);
  return copy;
}

// Generates monthly periods between a start and an end date
function generateMonthlyPeriodsBetween(
  startDate: Date,
  endDate: Date,
): string[] {
  const periods: string[] = [];

  let current = startOfMonth(startDate);
  const end = startOfMonth(endDate);

  while (current <= end) {
    periods.push(toMonthKey(current));
    current = addMonths(current, 1);
  }

  return periods;
}

// Gets earliest booking date of all vendor's bookings
function getEarliestBookingDate(bookings: Booking[]): Date | null {
  if (bookings.length === 0) {
    return null;
  }

  return bookings.reduce((earliest, booking) => {
    return booking.startAt < earliest ? booking.startAt : earliest;
  }, bookings[0].startAt);
}

// Generates monthly periods in case of "all" query
function generateAllPeriods(bookings: Booking[]): string[] {
  const earliestBookingDate = getEarliestBookingDate(bookings);

  if (!earliestBookingDate) {
    return [];
  }

  return generateMonthlyPeriodsBetween(earliestBookingDate, new Date());
}

// Generates venue periods based on range given in query
function generatePeriods(
  range: "week" | "month" | "all",
  bookings: Booking[],
): string[] {
  if (range === "week") {
    return generateDailyPeriods(7);
  } else if (range === "month") {
    return generateDailyPeriods(30);
  } else {
    return generateAllPeriods(bookings);
  }
}

// Transforms booking start date to date key given range and booking
function getBookingPeriodKey(
  range: "week" | "month" | "all",
  booking: Booking,
): string {
  if (range === "all") {
    return toMonthKey(booking.startAt);
  } else {
    return toDateKey(booking.startAt);
  }
}
