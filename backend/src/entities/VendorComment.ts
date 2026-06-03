import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Booking } from "./Booking";

@Entity()
export class VendorComment {
  @PrimaryGeneratedColumn({ name: "comment_id", type: "int" })
  id: number;

  @OneToOne(() => Booking, {
    nullable: false,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "booking_id" })
  booking: Booking;

  @Column({ type: "nvarchar", length: "MAX", nullable: false })
  text: string;

  @CreateDateColumn({ name: "created_at", type: "datetime2", nullable: false })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "datetime2", nullable: false })
  updatedAt: Date;
}
