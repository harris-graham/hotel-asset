import { z } from 'zod';
import { idSchema, quantitySchema } from './common';
import { locationSchema } from './locations';
import { materialSchema } from './materials';

export const addStockSchema = z.object({
  materialId: idSchema,
  locationId: idSchema,
  quantity: quantitySchema,
});
export type AddStockInput = z.infer<typeof addStockSchema>;

export const inventoryItemSchema = z.object({
  materialId: idSchema,
  locationId: idSchema,
  quantity: z.number().int().positive(),
  material: materialSchema,
  location: locationSchema,
});
export type InventoryItem = z.infer<typeof inventoryItemSchema>;
