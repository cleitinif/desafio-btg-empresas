export type ConfigType = ReturnType<typeof otpConfig>;

export const otpConfig = () => {
  return {
    otp: {
      size: 6,
      expiresInSeconds: 300,
      maxAttempts: 3,
      suspensionTimeSeconds: process.env.OTP_SUSPENSION_TIME_SECONDS ? parseInt(process.env.OTP_SUSPENSION_TIME_SECONDS, 10) : null,
      secret: process.env.OTP_SECRET,
    }
  };
}