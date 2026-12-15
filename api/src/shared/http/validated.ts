import { BadRequestException, Body, Param, Query, type PipeTransform } from '@nestjs/common'
import type { z } from 'zod'

class ZodPipe implements PipeTransform {
  constructor(private readonly schema: z.ZodType) {}
  transform(value: unknown) {
    const result = this.schema.safeParse(value)
    if (result.success) return result.data
    throw new BadRequestException({ title: 'Dữ liệu gửi lên chưa đúng', errors: result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })) })
  }
}
export const ValidBody = (schema: z.ZodType) => Body(new ZodPipe(schema))
export const ValidQuery = (schema: z.ZodType) => Query(new ZodPipe(schema))
export const ValidParam = (name: string, schema: z.ZodType) => Param(name, new ZodPipe(schema))
