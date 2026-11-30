import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

/**
 * TIMING ATTACK PREVENTION
 * 
 * Adds random delay to ALL responses so attackers
 * can't guess what happened based on response time.
 * 
 * Without this:
 *   "Invalid user" → 50ms (fast, user not found)
 *   "Wrong password" → 200ms (slow, password was checked)
 *   Attacker learns: which users exist!
 * 
 * With this:
 *   ALL responses → 150-250ms (random)
 *   Attacker learns: NOTHING
 */
@Injectable()
export class TimingPaddingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(TimingPaddingInterceptor.name);
  private readonly MIN_RESPONSE_MS = 150;
  private readonly MAX_RESPONSE_MS = 250;

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const startTime = Date.now();

    return next.handle().pipe(
      tap(async () => {
        const elapsed = Date.now() - startTime;

        // Calculate random target time
        const target = this.MIN_RESPONSE_MS +
          Math.random() * (this.MAX_RESPONSE_MS - this.MIN_RESPONSE_MS);

        const padding = Math.max(0, target - elapsed);

        if (padding > 0) {
          await new Promise(resolve => setTimeout(resolve, padding));
        }
      }),
    );
  }
}