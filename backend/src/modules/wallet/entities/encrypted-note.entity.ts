import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('encrypted_notes')
export class EncryptedNote {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'wallet_id' })
  walletId: string;

  @Column({ name: 'commitment_hash', unique: true })
  commitmentHash: string;

  @Column({ name: 'encrypted_note', type: 'text' })
  encryptedNote: string;

  @Column({ name: 'leaf_index' })
  leafIndex: number;

  @Column({ name: 'merkle_root' })
  merkleRoot: string;

  @Column({ name: 'is_spent', default: false })
  isSpent: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}