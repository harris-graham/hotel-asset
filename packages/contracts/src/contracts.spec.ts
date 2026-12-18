import { describe, expect, it } from 'vitest';
import { createLocationSchema, createTransferSchema, materialListQuerySchema } from './index';

describe('contracts', () => {
  it('rejects a transfer to the same location', () => {
    const result = createTransferSchema.safeParse({
      materialId: 1,
      fromLocationId: 2,
      toLocationId: 2,
      quantity: 1,
    });
    expect(result.success).toBe(false);
  });

  it('rejects non-positive quantities', () => {
    const result = createTransferSchema.safeParse({
      materialId: 1,
      fromLocationId: 2,
      toLocationId: 3,
      quantity: 0,
    });
    expect(result.success).toBe(false);
  });

  it('validates hex colours on locations', () => {
    expect(createLocationSchema.safeParse({ name: 'Room 1', color: 'red', entityId: 1 }).success).toBe(
      false,
    );
    expect(
      createLocationSchema.safeParse({ name: 'Room 1', color: '#ff0000', entityId: 1 }).success,
    ).toBe(true);
  });

  it('parses the unused flag from a query string', () => {
    expect(materialListQuerySchema.parse({ unused: 'true' }).unused).toBe(true);
    expect(materialListQuerySchema.parse({}).unused).toBe(false);
  });
});
