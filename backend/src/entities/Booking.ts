import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Venue } from "./Venue";
import { User } from "./User";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "declined"
  | "cancelled"
  | "cancelled_late";

@Entity()
export class Booking {
    @PrimaryGeneratedColumn({ name: "booking_id", type: "int"})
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

    @Column({ name: "event_name", type: "nvarchar", length: 200, nullable: false })
    eventName: string;

    @Column({ name: "num_guests", type: "int", nullable: false })
    numGuests: number;

    @Column({ name: "start_at", type: "datetime2", nullable: false})
    startAt: Date;

    @Column({ name: "end_at", type: "datetime2", nullable: false })
    endAt: Date;

    @Column({ name: "hirer_note", type: "nvarchar", length: "MAX", nullable: true})
    hirerNote: string | null;

    @Column({ name: "total_price", type: "decimal", precision: 10, scale: 2, nullable: false})
    totalPrice: number;

    @Column({ type: "nvarchar", length: 20, default: "pending", nullable: false })
    status: string;

    @Column({ name: "cancelled_at", type: "datetime2", nullable: true })
    cancelledAt: Date | null;

    @Column({ name: "status_changed_at", type: "datetime2", nullable: true })
    statusChangedAt: Date | null;

    @CreateDateColumn({ name: "created_at", type: "datetime2", nullable: false })
    createdAt: Date;

    @UpdateDateColumn({ name: "updated_at", type: "datetime2", nullable: false })
    udpatedAt: Date;
}