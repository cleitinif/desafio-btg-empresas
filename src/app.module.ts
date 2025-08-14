import { Module } from '@nestjs/common';
import { OTPModule } from './modules/otp/otp.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [OTPModule, ConfigModule.forRoot()],
})
export class AppModule {}
