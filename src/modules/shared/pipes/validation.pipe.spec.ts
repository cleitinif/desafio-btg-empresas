import { UnprocessableEntityException } from "@nestjs/common";
import { ValibotValidationPipe } from "./validation.pipe";
import * as v from 'valibot';

const TestSchema = v.required(v.object({
  test: v.pipe(v.string(), v.nonEmpty('This is a test'))
}))

describe('pipes/validation.pipe.spec.ts', () => {
  const pipe = new ValibotValidationPipe(TestSchema)

  it('should throws an error for an invalid data', async () => {
    const body = {
      test: ""
    };

    expect(() => pipe.transform(body, { type: 'body' })).toThrow(new UnprocessableEntityException({
      error: 'validation_error',
      message: 'Erro de validação',
      data: expect.arrayContaining(expect.objectContaining({
        field: "test",
        message: "This is a test"
      }))
    }));
  })

  it('should pass with success for a valid data', async () => {
    const body = {
      test: 'working test'
    }

    const response = pipe.transform(body, { type: 'body' });
    expect(response).toBeDefined();
  })
})