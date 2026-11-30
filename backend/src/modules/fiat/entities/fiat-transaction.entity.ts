import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('fiat_transactions')
export class FiatTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'wallet_id' })
  walletId: string;

  @Column()
  type: string; // onramp or offramp

  @Column()
  provider: string; // stripe, ramp, moonpay

  @Column({ name: 'fiat_amount', type: 'decimal' })
  fiatAmount: number;

  @Column({ name: 'fiat_currency', default: 'USD' })
  fiatCurrency: string;

  @Column({ name: 'crypto_amount', type: 'decimal', nullable: true })
  cryptoAmount: number;

  @Column({ default: 'initiated' })
  status: string;

  @Column({ name: 'provider_tx_id', nullable: true })
  providerTxId: string;

  @Column({ name: 'shield_tx_hash', nullable: true })
  shieldTxHash: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}