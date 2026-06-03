import "reflect-metadata";
import express from "express";
import cors from "cors";
export const app = express();
import authRoutes from "./routes/auth.routes";
import bookingRoutes from "./routes/booking.routes";
import complianceRoutes from "./routes/compliance.routes";
import favouriteRoutes from "./routes/favourite.routes";
import userRoutes from "./routes/user.routes";
import vendorRoutes from "./routes/vendor.routes";
import venueRoutes from "./routes/venue.routes";
import blockedTimeslotRoutes from "./routes/blocked-timeslot.routes";
import { errorMiddleware } from "./middleware/error.middleware";

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/booking", bookingRoutes);
app.use("/api/hirer-ratings", hirerRatingRoutes);
app.use("/api/venue-reviews", venueReviewRoutes);
app.use("/api/compliance", complianceRoutes);
app.use("/api/favourite", favouriteRoutes);
app.use("/api/user", userRoutes);
app.use("/api/vendor", vendorRoutes);
app.use("/api/venues", venueRoutes);
app.use("/api/blocked-timeslots", blockedTimeslotRoutes);

app.use(errorMiddleware);