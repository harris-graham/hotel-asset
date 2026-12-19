import { Injectable } from '@nestjs/common';
import type { Entity as EntityRow, Location as LocationRow } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export type LocationWithEntity = LocationRow & { entity: EntityRow };

const withEntity = { entity: true } as const;

@Injectable()
export class LocationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<LocationWithEntity[]> {
    return this.prisma.location.findMany({ include: withEntity, orderBy: { name: 'asc' } });
  }

  findById(id: number): Promise<LocationWithEntity | null> {
    return this.prisma.location.findUnique({ where: { id }, include: withEntity });
  }

  create(data: { name: string; color: string; entityId: number }): Promise<LocationWithEntity> {
    return this.prisma.location.create({ data, include: withEntity });
  }

  update(
    id: number,
    data: { name?: string; color?: string; entityId?: number },
  ): Promise<LocationWithEntity> {
    return this.prisma.location.update({ where: { id }, data, include: withEntity });
  }

  delete(id: number): Promise<LocationRow> {
    return this.prisma.location.delete({ where: { id } });
  }
}
