import { Column, CreateDateColumn, Entity, JoinColumn, ManyToMany, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "./User";
import { Venue } from "./Venue";

@Entity()
export class FavouriteVenue {
    @PrimaryGeneratedColumn({ name: "favourite_id", type: "int"})
    id: number;

    @ManyToMany(() => User, { nullable: false })
    @JoinColumn({ name: "hirer_id "})
    hirer: User;

    @OneToOne(() => Venue, { nullable: false})
    @JoinColumn({ name: "venue_id" })
    venue: Venue;

    @Column({ name: "rank_order", type: "int", nullable: false })
    rankOrder: number;

    @CreateDateColumn({ name: "saved_at", type: "datetime2", nullable: false })
    savedAt: Date;
}