import { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

type OTPData = Record<string, any>;

export type OtpWrapper = {
  owner_id: string;
  suspended_until?: number;
  otp: OTPData;
}

@Injectable()
export class OtpRepository {
  private readonly logger = new Logger(OtpRepository.name, { timestamp: true });

  constructor(
    private readonly docClient: DynamoDBDocumentClient,
    private readonly config: ConfigService
  ) { }

  async create(owner_id: string, otp: OTPData): Promise<void> {
    this.logger.verbose('Creating OTP', { owner_id, otp });

    const command = new PutCommand({
      TableName: this.config.get<string>('tableName'),
      Item: {
        hash_key: `owner#${owner_id}`,
        otp,
      }
    })

    await this.docClient.send(command);
  }

  async findOne(owner_id: string): Promise<OtpWrapper | undefined> {
    const hash_key = `owner#${owner_id}`;
    this.logger.verbose('Finding OTP', { owner_id, hash_key });

    const command = new GetCommand({
      TableName: this.config.get<string>('tableName'),
      Key: {
        hash_key,
      }
    })

    const result = await this.docClient.send(command);
    this.logger.verbose('OTP found', { owner_id: owner_id, otp: result.Item });

    if (!result.Item) {
      this.logger.debug('No OTP found', { owner_id: owner_id });
      return undefined;
    }

    return {
      owner_id: owner_id,
      otp: result.Item?.otp as OtpWrapper['otp'],
      suspended_until: result.Item?.suspended_until
    }
  }

  async update(owner_id: string, otp: OTPData, suspended_until?: number): Promise<void> {
    this.logger.verbose('Updating OTP', { owner_id, otp, suspended_until });

    const command = new UpdateCommand({
      TableName: this.config.get<string>('tableName'),
      Key: {
        hash_key: `owner#${owner_id}`,
      },
      UpdateExpression: 'SET otp = :otp, suspended_until = :suspended_until',
      ExpressionAttributeValues: {
        ':otp': otp,
        ':suspended_until': suspended_until ?? null,
      },
      ConditionExpression: 'attribute_exists(hash_key)',
      ReturnValues: 'NONE',
    })

    await this.docClient.send(command);
  }
}