import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('trusted_devices')
export class Device {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'device_fingerprint_hash' })
  deviceFingerprintHash: string;

  @Column({ name: 'device_name_encrypted', nullable: true })
  deviceNameEncrypted: string;

  @Column({ name: 'last_seen_at' })
  lastSeenAt: Date;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}