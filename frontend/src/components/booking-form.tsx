import { useState } from "react";
import {
  BookingFormErrors,
  calculatePrice,
  formatDateTimeLocal,
  validateBookingForm,
} from "../lib/booking-helpers";
import { Venue } from "@/lib/common-datatypes";

// Properties for booking form component
interface BookingProps {
  venue: Venue;
  onBack: () => void;
  onSubmit: (
    venueId: number,
    eventName: string,
    numGuests: number,
    startDate: string,
    endDate: string,
    hirerNote: string,
    price: number,
  ) => void;
}

// Booking form component
export default function Booking({ venue, onBack, onSubmit }: BookingProps) {
  // States for user-input in form
  const [eventName, setEventname] = useState<string>("");
  const [numExpectedGuests, setNumExpectedGuests] = useState<number>(0);
  const [termsAgreement, setTermsAgreement] = useState<boolean>(false);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(() => {
    const nextDay = new Date();
    nextDay.setDate(nextDay.getDate() + 1);
    return nextDay;
  });
  const [hirerNote, setHirerNote] = useState<string>("");

  // Error states for invalid/not given input
  const [errors, setErrors] = useState<BookingFormErrors>({});

  // Price calculated based on given dates
  const [calculatedPrice, setCalculatedPrice] = useState<number>(0);

  // Handles submission of booking application
  const handleSubmit = () => {
    // Errors based on user input
    const validationErrors = validateBookingForm(
      venue,
      eventName,
      numExpectedGuests,
      startDate,
      endDate,
      termsAgreement,
    );

    setErrors(validationErrors);

    // Don't allow submission if there are any errors
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    // Submit booking application with given user input
    onSubmit(
      venue.id,
      eventName,
      numExpectedGuests,
      startDate.toISOString(),
      endDate.toISOString(),
      hirerNote,
      calculatedPrice,
    );

    // Close booking form
    onBack();
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/** Go back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors w-fit px-3 py-1.5 rounded-lg hover:bg-gray-100"
      >
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        Go back
      </button>

      {/** Booking form */}
      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        {/** Venue display */}
        {venue.imageUrl ? (
          <img
            src={venue.imageUrl}
            alt={venue.name}
            className="w-full object-cover"
            style={{ height: "220px" }}
          />
        ) : (
          <div
            className="w-full bg-gray-100 flex items-center justify-center text-gray-400 text-sm"
            style={{ height: "220px" }}
          >
            No image available
          </div>
        )}

        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            Book {venue.name}
          </h2>
          <div className="flex items-start gap-1.5 text-sm text-gray-400 mb-6">
            <svg
              className="w-4 h-4 flex-shrink-0 mt-0.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span>{venue.address}</span>
          </div>

          {/** Form for user input */}
          <div className="flex flex-col gap-5">
            {/** Event name */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Event name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                placeholder="My event"
                onChange={(e) => setEventname(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-500"
              />
              {errors.eventName && (
                <p className="text-xs text-red-500 mt-1">{errors.eventName}</p>
              )}
            </div>

            {/** Number of expected guests */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Number of expected guests{" "}
                <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                placeholder="20"
                min={0}
                onChange={(e) =>
                  setNumExpectedGuests(
                    Math.max(0, parseInt(e.target.value) || 0),
                  )
                }
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-500"
              />
              {errors.numExpectedGuests && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.numExpectedGuests}
                </p>
              )}
            </div>

            {/** Time range of booking */}
            <div className="grid grid-cols-2 gap-4">
              {/** Start date */}
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Start date <span className="text-red-400">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={formatDateTimeLocal(startDate)}
                  onChange={(e) => {
                    const newStart = new Date(e.target.value);
                    setStartDate(newStart);
                    setCalculatedPrice(
                      calculatePrice(venue, newStart, endDate),
                    );
                  }}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-blue-500"
                />
                {errors.startDate && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.startDate}
                  </p>
                )}
              </div>

              {/** End date */}
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  End date <span className="text-red-400">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={formatDateTimeLocal(endDate)}
                  onChange={(e) => {
                    const newEnd = new Date(e.target.value);
                    setEndDate(newEnd);
                    setCalculatedPrice(
                      calculatePrice(venue, startDate, newEnd),
                    );
                  }}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-blue-500"
                />
                {errors.endDate && (
                  <p className="text-xs text-red-500 mt-1">{errors.endDate}</p>
                )}
              </div>
            </div>

            {/** Hirer note */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Notes for vendor <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                placeholder="Add any important additional information for the vendor here."
                onChange={(e) => setHirerNote(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/** Price display */}
            <div className="bg-gray-50 rounded-lg px-4 py-3 flex items-center justify-between">
              <span className="text-sm text-gray-500">Price</span>
              <span className="text-base font-bold text-blue-600">
                {Number.isNaN(calculatedPrice) || calculatedPrice <= 0
                  ? "—"
                  : `$${calculatedPrice} AUD`}
              </span>
            </div>

            <div>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsAgreement}
                  onChange={(e) => setTermsAgreement(e.target.checked)}
                  className="h-4 w-4 accent-blue-600 flex-shrink-0"
                />
                <span className="text-sm text-gray-600">
                  By ticking this box I agree with the terms &amp; conditions.{" "}
                  <span className="text-red-400">*</span>
                </span>
              </label>
              {errors.termsAgreement && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.termsAgreement}
                </p>
              )}
            </div>

            {/** Submission button */}
            <div className="flex items-center justify-between pt-1">
              <p className="text-xs text-gray-400">
                <span className="text-red-400">*</span>
                marks required fields
              </p>
              <button
                type="button"
                onClick={handleSubmit}
                className="bg-blue-600 text-white text-sm font-semibold px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                Submit booking application
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
