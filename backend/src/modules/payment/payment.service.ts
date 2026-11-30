import { Injectable, Logger } from '@nestjs/common';
import { TxBuilderService } from './services/tx-builder.service';
import { ZKProofService } from './services/zk-proof.service';
import { v4 as uuid } from 'uuid';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private readonly txBuilder: TxBuilderService,
    private readonly zkProof: ZKProofService,
  ) {}

  /**
   * Process a deposit into the privacy pool
   */
  async processDeposit(params: {
    walletId: string;
    amount: string;
    ownerPubKey: string;
  }) {
    this.logger.log(`Processing deposit: ${params.amount} ETH`);

    // Build deposit transaction
    const deposit = await this.txBuilder.buildDeposit({
      amount: params.amount,
      ownerPubKey: params.ownerPubKey,
    });

    // Generate ZK proof
    const proof = await this.zkProof.generateDepositProof({
      commitment: deposit.commitment,
      amount: params.amount,
      blinding: deposit.blinding,
      ownerPubKey: params.ownerPubKey,
    });

    return {
      id: uuid(),
      status: 'pending',
      commitment: deposit.commitment,
      encryptedNote: deposit.encryptedNote,
      proof: proof.proof,
      publicSignals: proof.publicSignals,
    };
  }

  /**
   * Process a private transfer (NFC payment)
   */
  async processTransfer(params: {
    walletId: string;
    amount: string;
    recipientPubKey: string;
    inputNote: any;
  }) {
    this.logger.log(`Processing private transfer: ${params.amount}`);

    // Build transfer transaction
    const transfer = await this.txBuilder.buildTransfer({
      inputNote: params.inputNote,
      outputAmount: params.amount,
      recipientPubKey: params.recipientPubKey,
    });

    return {
      id: uuid(),
      status: 'pending',
      nullifierHash: transfer.nullifierHash,
      newCommitment: transfer.newCommitment,
      encryptedNote: transfer.encryptedNote,
      proof: transfer.proof,
    };
  }

  /**
   * Process a withdrawal from the privacy pool
   */
  async processWithdrawal(params: {
    walletId: string;
    amount: string;
    recipientAddress: string;
    inputNote: any;
  }) {
    this.logger.log(`Processing withdrawal: ${params.amount} to ${params.recipientAddress}`);

    const withdrawal = await this.txBuilder.buildWithdrawal({
      inputNote: params.inputNote,
      recipientAddress: params.recipientAddress,
      amount: params.amount,
    });

    return {
      id: uuid(),
      status: 'pending',
      nullifierHash: withdrawal.nullifierHash,
      proof: withdrawal.proof,
    };
  }

  /**
   * Get transaction status
   */
  async getTransactionStatus(txId: string) {
    // TODO: Query database
    return {
      id: txId,
      status: 'confirmed',
    };
  }
}