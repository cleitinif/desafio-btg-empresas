import { OTP } from "./otp.model";

export class HOTP extends OTP {
  constructor(owner_id: string, moving_factor: number) {
    super(owner_id, moving_factor);
  }

  public generateCode(): string {
    return super.generateCode();
  }
}