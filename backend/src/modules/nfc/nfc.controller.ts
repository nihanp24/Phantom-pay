import { Controller, Post, Get, Body, Param, Delete } from '@nestjs/common';
import { NFCSessionService } from './services/nfc-session.service';
import { NFCEncryptionService } from './services/nfc-encryption.service';
import { CreateNFCSessionDto, NFCPayloadDto } from './dto/nfc-session.dto';

@Controller('nfc')
export class NFCController {
  constructor(
    private readonly sessionService: NFCSessionService,
    private readonly encryptionService: NFCEncryptionService,
  ) {}

  @Get('health')
  health() {
    return { status: 'ok', service: 'nfc' };
  }

  @Post('session')
  async createSession(@Body() dto: CreateNFCSessionDto) {
    return this.sessionService.createSession({
      walletId: dto.walletId,
      mode: dto.mode,
      amount: dto.amount,
    });
  }

  @Post('session/:sessionId/pair')
  async pairSession(
    @Param('sessionId') sessionId: string,
    @Body('peerPublicKey') peerPublicKey: string,
  ) {
    return this.sessionService.pairSessions(sessionId, peerPublicKey);
  }

  @Get('session/:sessionId')
  async getSession(@Param('sessionId') sessionId: string) {
    const session = this.sessionService.getSession(sessionId);
    if (!session) return { error: 'Session not found' };

    return {
      id: session.id,
      mode: session.mode,
      state: session.state,
      createdAt: session.createdAt,
      expiresAt: session.expiresAt,
    };
  }

  @Post('encrypt')
  async encryptPayload(@Body() body: { payload: any; sharedSecret: string }) {
    const encrypted = this.encryptionService.encryptPayload(
      body.payload,
      body.sharedSecret,
    );
    return { encrypted };
  }

  @Post('decrypt')
  async decryptPayload(@Body() body: { encryptedData: string; sharedSecret: string }) {
    const decrypted = this.encryptionService.decryptPayload(
      body.encryptedData,
      body.sharedSecret,
    );
    return { decrypted };
  }

  @Delete('session/:sessionId')
  async destroySession(@Param('sessionId') sessionId: string) {
    this.sessionService.destroySession(sessionId);
    return { destroyed: true };
  }
}