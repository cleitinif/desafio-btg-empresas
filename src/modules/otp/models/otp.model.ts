import { otpConfig } from "../config";
import crypto from "crypto";

export abstract class OTP {
  readonly owner_id: string;
  moving_factor: number;

  constructor(owner_id: string, moving_factor: number) {
    this.owner_id = owner_id;
    this.moving_factor = moving_factor;
  }

  /**
   * Creates a new OTP code based on the provided moving factor.
   * Source: https://datatracker.ietf.org/doc/html/rfc4226
   * 
   * @returns string - The generated OTP code.
   */
  protected generateCode(): string {
    const size = otpConfig().otp.size;

    const bigIntCounter = BigInt(this.moving_factor);
    const movingFactorBuffer = Buffer.alloc(8);
    movingFactorBuffer.writeBigUInt64BE(bigIntCounter);

    const digest = crypto.createHmac('sha1', this.createSharedSecret()).update(movingFactorBuffer).digest();
    const offset = digest[digest.length - 1] & 0x0f;

    const truncatedHash = digest.readUInt32BE(offset) & 0x7fffffff;

    const otp = (truncatedHash % (10 ** size))

    return otp.toString().padStart(size, '0');
  }

  /**
   * Creates a shared secret for OTP generation using the owner_id and a configured secret.
   * This is used to ensure that the OTP is unique to the user.
   * 
   * @returns string - The generated shared secret.
   */
  protected createSharedSecret(): string {
    if (!this.owner_id) {
      throw new Error('owner_id is required to create a shared secret for OTP generation');
    }

    return crypto.createHash('sha1')
      .update(otpConfig().otp.secret + this.owner_id)
      .digest('hex');
  }
}