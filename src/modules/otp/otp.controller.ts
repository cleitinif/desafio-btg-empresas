import { Body, Controller, Post, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { FastifyReply } from 'fastify';

import { CreateOtpSchema, type CreateOtpDto } from './dtos/otp.dto';
import { ValibotValidationPipe } from '../shared/pipes/validation.pipe';
import { HOTPHandler } from './handlers/hotp.handler';

import type { ConfigType } from './config'

@Controller('/otp')
export class OtpController {
  constructor(
    private readonly hotpHandler: HOTPHandler,
    private readonly configService: ConfigService,
  ) {}

  @Post()
  async createOtp(
    @Body(new ValibotValidationPipe(CreateOtpSchema))
    body: CreateOtpDto,
    @Res() response: FastifyReply
  ): Promise<void> {
    try {
      await this.hotpHandler.generateCode(body.user_id);
      response.status(201).send({ message: 'OTP criado com sucesso' });
    } catch (error) {
      const error_messages = this.configService.get<ConfigType['error_messages']>('error_messages')!;

      let status_code = 500;
      let error_type = 'internal_server_error';

      switch (error.message) {
        case error_messages.user_temporarily_suspended:
          error_type = 'user_temporarily_suspended';
          status_code = 403;
          break;
        default:
          status_code = 500;
          break;
      }

      response.status(status_code).send({ message: error.message, error: error_type });
    }
  }
}