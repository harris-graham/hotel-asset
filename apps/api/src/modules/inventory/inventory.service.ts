import { ConflictException, Injectable } from '@nestjs/common';
import type { AddStockInput, InventoryItem } from '@hotel-asset/contracts';
import { PrismaService } from '../../prisma/prisma.service';
import type { DbClient } from '../../prisma/prisma.service';

const withRelations = { material: true, location: { include: { entity: true } } } as const;

/**
 * Owns every change to stocked quantities. Other modules must go through
 * `adjust` so the "never negative, no empty rows" rules live in one place.
 */
@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  list(): Promise<InventoryItem[]> {
    return this.prisma.inventoryItem.findMany({
      include: withRelations,
      orderBy: [{ locationId: 'asc' }, { materialId: 'asc' }],
    });
  }

  async addStock(input: AddStockInput): Promise<InventoryItem> {
    return this.prisma.$transaction(async (tx) => {
      await this.adjust(tx, input.materialId, input.locationId, input.quantity);
      return tx.inventoryItem.findUniqueOrThrow({
        where: {
          materialId_locationId: { materialId: input.materialId, locationId: input.locationId },
        },
        include: withRelations,
      });
    });
  }

  /**
   * Applies `delta` to the stock of a material at a location.
   * - throws 409 if the result would be negative
   * - removes the row when the result is exactly zero
   * Must be called inside a transaction when combined with other writes.
   */
  async adjust(tx: DbClient, materialId: number, locationId: number, delta: number): Promise<void> {
    const key = { materialId_locationId: { materialId, locationId } };
    const existing = await tx.inventoryItem.findUnique({ where: key });
    const next = (existing?.quantity ?? 0) + delta;

    if (next < 0) {
      throw new ConflictException({
        code: 'INSUFFICIENT_STOCK',
        message: `Insufficient stock: ${existing?.quantity ?? 0} available, ${-delta} requested`,
      });
    }
    if (next === 0) {
      if (existing) await tx.inventoryItem.delete({ where: key });
      return;
    }
    await tx.inventoryItem.upsert({
      where: key,
      create: { materialId, locationId, quantity: next },
      update: { quantity: next },
    });
  }
}
