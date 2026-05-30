import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Booking } from "./Booking";


@Entity()
export class VenueReview {
    @PrimaryGeneratedColumn({ name: "review_id", type: "int" })
    id: number;

    @ManyToOne(() => Booking, { nullable: false })
    @JoinColumn({ name: "booking_id" })
    booking: Booking;

    @Column({ type: "tinyint", nullable: false })
    rating: number;

    @Column({ type: "nvarchar", length: "MAX", nullable: true })
    comment: string | null;

    @CreateDateColumn({ name: "created_at", type: "datetime2", nullable: false })
    createdAt: Date;
}