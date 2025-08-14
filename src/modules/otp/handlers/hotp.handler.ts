import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { ValidateService } from "../services/validate.service";
import { NotifyService } from "../services/notify.service";
import { OtpRepository } from "../otp.repository";
import { HOTP } from "../models/hotp.model";

@Injectable()
export class HOTPHandler {
  private readonly logger = new Logger(HOTPHandler.name, { timestamp: true });

  constructor(
    private readonly otpRepository: OtpRepository,
    private readonly validateService: ValidateService,
    private readonly notifyService: NotifyService,
    private readonly configService: ConfigService
  ) {}

  public async generateCode(owner_id: string): Promise<void> {
    this.logger.verbose('Generating OTP code', { owner_id });
    const now = Date.now();

    const expires_in_seconds_config = this.configService.get<number>('otp.expiresInSeconds');
    if (!expires_in_seconds_config) {
      this.logger.error('OTP expiration time is not configured');
      throw new Error('OTP expiration time is not configured');
    }

    const metadata = await this.otpRepository.findOne(owner_id);

    if(metadata) {
      this.logger.debug('User already exists', metadata);

      await this.validateService.validate(metadata);
    }

    const moving_factor = metadata ? metadata.otp.moving_factor + 1 : 0;
    const otp = new HOTP(owner_id, moving_factor);

    await this.otpRepository.create(owner_id, {
      ...otp,
      created_at: now,
      expires_at: now + (expires_in_seconds_config * 1000),
      attempts: 0,
    });

    const code = otp.generateCode();
    this.logger.verbose('Generated OTP code', { code });

    await this.notifyService.send(owner_id, code);
  }
}