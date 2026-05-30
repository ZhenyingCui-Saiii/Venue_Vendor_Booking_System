import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "./User";

@Entity()
export class ComplianceDocument {
    @PrimaryGeneratedColumn({ name: "document_id", type: "int"})
    id: number;

    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: "hirer_id" })
    hirer: User;

    @Column({ name: "document_type", type: "nvarchar", length: 50, nullable: false })
    documentType: string;

    @Column({ name: "file_name", type: "nvarchar", length: 255, nullable: false })
    fileName: string;

    @Column({ name: "mime_type", type: "nvarchar", length: 100, nullable: false })
    mimeType: string;

    @Column({ name: "size_bytes", type: "int", nullable: false })
    sizeBytes: number;

    @Column({ name: "file_data", type: "varbinary", length: "MAX", nullable: false })
    fileData: Blob;

    @Column({ type: "int", nullable: false })
    score: number;

    @Column({ type: "bit", nullable: false, default: 0 })
    required: boolean;

    @Column({ type: "bit", nullable: false, default: 0 })
    verified: boolean;

    @Column({ type: "datetime2", nullable: false })
    uploadedAt: Date;
}