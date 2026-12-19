import { Injectable } from '@nestjs/common';
import type { Entity as EntityRow } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class EntitiesRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<EntityRow[]> {
    return this.prisma.entity.findMany({ orderBy: { name: 'asc' } });
  }

  findById(id: number): Promise<EntityRow | null> {
    return this.prisma.entity.findUnique({ where: { id } });
  }

  create(data: { name: string }): Promise<EntityRow> {
    return this.prisma.entity.create({ data });
  }

  update(id: number, data: { name?: string }): Promise<EntityRow> {
    return this.prisma.entity.update({ where: { id }, data });
  }

  delete(id: number): Promise<EntityRow> {
    return this.prisma.entity.delete({ where: { id } });
  }
}
