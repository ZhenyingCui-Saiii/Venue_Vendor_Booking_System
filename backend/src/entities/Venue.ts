import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { User } from "./User";
import { VenueKeyword } from "./VenueKeyword";
import { BlockedTimeslot } from "./BlockedTimeslot";

@Entity()
@Check("CHK_venue_capacity_positive", "capacity > 0")
@Check("CHK_venue_price_non_negative", "price_per_hour >= 0")
export class Venue {
  @PrimaryGeneratedColumn({ name: "venue_id", type: "int" })
  id: number;

  @ManyToOne(() => User, (user) => user.venues, { nullable: false })
  @JoinColumn({ name: "vendor_id" })
  vendor: User;

  @Column({ type: "nvarchar", length: 150, nullable: false })
  name: string;

  @Column({ type: "nvarchar", length: "MAX", nullable: false })
  description: string;

  @Column({ type: "nvarchar", length: 255, nullable: false })
  address: string;

  @Column({ type: "decimal", precision: 9, scale: 6, nullable: true })
  latitude: number | null;

  @Column({ type: "decimal", precision: 9, scale: 6, nullable: true })
  longitude: number | null;

  @Column({ type: "int", nullable: false })
  capacity: number;

  @Column({
    name: "price_per_hour",
    type: "decimal",
    precision: 10,
    scale: 2,
    nullable: false,
  })
  pricePerHour: number;

  @Column({ name: "image_url", type: "nvarchar", length: 500, nullable: false })
  imageUrl: string;

  @Column({ name: "is_featured", type: "bit", nullable: false, default: 0 })
  isFeatured: boolean;

  @Column({ name: "is_active", type: "bit", nullable: false, default: 1 })
  isActive: boolean;

  @OneToMany(() => VenueKeyword, (venueKeyword) => venueKeyword.venue)
  keywords: VenueKeyword[];

  @OneToMany(() => BlockedTimeslot, (blockedTimeslot) => blockedTimeslot.venue)
  blockedTimeslots: BlockedTimeslot[];

  @CreateDateColumn({ name: "created_at", type: "datetime2", nullable: false })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "datetime2", nullable: false })
  updatedAt: Date;
}
