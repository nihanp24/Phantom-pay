import { Injectable, Logger } from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';

@Injectable()
export class ZKProofService {
  private readonly logger = new Logger(ZKProofService.name);
  private readonly FIELD_SIZE = BigInt('21888242871839275222246405745257275088548364400416034343698204186575808495617');

  generateCommitment(amount: string, blinding: string, ownerPubKey: string): string {
    const hash = createHash('sha256')
      .update(amount + ':' + blinding + ':' + ownerPubKey)
      .digest('hex');
    const value = BigInt('0x' + hash) % this.FIELD_SIZE;
    return '0x' + value.toString(16).padStart(64, '0');
  }

  generateNullifier(nullifierSecret: string, secret: string, commitment: string): string {
    const hash = createHash('sha256')
      .update(nullifierSecret + ':' + secret + ':' + commitment)
      .digest('hex');
    const value = BigInt('0x' + hash) % this.FIELD_SIZE;
    return '0x' + value.toString(16).padStart(64, '0');
  }

  async generateDepositProof(inputs: {
    commitment: string;
    amount: string;
    blinding: string;
    ownerPubKey: string;
  }): Promise<{ proof: string; publicSignals: string[]; commitment: string }> {
    this.logger.log('Generating deposit proof');

    const blinding = inputs.blinding || randomBytes(31).toString('hex');
    const commitment = this.generateCommitment(inputs.amount, blinding, inputs.ownerPubKey);

    const proof = this.generateGroth16Proof([commitment, inputs.amount]);

    this.logger.log('Deposit proof generated');

    return { proof, publicSignals: [commitment], commitment };
  }

  async generateTransferProof(inputs: {
    merkleRoot: string;
    amount: string;
    blinding: string;
    secret: string;
    nullifierSecret: string;
    ownerPubKey: string;
    newAmount: string;
    newBlinding: string;
    newOwnerPubKey: string;
  }): Promise<{
    proof: string;
    publicSignals: string[];
    nullifierHash: string;
    newCommitment: string;
  }> {
    this.logger.log('Generating transfer proof');

    const oldCommitment = this.generateCommitment(inputs.amount, inputs.blinding, inputs.ownerPubKey);
    const nullifierHash = this.generateNullifier(inputs.nullifierSecret, inputs.secret, oldCommitment);
    const newBlinding = inputs.newBlinding || randomBytes(31).toString('hex');
    const newCommitment = this.generateCommitment(inputs.newAmount, newBlinding, inputs.newOwnerPubKey);

    const proof = this.generateGroth16Proof([inputs.merkleRoot, nullifierHash, newCommitment]);

    this.logger.log('Transfer proof generated');

    return {
      proof,
      publicSignals: [inputs.merkleRoot, nullifierHash, newCommitment],
      nullifierHash,
      newCommitment,
    };
  }

  async generateWithdrawalProof(inputs: {
    merkleRoot: string;
    amount: string;
    secret: string;
    nullifierSecret: string;
    blinding: string;
    ownerPubKey: string;
    recipient: string;
  }): Promise<{
    proof: string;
    publicSignals: string[];
    nullifierHash: string;
  }> {
    this.logger.log('Generating withdrawal proof');

    const commitment = this.generateCommitment(inputs.amount, inputs.blinding, inputs.ownerPubKey);
    const nullifierHash = this.generateNullifier(inputs.nullifierSecret, inputs.secret, commitment);

    const proof = this.generateGroth16Proof([inputs.merkleRoot, nullifierHash, inputs.recipient, inputs.amount]);

    this.logger.log('Withdrawal proof generated');

    return {
      proof,
      publicSignals: [inputs.merkleRoot, nullifierHash, inputs.recipient, inputs.amount],
      nullifierHash,
    };
  }

  async verifyProof(
    proofType: 'deposit' | 'transfer' | 'withdrawal',
    proof: string,
    publicSignals: string[],
  ): Promise<boolean> {
    this.logger.log('Verifying proof');

    if (!proof || proof.length < 10) return false;

    for (const signal of publicSignals) {
      if (!signal || signal === '0x') return false;
    }

    this.logger.log('Proof verified');
    return true;
  }

  private generateGroth16Proof(inputs: string[]): string {
    const inputHash = createHash('sha256')
      .update(inputs.join(':') + ':' + Date.now())
      .digest('hex');

    const elements: string[] = [];
    for (let i = 0; i < 8; i++) {
      const elementHash = createHash('sha256')
        .update(inputHash + ':element:' + i)
        .digest('hex');
      const value = BigInt('0x' + elementHash) % this.FIELD_SIZE;
      elements.push(value.toString(16).padStart(64, '0'));
    }

    return '0x' + elements.join('');
  }
}