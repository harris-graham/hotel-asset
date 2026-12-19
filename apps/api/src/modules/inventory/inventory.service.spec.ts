import { ConflictException } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import type { DbClient, PrismaService } from '../../prisma/prisma.service';

type Row = { materialId: number; locationId: number; quantity: number } | null;

function fakeTx(existing: Row) {
  return {
    inventoryItem: {
      findUnique: jest.fn().mockResolvedValue(existing),
      delete: jest.fn().mockResolvedValue(undefined),
      upsert: jest.fn().mockResolvedValue(undefined),
    },
  };
}

describe('InventoryService.adjust', () => {
  const service = new InventoryService({} as PrismaService);
  const run = (tx: ReturnType<typeof fakeTx>, delta: number) =>
    service.adjust(tx as unknown as DbClient, 1, 2, delta);

  it('creates the row when none exists', async () => {
    const tx = fakeTx(null);
    await run(tx, 4);
    expect(tx.inventoryItem.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ create: { materialId: 1, locationId: 2, quantity: 4 } }),
    );
  });

  it('adds to an existing quantity', async () => {
    const tx = fakeTx({ materialId: 1, locationId: 2, quantity: 3 });
    await run(tx, 4);
    expect(tx.inventoryItem.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ update: { quantity: 7 } }),
    );
  });

  it('deletes the row when the quantity reaches zero', async () => {
    const tx = fakeTx({ materialId: 1, locationId: 2, quantity: 3 });
    await run(tx, -3);
    expect(tx.inventoryItem.delete).toHaveBeenCalledTimes(1);
    expect(tx.inventoryItem.upsert).not.toHaveBeenCalled();
  });

  it('rejects a result below zero without writing', async () => {
    const tx = fakeTx({ materialId: 1, locationId: 2, quantity: 3 });
    await expect(run(tx, -4)).rejects.toBeInstanceOf(ConflictException);
    expect(tx.inventoryItem.upsert).not.toHaveBeenCalled();
    expect(tx.inventoryItem.delete).not.toHaveBeenCalled();
  });

  it('rejects removing stock that does not exist', async () => {
    const tx = fakeTx(null);
    await expect(run(tx, -1)).rejects.toBeInstanceOf(ConflictException);
  });
});
