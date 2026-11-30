import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ethers } from 'ethers';

@Injectable()
export class BlockchainService implements OnModuleInit {
  private readonly logger = new Logger(BlockchainService.name);
  private provider!: ethers.JsonRpcProvider;
  private isConnected = false;

  constructor(private readonly config: ConfigService) {}

  async onModuleInit() {
    const rpcUrl = this.config.get<string>('blockchain.rpcUrl');
    this.provider = new ethers.JsonRpcProvider(rpcUrl);

    try {
      const network = await this.provider.getNetwork();
      this.isConnected = true;
      this.logger.log(
        `Connected to blockchain: ${network.name} (chainId: ${network.chainId})`,
      );
    } catch (error) {
      this.isConnected = false;
      this.logger.warn(
        'Blockchain not available. App will work without it for now.',
      );
      this.logger.warn(
        'Run "npx hardhat node" in contracts folder to start local blockchain.',
      );
    }
  }

  getProvider(): ethers.JsonRpcProvider {
    return this.provider;
  }

  getConnectionStatus(): boolean {
    return this.isConnected;
  }

  async getBlockNumber(): Promise<number> {
    if (!this.isConnected) return 0;
    return this.provider.getBlockNumber();
  }

  async getBalance(address: string): Promise<bigint> {
    if (!this.isConnected) return BigInt(0);
    return this.provider.getBalance(address);
  }
}