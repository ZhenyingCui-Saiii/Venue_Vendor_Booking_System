import { useState } from "react";
import {
  BookingFormErrors,
  calculatePrice,
  formatDateTimeLocal,
  validateBookingForm,
} from "../lib/booking-helpers";
import { Booking } from "@/lib/common-datatypes";

// Currently unused
interface EditBookingProps {
  booking: Booking;
  onBack: () => void;
  onSubmit?: () => void;
}

export default function EditBooking({
  booking,
  onBack,
  onSubmit,
}: EditBookingProps) {
  const [calculatedPrice, setCalculatedPrice] = useState<number>(0);

  const [eventName, setEventname] = useState<string>("My event");
  const [numExpectedGuests, setNumExpectedGuests] = useState<number>(20);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(() => {
    const nextDay = new Date();
    nextDay.setDate(nextDay.getDate() + 1);
    return nextDay;
  });
  const [termsAgreement, setTermsAgreement] = useState<boolean>(false);

  const [errors, setErrors] = useState<BookingFormErrors>({});

  const handleSubmit = () => {
    const validationErrors = validateBookingForm(
      booking.venueId,
      booking.eventName,
      numExpectedGuests,
      startDate,
      endDate,
      termsAgreement,
    );

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    onSubmit(booking.venueId, eventName, numExpectedGuests, startDate, endDate);

    if (onSubmit) {
      onSubmit();
    }
  };

  return (
    <div className="w-full items-center min-h-screen flex flex-col p-4">
      <div className="w-full max-w-5xl flex flex-col gap-6 text-center sm:items-start sm:text-left">
        <button className="back-btn" onClick={onBack}>
          <span className="material-icons">arrow_back</span>
          Go back
        </button>

        <div className="tile big-tile">
          <div className="item-header">
            <h2>Book {booking.venue.name}</h2>

            <div className="icon-text">
              <span className="material-icons">location_on</span>
              <p>{booking.venue.address}</p>
            </div>

            {booking.venue.img ? (
              <img src={booking.venue.img} alt="venue-img" />
            ) : (
              <p className="placeholder-txt">No image available</p>
            )}
          </div>

          <form className="item-info">
            <label>Event name</label>
            <input
              type="text"
              placeholder={booking.eventName}
              onChange={(e) => setEventname(e.target.value)}
            />

            <label>Number of expected guests</label>
            <input
              type="number"
              placeholder={booking.numGuests.toString()}
              onChange={(e) =>
                setNumExpectedGuests(Number.parseInt(e.target.value))
              }
            />
            <div className="date-input">
              <label>Pick start date</label>
              <input
                type="datetime-local"
                value={formatDateTimeLocal(startDate)}
                onChange={(e) => {
                  setStartDate(new Date(e.target.value));
                  setCalculatedPrice(
                    calculatePrice(booking.venue, startDate, endDate),
                  );
                }}
              />
            </div>
            <div className="date-input">
              <label>Pick end date</label>
              <input
                type="datetime-local"
                value={formatDateTimeLocal(endDate)}
                onChange={(e) => {
                  setEndDate(new Date(e.target.value));
                  setCalculatedPrice(
                    calculatePrice(booking.venue, startDate, endDate),
                  );
                }}
              />
            </div>
          </form>

          <p className="price">Price: {calculatedPrice.toString()} AUD</p>

          <div className="form-confirmation">
            <div className="icon-text">
              <input
                type="checkbox"
                onChange={() => setTermsAgreement(!termsAgreement)}
              />
              <label>
                By ticking this box I agree with the terms & conditions.
              </label>
            </div>
            <button className="big-btn" onClick={handleSubmit}>
              Submit change request
            </button>
          </div>
          <button
            className="big-btn warning-btn"
            onClick={() => {
              /** TODO */
            }}
          >
            Cancel booking
          </button>
        </div>
      </div>
    </div>
  );
}
