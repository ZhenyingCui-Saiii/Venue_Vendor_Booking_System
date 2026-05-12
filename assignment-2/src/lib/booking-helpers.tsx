import { BookingStatus, Venue } from "./common-datatypes";

// Error type to store error strings for booking submisson form
export type BookingFormErrors = {
  eventName?: string;
  numExpectedGuests?: string;
  startDate?: string;
  endDate?: string;
  termsAgreement?: string;
  availability?: string;
};

// Calculates price of booking based on given startDate and endDate
// Returns price or 0 if no valid dates have been given
export function calculatePrice(
  venue: Venue,
  startDate: Date,
  endDate: Date,
): number {
  if (!startDate || !endDate) {
    console.error("No valid dates given");
    return 0;
  }

  const diffMs = endDate.getTime() - startDate.getTime();

  if (diffMs <= 0) {
    console.error("Start and end date must not be exactly the same");
    return 0;
  }

  const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));

  return diffHours * venue.price;
}

// Formats date to well-formed local date time string
// if valid date is given
export function formatDateTimeLocal(date: Date | null): string {
  if (!date) {
    return "";
  }

  const pad = (value: number) => value.toString().padStart(2, "0");

  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

// Validates bookig form input
// Returns true if all necessary data is given and valid
export function validateBookingForm(
  venue: Venue,
  eventName: string,
  numExpectedGuests: number,
  startDate: Date | null,
  endDate: Date | null,
  termsAgreement: boolean,
): BookingFormErrors {
  // Initialize error messages
  const errors: BookingFormErrors = {};

  // Check event name input
  if (!eventName.trim()) {
    errors.eventName = "Event name is required.";
  }

  // Check number of guests input and capacity of venue
  if (!Number.isInteger(numExpectedGuests) || numExpectedGuests <= 0) {
    errors.numExpectedGuests = "Guest count must be greater than 0.";
  } else if (numExpectedGuests > venue.capacity) {
    errors.numExpectedGuests = "Guest count exceeds venue's capacity.";
  }

  // Check start date
  if (!startDate || Number.isNaN(startDate.getTime())) {
    errors.startDate = "Please select a valid start date and time.";
  }

  // Check end date
  if (!endDate || Number.isNaN(endDate.getTime())) {
    errors.endDate = "Please select a valid end date and time.";
  }

  // Check if start data is smaller than end date
  if (startDate && endDate && endDate.getTime() <= startDate.getTime()) {
    errors.endDate = "End date and time must be after the start date and time.";
  }

  // Check if user agrees with terms & conditions
  if (!termsAgreement) {
    errors.termsAgreement = "You must agree to the terms and conditions.";
  }

  // Return error strings
  return errors;
}

// Returns status header for booking in bookings list
// based on given booking status
export function getBookingStatusHeader(status: BookingStatus) {
  switch (status) {
    case BookingStatus.PENDING:
      return (
        <h2>
          <p className="icon-text booking-header pending-text">
            <span className="material-icons">pending</span>
            Pending
          </p>
        </h2>
      );
    case BookingStatus.CONFIRMED:
      return (
        <h2>
          <p className="icon-text booking-header confirmed-text">
            <span className="material-icons">check_circle</span>
            Confirmed
          </p>
        </h2>
      );
    case BookingStatus.DECLINED:
      return (
        <h2>
          <p className="icon-text booking-header declined-text">
            <span className="material-icons">block</span>
            Declined
          </p>
        </h2>
      );
    case BookingStatus.CANCELLED:
      return (
        <h2>
          <p className="icon-text booking-header cancelled-text">
            <span className="material-icons">cancel</span>
            Cancelled
          </p>
        </h2>
      );
    case BookingStatus.CANCELLED_LATE:
      return (
        <h2>
          <p className="icon-text booking-header cancelled-text">
            <span className="material-icons">cancel</span>
            Cancelled
          </p>
        </h2>
      );
    default:
      return (
        <h2>
          <p className="icon-text booking-header">
            <span className="material-icons">question_mark</span>
            Unknown
          </p>
        </h2>
      );
  }
}
