import { ConfigModule } from "@nestjs/config";
import { Test } from "@nestjs/testing";

import { ValidateService } from "../services/validate.service";
import { OtpRepository } from "../otp.repository";
import { NotifyService } from "../services/notify.service";
import { HOTPHandler } from "./hotp.handler";

describe('modules/otp/hotp.handler', () => {
  let handler: HOTPHandler;
  let notifyService: NotifyService;
  let otpRepository: OtpRepository;
  let userGuard: ValidateService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [],
      imports: [ConfigModule.forRoot({
        load: [() => ({
          otp: {
            expiresInSeconds: 300,
            maxAttempts: 5,
            suspensionTimeSeconds: 600,
          }
        })]
      })],
      providers: [
        HOTPHandler,
        ValidateService,
        {
          provide: OtpRepository,
          useValue: {
            findOne: jest.fn(),
            update: jest.fn(),
            create: jest.fn(),
          }
        },
        {
          provide: NotifyService,
          useValue: {
            send: jest.fn(),
          }
        }
      ]
    }).compile();

    handler = moduleRef.get(HOTPHandler);
    notifyService = moduleRef.get(NotifyService);
    otpRepository = moduleRef.get(OtpRepository);
    userGuard = moduleRef.get(ValidateService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should call UserGuard.validate if user already has an OTP metadata', async () => {
    const ownerId = 'test@example.com'
    const data = {
      owner_id: ownerId,
      suspended_until: undefined,
      otp: {
        moving_factor: 0,
        attempts: 0,
        created_at: Date.now(),
        expires_at: Date.now() + 300000,
      }
    }

    jest.spyOn(otpRepository, 'findOne').mockResolvedValueOnce(data);

    const userGuardValidateSpy = jest.spyOn(userGuard, 'validate');
    await handler.generateCode(ownerId);

    expect(userGuardValidateSpy).toHaveBeenCalledWith(data);
  })

  it('should throw an error if UserGuard.validate throws an error', async () => {
    const ownerId = 'test@example.com';
    const data = {
      owner_id: ownerId,
      suspended_until: undefined,
      otp: {
        moving_factor: 0,
        attempts: 0,
        created_at: Date.now(),
        expires_at: Date.now() + 300000,
      }
    }

    jest.spyOn(otpRepository, 'findOne').mockResolvedValueOnce(data);

    jest.spyOn(userGuard, 'validate').mockImplementationOnce(async () => {
      throw new Error('any');
    });

    await expect(handler.generateCode(ownerId)).rejects.toThrow(new Error('any'));
  })

  it('should create a new OTP metadata if user does not have one', async () => {
    const ownerId = 'test@example.com';

    jest.spyOn(otpRepository, 'findOne').mockResolvedValueOnce(undefined);
    const otpRepositoryCreateSpy = jest.spyOn(otpRepository, 'create');

    await handler.generateCode(ownerId);
    expect(otpRepositoryCreateSpy).toHaveBeenCalledWith(
      ownerId,
      expect.objectContaining({
        moving_factor: 0,
        attempts: 0,
        created_at: expect.any(Number),
        expires_at: expect.any(Number),
      })
    );
  })

  it('should send an OTP code through the NotifyService', async () => {
    const ownerId = 'test@example.com';

    await handler.generateCode(ownerId);

    expect(notifyService.send).toHaveBeenCalledWith(
      ownerId,
      expect.any(String)
    );
  });
})