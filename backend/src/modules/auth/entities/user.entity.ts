import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'device_id_hash', unique: true })
  deviceIdHash: string;

  @Column({ name: 'zkkyc_proof_hash', nullable: true })
  zkkycProofHash: string;

  @Column({ name: 'kyc_tier', default: 'basic' })
  kycTier: string;

  @Column({ name: 'pin_hash', nullable: true })
  pinHash: string;

  @Column({ name: 'failed_attempts', default: 0 })
  failedAttempts: number;

  @Column({ name: 'locked_until', nullable: true })
  lockedUntil: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}