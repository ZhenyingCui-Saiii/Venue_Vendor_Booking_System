import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { Venue } from "./Venue";

@Entity()
@Unique(["email"])
@Check("CHK_user_role_valid", "role IN ('hirer', 'vendor', 'admin')")
export class User {
  @PrimaryGeneratedColumn({ name: "user_id", type: "int" })
  id: number;

  @Column({ name: "first_name", type: "nvarchar", length: 50, nullable: false })
  firstName: string;

  @Column({ name: "last_name", type: "nvarchar", length: 50, nullable: false })
  lastName: string;

  @Column({ type: "nvarchar", length: 255, nullable: false })
  email: string;

  @Column({
    name: "password_hash",
    type: "nvarchar",
    length: 255,
    nullable: false,
  })
  passwordHash: string;

  @Column({ type: "nvarchar", length: 20, nullable: true })
  phone: string | null;

  @Column({ type: "nvarchar", length: 20, nullable: false })
  role: "hirer" | "vendor" | "admin";

  @Column({ name: "avatar_url", type: "nvarchar", length: 500, nullable: true })
  avatarUrl: string | null;

  @Column({ type: "nvarchar", length: "MAX", nullable: true })
  bio: string | null;

  @Column({ name: "is_active", type: "bit", nullable: false, default: 1 })
  isActive: boolean;

  @OneToMany(() => Venue, (venue) => venue.vendor)
  venues: Venue[];

  @CreateDateColumn({ name: "created_at", type: "datetime2", nullable: false })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "datetime2", nullable: false })
  updatedAt: Date;
}
