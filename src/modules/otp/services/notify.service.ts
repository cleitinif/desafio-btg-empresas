import { Logger } from "@nestjs/common";

export class NotifyService {
  private readonly logger = new Logger(NotifyService.name, { timestamp: true });

  send(destination: string, code: string): Promise<void> {
    this.logger.verbose('Sending OTP notification', { destination, code });
    return Promise.resolve();
  }
}