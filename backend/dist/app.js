"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const app = (0, express_1.default)();
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const booking_routes_1 = __importDefault(require("./routes/booking.routes"));
const compliance_routes_1 = __importDefault(require("./routes/compliance.routes"));
const favourite_routes_1 = __importDefault(require("./routes/favourite.routes"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const vendor_routes_1 = __importDefault(require("./routes/vendor.routes"));
const venue_routes_1 = __importDefault(require("./routes/venue.routes"));
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use("/api/auth", auth_routes_1.default);
app.use("/api/booking", booking_routes_1.default);
app.use("/api/compliance", compliance_routes_1.default);
app.use("/api/favourite", favourite_routes_1.default);
app.use("/api/user", user_routes_1.default);
app.use("/api/vendor", vendor_routes_1.default);
app.use("/api/venue", venue_routes_1.default);
//# sourceMappingURL=app.js.map