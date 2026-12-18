import { z } from 'zod';
import { idSchema, quantitySchema } from './common';
import { materialSchema } from './materials';

export const createTransferSchema = z
  .object({
    materialId: idSchema,
    fromLocationId: idSchema,
    toLocationId: idSchema,
    quantity: quantitySchema,
  })
  .refine((v) => v.fromLocationId !== v.toLocationId, {
    message: 'Source and destination must differ',
    path: ['toLocationId'],
  });
export type CreateTransferInput = z.infer<typeof createTransferSchema>;

const locationRefSchema = z.object({ id: idSchema, name: z.string() });

export const transferSchema = z.object({
  id: idSchema,
  quantity: z.number().int().positive(),
  createdAt: z.string(),
  material: materialSchema,
  fromLocation: locationRefSchema,
  toLocation: locationRefSchema,
  user: z.object({ id: idSchema, username: z.string() }),
});
export type Transfer = z.infer<typeof transferSchema>;
