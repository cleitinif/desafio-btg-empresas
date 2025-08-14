import { DeleteCommand, DynamoDBDocumentClient, GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { ConsoleLogger } from "@nestjs/common";
import { Test } from "@nestjs/testing"

import { OtpRepository } from "@/modules/otp/otp.repository";
import { otpConfig } from "@/modules/otp/config";

describe('integration/modules/otp/otp.repository', () => {
  let otpRepository: OtpRepository;
  let dynamoDBDocumentClient: DynamoDBDocumentClient;
  let configService: ConfigService;
  let randomOwner: string;

  const deleteOtpOwner = async (hashKeyValue: string) => {
    await dynamoDBDocumentClient.send(new DeleteCommand({
      TableName: configService.get<string>('tableName'),
      Key: {
        hash_key: `owner#${hashKeyValue}`,
      },
    }));
  }

  beforeAll(async () => {
    const moduleBuilder = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({
        load: [otpConfig],
        envFilePath: ['.env.test', '.env'],
      })],
      providers: [
        OtpRepository,
        {
          provide: DynamoDBClient,
          useFactory: (configService: ConfigService) => {
            return new DynamoDBClient({
              region: configService.get<string>('aws.region'),
              endpoint: configService.get<string>('aws.dynamodbEndpoint'),
            });
          },
          inject: [ConfigService]
        },
        {
          provide: DynamoDBDocumentClient,
          useFactory: (client: DynamoDBClient) => DynamoDBDocumentClient.from(client),
          inject: [DynamoDBClient],
        }
      ],
    })

    // TODO: Configure PinoLogger for main application and use it here
    moduleBuilder.setLogger(new ConsoleLogger({
      json: true,
      logLevels: ['log', 'error', 'warn', 'debug', 'verbose'],
      timestamp: true,
    }))

    const module = await moduleBuilder.compile();

    otpRepository = module.get<OtpRepository>(OtpRepository);
    dynamoDBDocumentClient = module.get<DynamoDBDocumentClient>(DynamoDBDocumentClient);
    configService = module.get<ConfigService>(ConfigService);
  })

  beforeEach(() => {
    randomOwner = `test-${Math.random().toString(36).substring(2, 15)}@example.com`;
  })

  afterEach(async () => {
    await deleteOtpOwner(randomOwner);
  })

  it('should create an OTP successfully', async () => {
    await otpRepository.create(randomOwner, {
      created_at: Date.now(),
      expires_at: Date.now() + 3600,
      attempts: 0,
      moving_factor: 0,
    });

    const command = new GetCommand({
      TableName: configService.get<string>('tableName'),
      Key: {
        hash_key: `owner#${randomOwner}`,
      },
    });

    const result = await dynamoDBDocumentClient.send(command);
    expect(result.Item).toBeDefined();
    expect(result.Item!.hash_key).toBe(`owner#${randomOwner}`);
    expect(result.Item!.otp).toBeDefined();
    expect(result.Item!.otp.moving_factor).toBe(0);
  })

  it('should retrieve an OTP successfully', async () => {
    const command = new PutCommand({
      TableName: configService.get<string>('tableName'),
      Item: {
        hash_key: `owner#${randomOwner}`,
        otp: {
          createdAt: Date.now(),
          expiresAt: Date.now() + 3600,
          attempts: 0,
          moving_factor: 0,
        },
      },
    });

    await dynamoDBDocumentClient.send(command);

    const otp = await otpRepository.findOne(randomOwner);

    expect(otp).toBeDefined();
    expect(otp!.owner_id).toBe(randomOwner);
    expect(otp!.otp).toBeDefined();
    expect(otp!.otp.moving_factor).toBe(0);
  })

  it('should update an OTP successfully', async () => {
    await otpRepository.create(randomOwner, {
      created_at: Date.now(),
      expires_at: Date.now() + 3600,
      attempts: 0,
      moving_factor: 0,
    });

    const newOtp = {
      createdAt: Date.now(),
      expiresAt: Date.now() + 7200,
      attempts: 1,
      counter: 1,
    };

    await otpRepository.update(randomOwner, newOtp, Date.now() + 3600);

    const updatedOtp = await otpRepository.findOne(randomOwner);
    expect(updatedOtp).toBeDefined();
    expect(updatedOtp!.otp).toEqual(newOtp);
    expect(updatedOtp!.suspended_until).toBeDefined();
  })

  it('should return undefined for non-existent OTP', async () => {
    const otp = await otpRepository.findOne(randomOwner);
    expect(otp).toBeUndefined();
  })
})