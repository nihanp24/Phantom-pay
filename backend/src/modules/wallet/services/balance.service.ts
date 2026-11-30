import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class BalanceService {
  private readonly logger = new Logger(BalanceService.name);
  private balances: Map<string, number> = new Map();

  async getShieldedBalance(walletId: string): Promise<{
    total: string;
    available: string;
    pending: string;
    noteCount: number;
  }> {
    const balance = this.balances.get(walletId) || 0;

    // NO balance amounts in logs
    this.logger.log('Balance query processed');

    return {
      total: balance.toFixed(2),
      available: balance.toFixed(2),
      pending: '0.00',
      noteCount: balance > 0 ? 1 : 0,
    };
  }

  async addBalance(walletId: string, amount: number): Promise<void> {
    const current = this.balances.get(walletId) || 0;
    this.balances.set(walletId, current + amount);
    // NO amounts in logs
    this.logger.log('Balance updated (deposit)');
  }

  async subtractBalance(walletId: string, amount: number): Promise<boolean> {
    const current = this.balances.get(walletId) || 0;
    if (current < amount) {
      this.logger.log('Insufficient balance for operation');
      return false;
    }
    this.balances.set(walletId, current - amount);
    this.logger.log('Balance updated (withdrawal)');
    return true;
  }

  async getUnspentNotes(walletId: string): Promise<any[]> {
    return [];
  }

  async markNoteSpent(commitmentHash: string): Promise<void> {
    this.logger.log('Note marked as spent');
  }
}