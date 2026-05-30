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
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlockedTimeslot = void 0;
const typeorm_1 = require("typeorm");
const Venue_1 = require("./Venue");
let BlockedTimeslot = class BlockedTimeslot {
};
exports.BlockedTimeslot = BlockedTimeslot;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({ name: "block_id", type: "int" }),
    __metadata("design:type", Number)
], BlockedTimeslot.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Venue_1.Venue, (venue) => venue.blockedTimeslots, {
        nullable: false,
    }),
    (0, typeorm_1.JoinColumn)({ name: "venue_id" }),
    __metadata("design:type", Venue_1.Venue)
], BlockedTimeslot.prototype, "venue", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "start_at", type: "datetime2", nullable: false }) // Check start_at < end_at
    ,
    __metadata("design:type", String)
], BlockedTimeslot.prototype, "startAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "end_at", type: "datetime2", nullable: false }),
    __metadata("design:type", String)
], BlockedTimeslot.prototype, "endAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "reason", type: "nvarchar", length: 255, nullable: true }),
    __metadata("design:type", String)
], BlockedTimeslot.prototype, "reason", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at", type: "datetime2", nullable: false }),
    __metadata("design:type", String)
], BlockedTimeslot.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: "updated_at", type: "datetime2", nullable: false }),
    __metadata("design:type", String)
], BlockedTimeslot.prototype, "updatedAt", void 0);
exports.BlockedTimeslot = BlockedTimeslot = __decorate([
    (0, typeorm_1.Entity)()
], BlockedTimeslot);
//# sourceMappingURL=BlockedTimeslot.js.map