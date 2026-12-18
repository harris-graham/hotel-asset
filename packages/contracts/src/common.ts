import { z } from 'zod';

export const idSchema = z.coerce.number().int().positive();
export const idParamSchema = z.object({ id: idSchema });

export const quantitySchema = z.number().int().positive();
export const nameSchema = z.string().trim().min(1).max(100);

export const roleSchema = z.enum(['admin', 'user']);
export type Role = z.infer<typeof roleSchema>;

export const apiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.unknown().optional(),
});
export type ApiError = z.infer<typeof apiErrorSchema>;
