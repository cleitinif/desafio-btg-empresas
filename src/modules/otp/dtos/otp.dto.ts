import * as v from 'valibot';

export const CreateOtpSchema = v.required(v.object({
    user_id: v.pipe(v.string(), v.nonEmpty('ID inválido'))
}))

export type CreateOtpDto = v.InferOutput<typeof CreateOtpSchema>;