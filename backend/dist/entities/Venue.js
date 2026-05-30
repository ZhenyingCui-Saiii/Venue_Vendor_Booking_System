"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.Venue = void 0;
const typeorm_1 = require("typeorm");
const User_1 = require("./User");
const VenueKeyword_1 = require("./VenueKeyword");
const BlockedTimeslot_1 = require("./BlockedTimeslot");
let Venue = class Venue {
};
exports.Venue = Venue;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({ name: "venue_id", type: "int" }),
    __metadata("design:type", Number)
], Venue.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => User_1.User, (user) => user.venues, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: "vendor_id" }),
    __metadata("design:type", typeof (_a = typeof User_1.User !== "undefined" && User_1.User) === "function" ? _a : Object)
], Venue.prototype, "vendor", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "nvarchar", length: 150, nullable: false }),
    __metadata("design:type", String)
], Venue.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "nvarchar", nullable: false }),
    __metadata("design:type", String)
], Venue.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "nvarchar", length: 255, nullable: false }),
    __metadata("design:type", String)
], Venue.prototype, "address", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "decimal", precision: 9, scale: 6, nullable: true }),
    __metadata("design:type", Number)
], Venue.prototype, "latitude", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "decimal", precision: 9, scale: 6, nullable: true }),
    __metadata("design:type", Number)
], Venue.prototype, "longitude", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int", nullable: false }),
    __metadata("design:type", Number)
], Venue.prototype, "capacity", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "price_per_hour", type: "decimal", precision: 10, scale: 2, nullable: false }),
    __metadata("design:type", Number)
], Venue.prototype, "pricePerHour", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "image_url", type: "nvarchar", length: 500, nullable: false }),
    __metadata("design:type", String)
], Venue.prototype, "imageUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "is_featured", type: "bit", nullable: false, default: 0 }),
    __metadata("design:type", Boolean)
], Venue.prototype, "isFeatured", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "is_active", type: "bit", nullable: false, default: 1 }),
    __metadata("design:type", Boolean)
], Venue.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => VenueKeyword_1.VenueKeyword, (venueKeyword) => venueKeyword.venue),
    __metadata("design:type", Array)
], Venue.prototype, "keywords", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => BlockedTimeslot_1.BlockedTimeslot, (blockedTimeslot) => blockedTimeslot.venue),
    __metadata("design:type", Array)
], Venue.prototype, "blockedTimeslots", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at", type: "datetime2", nullable: false }),
    __metadata("design:type", Date)
], Venue.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: "updated_at", type: "datetime2", nullable: false }),
    __metadata("design:type", Date)
], Venue.prototype, "updatedAt", void 0);
exports.Venue = Venue = __decorate([
    (0, typeorm_1.Entity)()
], Venue);
//# sourceMappingURL=Venue.js.map