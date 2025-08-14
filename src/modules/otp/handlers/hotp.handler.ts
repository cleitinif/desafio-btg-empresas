import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { ValidateService } from "../services/validate.service";
import { NotifyService } from "../services/notify.service";
import { OtpRepository } from "../otp.repository";
import { HOTP } from "../models/hotp.model";
import { ConfigType } from "../config";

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

  public async validateCode(owner_id: string, code: string): Promise<void> {
    this.logger.verbose('Validating OTP code', { owner_id, code });

    const error_messages = this.configService.get<ConfigType['error_messages']>('error_messages')!;

    const metadata = await this.otpRepository.findOne(owner_id);
    if (!metadata) {
      this.logger.warn('User not found', { owner_id });
      throw new Error(error_messages.user_not_found);
    }

    if(metadata.otp.validated_at) {
      this.logger.debug('OTP already validated', { owner_id });
      throw new Error(error_messages.otp_already_validated);
    }

    this.validateService.validate(metadata);

    const now = Date.now();
    if (metadata.otp.expires_at && now > metadata.otp.expires_at) {
      this.logger.verbose('OTP has expired', { owner_id });
      throw new Error(error_messages.expired_code);
    }

    const hotp = new HOTP(metadata.owner_id, metadata.otp.moving_factor);
    const is_valid = hotp.generateCode() === code;
    if(!is_valid) {
      this.logger.verbose('Invalid OTP code', { owner_id });
      metadata.otp.attempts++;

      await this.otpRepository.update(owner_id, metadata.otp);
      throw new Error(error_messages.invalid_code);
    }

    metadata.otp.moving_factor++;
    metadata.otp.attempts = 0;
    metadata.otp.expires_at = null;
    metadata.otp.validated_at = now;
    await this.otpRepository.update(owner_id, metadata.otp);

    this.logger.verbose('OTP code validated successfully', { owner_id });
  }
}