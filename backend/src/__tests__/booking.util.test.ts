import { calculatePrice } from "../utils/booking.util";

describe("booking utils", () => {
  // Price depends on hours booked at the venue
  it("calculates total price for a 2-hour booking", () => {
    const start = new Date("2026-01-01T10:00:00");
    const end = new Date("2026-01-01T12:00:00");
    expect(calculatePrice(100, start, end)).toBe(200);
  });
});
