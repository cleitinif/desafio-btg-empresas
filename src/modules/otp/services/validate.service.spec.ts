import { ConfigModule } from "@nestjs/config";
import { Test } from "@nestjs/testing";

import { ValidateService } from "./validate.service";
import { OtpRepository } from "../otp.repository";

describe('modules/otp/validate.service', () => {
    let validateService: ValidateService;
  
    beforeEach(async () => {
      const defaultConfig = {
        otp: {
          suspensionTimeSeconds: 600,
          maxAttempts: 5,
        },
        error_messages: {}
      }

      const moduleRef = await Test.createTestingModule({
        controllers: [],
        imports: [ConfigModule.forRoot({
          load: [() => defaultConfig]
        })],
        providers: [ValidateService, {
          provide: OtpRepository,
          useValue: {
            update: jest.fn(),
          }
        }]
      }).compile();

      validateService = moduleRef.get(ValidateService);
    });
  

  it('should thrown an error if "Date.now()" is before the suspended_until date', async () => {
    const metadata = {
      owner_id: 'test_owner',
      suspended_until: Date.now() + (602 * 1000),
      otp: { attempts: 0 }
    };

    await expect(validateService.validate(metadata)).rejects.toThrow();
  })

  it('should not throw an error if "Date.now()" is after the suspended_until date', async () => {
    const metadata = {
      owner_id: 'test_owner',
      suspended_until: Date.now() - 1000,
      otp: { attempts: 0 }
    };

    await expect(validateService.validate(metadata)).resolves.not.toThrow();
  })

  it('should throw an error if the user has exceeded the maximum OTP attempts', async () => {
    const metadata = {
      owner_id: 'test_owner',
      otp: { attempts: 6 }
    };

    await expect(validateService.validate(metadata)).rejects.toThrow();
  })

  it('should not throw an error if the user has not exceeded the maximum OTP attempts', async () => {
    const metadata = {
      owner_id: 'test_owner',
      otp: { attempts: 4 }
    };

    await expect(validateService.validate(metadata)).resolves.not.toThrow();
  })
})