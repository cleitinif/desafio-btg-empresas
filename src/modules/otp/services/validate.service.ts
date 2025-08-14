import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { convertSecondsToMs } from "@/modules/shared/utils/convert-seconds-to-ms";
import { OtpRepository, OtpWrapper } from "../otp.repository";
import { ConfigType } from "../config";

@Injectable()
export class ValidateService {
  private readonly logger = new Logger(ValidateService.name, { timestamp: true });

  constructor(private readonly configService: ConfigService, private readonly otpRepository: OtpRepository) {}

  async validate(metadata: OtpWrapper): Promise<void> {
    const error_messages = this.configService.get<ConfigType['error_messages']>('error_messages')!;
    const max_attempts_config = this.configService.get<number>('otp.maxAttempts');
    const suspension_time_seconds_config = this.configService.get<number>('otp.suspensionTimeSeconds');
    const now = Date.now();

    if (metadata.suspended_until && Date.now() < metadata.suspended_until) {
      this.logger.log('User is suspended', { owner_id: metadata.owner_id, suspended_until: metadata.suspended_until });
      throw new Error(error_messages.user_temporarily_suspended);
    }

    if ((max_attempts_config && suspension_time_seconds_config) && metadata.otp.attempts > max_attempts_config) {
      this.logger.log('User temporarily blocked', { owner_id: metadata.owner_id });

      metadata.suspended_until = now + convertSecondsToMs(suspension_time_seconds_config);
      await this.otpRepository.update(metadata.owner_id, metadata);

      throw new Error(error_messages.user_temporarily_suspended);
    }
  }
}