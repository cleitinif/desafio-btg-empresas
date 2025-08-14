import { PipeTransform, Injectable, ArgumentMetadata, UnprocessableEntityException } from '@nestjs/common';
import * as v from 'valibot';

@Injectable()
export class ValibotValidationPipe implements PipeTransform {
  constructor(private schema: unknown) { }

  transform(value: any, metadata: ArgumentMetadata) {
    try {
      return v.parse(this.schema as v.AnySchema, value);
    } catch (error: any) {
      if (error instanceof v.ValiError) {
        throw new UnprocessableEntityException({
          error: 'validation_error',
          message: 'Erro de validação',
          data: error.issues.map((issue) => ({
            field: issue.path[0].key,
            message: issue.message
          }))
        });
      }
      throw error;
    }
  }
}