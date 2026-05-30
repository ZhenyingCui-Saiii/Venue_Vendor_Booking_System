import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Venue } from "./Venue";

@Entity()
@Check("CHK_blocked_timeslot_dates_valid", "start_at < end_at")
export class BlockedTimeslot {
  @PrimaryGeneratedColumn({ name: "block_id", type: "int" })
  id: number;

  @ManyToOne(() => Venue, (venue) => venue.blockedTimeslots, {
    nullable: false,
  })
  @JoinColumn({ name: "venue_id" })
  venue: Venue;

  @Column({ name: "start_at", type: "datetime2", nullable: false }) // Check start_at < end_at
  startAt: Date;

  @Column({ name: "end_at", type: "datetime2", nullable: false })
  endAt: Date;

  @Column({ name: "reason", type: "nvarchar", length: 255, nullable: true })
  reason: string | null;

  @CreateDateColumn({ name: "created_at", type: "datetime2", nullable: false })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "datetime2", nullable: false })
  updatedAt: Date;
}
