import { Module } from '@nestjs/common';
import { NFCController } from './nfc.controller';
import { NFCSessionService } from './services/nfc-session.service';
import { NFCEncryptionService } from './services/nfc-encryption.service';

@Module({
  controllers: [NFCController],
  providers: [NFCSessionService, NFCEncryptionService],
  exports: [NFCSessionService, NFCEncryptionService],
})
export class NFCModule {}