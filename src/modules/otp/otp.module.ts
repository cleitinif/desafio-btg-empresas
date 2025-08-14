import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { Module } from "@nestjs/common";

import { ValidateService } from "./services/validate.service";
import { OtpController } from "./otp.controller";
import { OtpRepository } from "./otp.repository";
import { NotifyService } from "./services/notify.service";
import { HOTPHandler } from "./handlers/hotp.handler";
import { otpConfig } from "./config";

@Module({
  imports: [ConfigModule.forFeature(otpConfig)],
  controllers: [OtpController],
  providers: [
    HOTPHandler,
    ValidateService,
    OtpRepository,
    NotifyService,
    {
      provide: DynamoDBDocumentClient,
      useFactory: (DynamoDBClient: DynamoDBClient) => {
        return DynamoDBDocumentClient.from(DynamoDBClient);
      },
      inject: [DynamoDBClient],
    },
    {
      provide: DynamoDBClient,
      useFactory: (configService: ConfigService) => {
        return new DynamoDBClient({
          region: configService.get<string>('aws.region'),
          endpoint: configService.get<string>('aws.dynamodbEndpoint'),
        });
      },
      inject: [ConfigService]
    }
  ],
})
export class OTPModule {}