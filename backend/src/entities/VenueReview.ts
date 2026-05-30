import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  Unique,
} from "typeorm";
import { Booking } from "./Booking";

@Entity()
@Unique(["booking"])
@Check("CHK_venue_review_rating_range", "rating BETWEEN 0 AND 5")
export class VenueReview {
  @PrimaryGeneratedColumn({ name: "review_id", type: "int" })
  id: number;

  @OneToOne(() => Booking, { nullable: false })
  @JoinColumn({ name: "booking_id" })
  booking: Booking;

  @Column({ type: "tinyint", nullable: false })
  rating: number;

  @Column({ type: "nvarchar", length: "MAX", nullable: true })
  comment: string | null;

  @CreateDateColumn({ name: "created_at", type: "datetime2", nullable: false })
  createdAt: Date;
}
