import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Booking } from "./Booking";

@Entity()
@Check("CHK_venue_review_rating_range", "rating BETWEEN 0 AND 5")
export class VenueReview {
  @PrimaryGeneratedColumn({ name: "review_id", type: "int" })
  id: number;

  @OneToOne(() => Booking, (booking) => booking.venueReview, {
    nullable: false,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "booking_id" })
  booking: Booking;

  @Column({ type: "tinyint", nullable: false })
  rating: number;

  @Column({ type: "nvarchar", length: "MAX", nullable: true })
  comment: string | null;

  @CreateDateColumn({ name: "created_at", type: "datetime2", nullable: false })
  createdAt: Date;
}
