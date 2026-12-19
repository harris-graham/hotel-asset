import { Injectable } from '@nestjs/common';
import type { CreateWriteOffInput, WriteOff } from '@hotel-asset/contracts';
import type { Location, Material, User, WriteOff as WriteOffRow } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { InventoryService } from '../inventory/inventory.service';

type WriteOffWithRelations = WriteOffRow & { material: Material; location: Location; user: User };

const withRelations = { material: true, location: true, user: true } as const;

const toDto = (row: WriteOffWithRelations): WriteOff => ({
  id: row.id,
  quantity: row.quantity,
  reason: row.reason,
  createdAt: row.createdAt.toISOString(),
  material: row.material,
  location: { id: row.location.id, name: row.location.name },
  user: { id: row.user.id, username: row.user.username },
});

@Injectable()
export class WriteOffsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly inventory: InventoryService,
  ) {}

  async list(): Promise<WriteOff[]> {
    const rows = await this.prisma.writeOff.findMany({
      include: withRelations,
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toDto);
  }

  /** Removes stock and records the write-off atomically. */
  async create(input: CreateWriteOffInput, userId: number): Promise<WriteOff> {
    const row = await this.prisma.$transaction(async (tx) => {
      await this.inventory.adjust(tx, input.materialId, input.locationId, -input.quantity);
      return tx.writeOff.create({
        data: {
          materialId: input.materialId,
          locationId: input.locationId,
          quantity: input.quantity,
          reason: input.reason,
          userId,
        },
        include: withRelations,
      });
    });
    return toDto(row);
  }
}
