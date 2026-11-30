import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BlockchainService } from './blockchain.service';
import { ContractService } from './contract.service';
import { EventListenerService } from './event-listener.service';
import blockchainConfig from '../../config/blockchain.config';

@Global()
@Module({
  imports: [
    ConfigModule.forFeature(blockchainConfig),
  ],
  providers: [
    BlockchainService,
    ContractService,
    EventListenerService,
  ],
  exports: [
    BlockchainService,
    ContractService,
    EventListenerService,
  ],
})
export class BlockchainModule {}