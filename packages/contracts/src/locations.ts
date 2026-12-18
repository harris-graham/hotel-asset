import { z } from 'zod';
import { idSchema, nameSchema } from './common';
import { entitySchema } from './entities';

const colorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Must be a hex colour like #aabbcc');

export const createLocationSchema = z.object({
  name: nameSchema,
  color: colorSchema,
  entityId: idSchema,
});
export type CreateLocationInput = z.infer<typeof createLocationSchema>;

export const updateLocationSchema = createLocationSchema.partial();
export type UpdateLocationInput = z.infer<typeof updateLocationSchema>;

export const locationSchema = z.object({
  id: idSchema,
  name: z.string(),
  color: z.string(),
  entityId: idSchema,
  entity: entitySchema,
});
export type Location = z.infer<typeof locationSchema>;
