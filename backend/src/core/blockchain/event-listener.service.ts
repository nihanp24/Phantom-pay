import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class EventListenerService {
  private readonly logger = new Logger(EventListenerService.name);

  // TODO: Implement in Phase 1
  async startListening() {
    this.logger.log('Event listener - Phase 1');
  }
}