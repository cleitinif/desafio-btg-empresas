export type ConfigType = ReturnType<typeof otpConfig>;

export const otpConfig = () => {
  return {
    otp: {
      size: 6,
      expiresInSeconds: 300,
      maxAttempts: 3,
      suspensionTimeSeconds: process.env.OTP_SUSPENSION_TIME_SECONDS ? parseInt(process.env.OTP_SUSPENSION_TIME_SECONDS, 10) : null,
      secret: process.env.OTP_SECRET,
    },
    tableName: process.env.DYNAMODB_TABLE,
    aws: {
      region: process.env.AWS_REGION,
      dynamodbEndpoint: process.env.DYNAMODB_ENDPOINT, 
    },
    error_messages: {
      user_temporarily_suspended: 'Usuário bloqueado temporariamente devido a múltiplos erros de validação',
      user_not_found: 'Usuário não encontrado',
      validation_error: 'Erro de validação',
      internal_server_error: 'Erro interno do servidor',
      invalid_code: 'Código inválido',
      otp_already_validated: 'OTP já validado',
      expired_code: 'Código expirado',
    }
  };
}