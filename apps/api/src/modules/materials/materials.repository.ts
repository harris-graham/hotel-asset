import { Injectable } from '@nestjs/common';
import type { Material as MaterialRow } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

interface MaterialData {
  name?: string;
  price?: number;
  imageUrl?: string | null;
}

@Injectable()
export class MaterialsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<MaterialRow[]> {
    return this.prisma.material.findMany({ orderBy: { name: 'asc' } });
  }

  /** Materials that are not stocked in any location. */
  findUnused(): Promise<MaterialRow[]> {
    return this.prisma.material.findMany({
      where: { inventory: { none: {} } },
      orderBy: { name: 'asc' },
    });
  }

  findById(id: number): Promise<MaterialRow | null> {
    return this.prisma.material.findUnique({ where: { id } });
  }

  create(data: { name: string; price: number; imageUrl?: string | null }): Promise<MaterialRow> {
    return this.prisma.material.create({ data });
  }

  update(id: number, data: MaterialData): Promise<MaterialRow> {
    return this.prisma.material.update({ where: { id }, data });
  }

  delete(id: number): Promise<MaterialRow> {
    return this.prisma.material.delete({ where: { id } });
  }
}
