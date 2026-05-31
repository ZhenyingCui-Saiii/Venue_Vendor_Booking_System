import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from "typeorm";
import { Venue } from "./Venue";

@Entity()
@Unique(["venue", "keyword"])
export class VenueKeyword {
  @PrimaryGeneratedColumn({ name: "keyword_id", type: "int" })
  id: number;

  @ManyToOne(() => Venue, (venue) => venue.keywords, {
    nullable: false,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "venue_id" })
  venue: Venue;

  @Column({ type: "nvarchar", length: 50, nullable: false })
  keyword: string;
}
