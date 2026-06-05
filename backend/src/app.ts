import "reflect-metadata";
import express from "express";
import cors from "cors";
export const app = express();
import authRoutes from "./routes/auth.routes";
import bookingRoutes from "./routes/booking.routes";
import complianceRoutes from "./routes/compliance.routes";
import favouriteRoutes from "./routes/favourite.routes";
import userRoutes from "./routes/user.routes";
import venueRoutes from "./routes/venue.routes";
import vendorReportRoutes from "./routes/vendor-report.routes";
import { errorMiddleware } from "./middleware/error.middleware";

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/compliance-documents", complianceRoutes);
app.use("/api/favourites", favouriteRoutes);
app.use("/api/users", userRoutes);
app.use("/api/venues", venueRoutes);
app.use("/api/vendor-reports", vendorReportRoutes);

app.use(errorMiddleware);
