import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Venue } from "./Venue";
import { User } from "./User";
import { VendorComment } from "./VendorComment";
import { HirerRating } from "./HirerRating";
import { VenueReview } from "./VenueReview";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "declined"
  | "cancelled"
  | "cancelled_late";

@Entity()
@Check("CHK_booking_num_guests_positive", "num_guests > 0")
@Check("CHK_booking_total_price_non_negative", "total_price >= 0")
@Check("CHK_booking_dates_valid", "start_at < end_at")
@Check(
  "CHK_booking_status_valid",
  "status IN ('pending', 'confirmed', 'declined', 'cancelled', 'cancelled_late')",
)
export class Booking {
  @PrimaryGeneratedColumn({ name: "booking_id", type: "int" })
  id: number;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: "hirer_id" })
  hirer: User;

  @ManyToOne(() => Venue, { nullable: false })
  @JoinColumn({ name: "venue_id" })
  venue: Venue;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: "vendor_id" })
  vendor: User;

  @Column({
    name: "event_name",
    type: "nvarchar",
    length: 200,
    nullable: false,
  })
  eventName: string;

  @Column({ name: "num_guests", type: "int", nullable: false })
  numGuests: number;

  @Column({ name: "start_at", type: "datetime2", nullable: false })
  startAt: Date;

  @Column({ name: "end_at", type: "datetime2", nullable: false })
  endAt: Date;

  @Column({
    name: "hirer_note",
    type: "nvarchar",
    length: "MAX",
    nullable: true,
  })
  hirerNote: string | null;

  @OneToOne(() => VendorComment, (vendorComment) => vendorComment.booking)
  vendorComment: VendorComment | null;

  @Column({
    name: "total_price",
    type: "decimal",
    precision: 10,
    scale: 2,
    nullable: false,
  })
  totalPrice: number;

  @Column({ type: "nvarchar", length: 20, default: "pending", nullable: false })
  status: BookingStatus;

  @Column({ name: "cancelled_at", type: "datetime2", nullable: true })
  cancelledAt: Date | null;

  @Column({ name: "status_changed_at", type: "datetime2", nullable: true })
  statusChangedAt: Date | null;

  @CreateDateColumn({ name: "created_at", type: "datetime2", nullable: false })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "datetime2", nullable: false })
  updatedAt: Date;

  @OneToOne(() => HirerRating, (rating) => rating.booking)
  hirerRating: HirerRating | null;

  @OneToOne(() => VenueReview, (review) => review.booking)
  venueReview: VenueReview | null;
}
