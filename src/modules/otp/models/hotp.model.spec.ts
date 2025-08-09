import { HOTP } from "./hotp.model";

describe('modules/otp/hotp.model', () => {
  afterEach(() => {
    jest.resetAllMocks();
  })

  it('should create a new HOTP instance', () => {
    const sut = new HOTP('user-123', 0);

    expect(sut).toBeInstanceOf(HOTP)
  })

  it('should create a 6-digit OTP code', () => {
    const sut = new HOTP('user-123', 0);

    const code = sut.generateCode();
    expect(code).toMatch(/^\d{6}$/)
  })

  it('should get the same OTP code for the same counter', () => {
    const sut = new HOTP('user-123', 0);

    const code1 = sut.generateCode();
    const code2 = sut.generateCode();

    expect(code1).toBe(code2);
  })

  it('should get different OTP codes for different counters', () => {
    const sut = new HOTP('user-123', 0);

    const code1 = sut.generateCode();
    sut['moving_factor']++;
    const code2 = sut.generateCode();

    expect(code1).not.toBe(code2);
  })
})