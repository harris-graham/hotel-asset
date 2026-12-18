import { z } from 'zod';
import { idSchema, quantitySchema } from './common';
import { materialSchema } from './materials';

export const createWriteOffSchema = z.object({
  materialId: idSchema,
  locationId: idSchema,
  quantity: quantitySchema,
  reason: z.string().trim().min(1).max(255),
});
export type CreateWriteOffInput = z.infer<typeof createWriteOffSchema>;

export const writeOffSchema = z.object({
  id: idSchema,
  quantity: z.number().int().positive(),
  reason: z.string(),
  createdAt: z.string(),
  material: materialSchema,
  location: z.object({ id: idSchema, name: z.string() }),
  user: z.object({ id: idSchema, username: z.string() }),
});
export type WriteOff = z.infer<typeof writeOffSchema>;
