import { Injectable, Logger } from '@nestjs/common';
import { randomBytes, createHash } from 'crypto';

interface NFCSession {
  id: string;
  walletId: string;
  mode: 'send' | 'receive';
  state: string;
  amount?: string;
  peerSessionId?: string;
  ephemeralPublicKey: string;
  ephemeralPrivateKey: string;
  sharedSecret?: string;
  createdAt: number;
  expiresAt: number;
}

@Injectable()
export class NFCSessionService {
  private readonly logger = new Logger(NFCSessionService.name);
  private sessions: Map<string, NFCSession> = new Map();
  private readonly SESSION_TIMEOUT = 30000; // 30 seconds

  /**
   * Create a new NFC session for sending or receiving
   */
  async createSession(params: {
    walletId: string;
    mode: 'send' | 'receive';
    amount?: string;
  }): Promise<{ sessionId: string; ephemeralPublicKey: string }> {
    const sessionId = randomBytes(16).toString('hex');
    const ephemeralPrivateKey = randomBytes(32).toString('hex');
    const ephemeralPublicKey = createHash('sha256')
      .update(ephemeralPrivateKey)
      .digest('hex');

    const session: NFCSession = {
      id: sessionId,
      walletId: params.walletId,
      mode: params.mode,
      state: 'created',
      amount: params.amount,
      ephemeralPublicKey,
      ephemeralPrivateKey,
      createdAt: Date.now(),
      expiresAt: Date.now() + this.SESSION_TIMEOUT,
    };

    this.sessions.set(sessionId, session);

    this.logger.log(`NFC session created: ${sessionId} (${params.mode})`);

    return { sessionId, ephemeralPublicKey };
  }

  /**
   * Pair two NFC sessions together
   */
  async pairSessions(
    sessionId: string,
    peerPublicKey: string,
  ): Promise<{ paired: boolean; sharedSecret: string }> {
    const session = this.sessions.get(sessionId);
    if (!session) throw new Error('Session not found');

    this.validateSession(session);

    // Derive shared secret (ECDH simulation)
    const sharedSecret = createHash('sha256')
      .update(session.ephemeralPrivateKey + peerPublicKey)
      .digest('hex');

    session.sharedSecret = sharedSecret;
    session.state = 'paired';

    this.logger.log(`NFC session paired: ${sessionId}`);

    return { paired: true, sharedSecret };
  }

  /**
   * Get session by ID
   */
  getSession(sessionId: string): NFCSession | undefined {
    const session = this.sessions.get(sessionId);
    if (session) this.validateSession(session);
    return session;
  }

  /**
   * Update session state
   */
  updateState(sessionId: string, state: string): void {
    const session = this.sessions.get(sessionId);
    if (!session) throw new Error('Session not found');
    session.state = state;
    this.logger.log(`NFC session ${sessionId}: ${state}`);
  }

  /**
   * Destroy session and wipe keys
   */
  destroySession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      // Wipe sensitive data
      session.ephemeralPrivateKey = '0'.repeat(64);
      session.sharedSecret = undefined;
      this.sessions.delete(sessionId);
      this.logger.log(`NFC session destroyed: ${sessionId}`);
    }
  }

  /**
   * Clean up expired sessions
   */
  cleanupExpired(): void {
    const now = Date.now();
    for (const [id, session] of this.sessions) {
      if (now > session.expiresAt) {
        this.destroySession(id);
      }
    }
  }

  private validateSession(session: NFCSession): void {
    if (Date.now() > session.expiresAt) {
      this.destroySession(session.id);
      throw new Error('Session expired');
    }
  }
}