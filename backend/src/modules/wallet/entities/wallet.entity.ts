import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
} from 'typeorm';

@Entity('wallets')
export class Wallet {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'encrypted_address' })
  encryptedAddress: string;

  @Column({ name: 'stealth_meta_address' })
  stealthMetaAddress: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}