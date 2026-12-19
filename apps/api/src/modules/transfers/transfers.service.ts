import { Injectable } from '@nestjs/common';
import type { CreateTransferInput, Transfer } from '@hotel-asset/contracts';
import type { Location, Material, Transfer as TransferRow, User } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { InventoryService } from '../inventory/inventory.service';

type TransferWithRelations = TransferRow & {
  material: Material;
  fromLocation: Location;
  toLocation: Location;
  user: User;
};

const withRelations = {
  material: true,
  fromLocation: true,
  toLocation: true,
  user: true,
} as const;

const toDto = (row: TransferWithRelations): Transfer => ({
  id: row.id,
  quantity: row.quantity,
  createdAt: row.createdAt.toISOString(),
  material: row.material,
  fromLocation: { id: row.fromLocation.id, name: row.fromLocation.name },
  toLocation: { id: row.toLocation.id, name: row.toLocation.name },
  user: { id: row.user.id, username: row.user.username },
});

@Injectable()
export class TransfersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly inventory: InventoryService,
  ) {}

  async list(): Promise<Transfer[]> {
    const rows = await this.prisma.transfer.findMany({
      include: withRelations,
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toDto);
  }

  /** Moves stock and records the transfer atomically: all or nothing. */
  async create(input: CreateTransferInput, userId: number): Promise<Transfer> {
    const row = await this.prisma.$transaction(async (tx) => {
      await this.inventory.adjust(tx, input.materialId, input.fromLocationId, -input.quantity);
      await this.inventory.adjust(tx, input.materialId, input.toLocationId, input.quantity);
      return tx.transfer.create({
        data: {
          materialId: input.materialId,
          fromLocationId: input.fromLocationId,
          toLocationId: input.toLocationId,
          quantity: input.quantity,
          userId,
        },
        include: withRelations,
      });
    });
    return toDto(row);
  }
}
