import {
    Check,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from "typeorm";
import { User } from "./User";
import { Venue } from "./Venue";

@Entity()
@Unique(["hirer", "venue"])
@Unique(["hirer", "rankOrder"])
@Check("CHK_favourite_rank_order_positive", "rank_order > 0")
export class FavouriteVenue {
  @PrimaryGeneratedColumn({ name: "favourite_id", type: "int" })
  id: number;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: "hirer_id" })
  hirer: User;

  @ManyToOne(() => Venue, { nullable: false })
  @JoinColumn({ name: "venue_id" })
  venue: Venue;

  @Column({ name: "rank_order", type: "int", nullable: false })
  rankOrder: number;

  @CreateDateColumn({ name: "saved_at", type: "datetime2", nullable: false })
  savedAt: Date;
}
