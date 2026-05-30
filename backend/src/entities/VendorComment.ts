import { Column, CreateDateColumn, Entity, JoinColumn, ManyToMany, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Booking } from "./Booking";


@Entity()
export class VendorComment {
    @PrimaryGeneratedColumn({ name: "comment_id", type: "int"})
    id: number;

    @ManyToOne(() => Booking, { nullable: false })
    @JoinColumn({ name: "booking_id" })
    booking: Booking;

    @Column({ type: "nvarchar", length: "MAX", nullable: false })
    text: string;

    @CreateDateColumn({ name: "created_at", type: "datetime2", nullable: false })
    createdAt: Date;
}