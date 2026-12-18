import { z } from 'zod';
import { idSchema, nameSchema } from './common';

export const createMaterialSchema = z.object({
  name: nameSchema,
  price: z.number().nonnegative().max(100_000_000),
  imageUrl: z.string().trim().max(500).nullable().optional(),
});
export type CreateMaterialInput = z.infer<typeof createMaterialSchema>;

export const updateMaterialSchema = createMaterialSchema.partial();
export type UpdateMaterialInput = z.infer<typeof updateMaterialSchema>;

export const materialListQuerySchema = z.object({
  unused: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
});
export type MaterialListQuery = z.infer<typeof materialListQuerySchema>;

export const materialSchema = z.object({
  id: idSchema,
  name: z.string(),
  price: z.number(),
  imageUrl: z.string().nullable(),
});
export type Material = z.infer<typeof materialSchema>;
