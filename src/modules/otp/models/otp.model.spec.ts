import { OTP } from "./otp.model";

// Create a concrete class for testing purposes
// This class should correcly execute the test values from RFC 4226 Appendix D
class TestOTP extends OTP {
  protected createSharedSecret(): string {
    return '12345678901234567890';
  }

  validate(code: string): true | Error {
    throw new Error("Method not implemented.");
  }
  createOtpCode(): string {
    throw new Error("Method not implemented.");
  }
}

describe('modules/otp/otp.model', () => {
  it('should generate a correct list of OTP codes based on RFC 4226 Appendix D', () => {
    const testVectors = [
      { counter: '0', expected: '755224' },
      { counter: '1', expected: '287082' },
      { counter: '2', expected: '359152' },
      { counter: '3', expected: '969429' },
      { counter: '4', expected: '338314' },
      { counter: '5', expected: '254676' },
      { counter: '6', expected: '287922' },
      { counter: '7', expected: '162583' },
      { counter: '8', expected: '399871' },
      { counter: '9', expected: '520489' },
    ];

    const otpInstance = new TestOTP('any_owner_id', 0);

    for (const vector of testVectors) {
      const generatedCode = otpInstance['generateCode']();
      expect(generatedCode).toBe(vector.expected);
      otpInstance.moving_factor += 1;
    }
  })
})