import { z } from 'zod';
import { idSchema, nameSchema } from './common';

export const createEntitySchema = z.object({ name: nameSchema });
export type CreateEntityInput = z.infer<typeof createEntitySchema>;

export const updateEntitySchema = createEntitySchema.partial();
export type UpdateEntityInput = z.infer<typeof updateEntitySchema>;

export const entitySchema = z.object({ id: idSchema, name: z.string() });
export type Entity = z.infer<typeof entitySchema>;
