import * as v from 'valibot';

export const CreateOtpSchema = v.required(v.object({
    user_id: v.pipe(v.string(), v.nonEmpty('ID inválido'))
}))

export const ValidateOtpSchema = v.required(v.object({
    user_id: v.pipe(v.string(), v.nonEmpty('ID inválido')),
    code: v.pipe(v.string(), v.nonEmpty('Código inválido'))
}))

export type CreateOtpDto = v.InferOutput<typeof CreateOtpSchema>;
export type ValidateOtpDto = v.InferOutput<typeof ValidateOtpSchema>;