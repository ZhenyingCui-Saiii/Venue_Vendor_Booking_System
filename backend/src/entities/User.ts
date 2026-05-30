import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";


@Entity()
export class User {
    @PrimaryGeneratedColumn({ name: "user_id", type: "int" })
    id: number;

    @Column({ name: "first_name", type: "nvarchar", length: 50, nullable: false })
    firstName: string;

    @Column({ name: "last_name", type: "nvarchar", length: 50, nullable: false })
    lastName: string;

    @Column({ type: "nvarchar", length: 255, nullable: false })
    email: string;

    @Column({ name: "password_hash", type: "nvarchar", nullable: false })
    passwordHash: string;

    @Column({ type: "nvarchar", length: 20, nullable: true})
    phone: string | null;

    @Column({ type: "nvarchar", length: 20, nullable: false })
    role: string;

    @Column({ type: "nvarchar", length: 500, nullable: true })
    avatarUrl: string;

    @CreateDateColumn({ name: "created_at", type: "datetime2", nullable: false })
    createdAt: Date;

    @UpdateDateColumn({ name: "updated_at", type: "datetime2", nullable: false })
    updatedAt: Date;
}
