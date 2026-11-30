import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'wallet_id' })
  walletId: string;

  @Column()
  type: string; // deposit, withdraw, transfer

  @Column({ default: 'pending' })
  status: string;

  @Column({ name: 'tx_hash', nullable: true })
  txHash: string;

  @Column({ name: 'nullifier_hash', nullable: true })
  nullifierHash: string;

  @Column({ name: 'commitment_hash', nullable: true })
  commitmentHash: string;

  @Column({ name: 'encrypted_amount', nullable: true })
  encryptedAmount: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}