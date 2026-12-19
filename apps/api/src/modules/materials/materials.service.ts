import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateMaterialInput, Material, UpdateMaterialInput } from '@hotel-asset/contracts';
import { MaterialsRepository } from './materials.repository';

@Injectable()
export class MaterialsService {
  constructor(private readonly repository: MaterialsRepository) {}

  list(onlyUnused: boolean): Promise<Material[]> {
    return onlyUnused ? this.repository.findUnused() : this.repository.findAll();
  }

  create(input: CreateMaterialInput): Promise<Material> {
    return this.repository.create({ name: input.name, price: input.price, imageUrl: input.imageUrl });
  }

  async update(id: number, input: UpdateMaterialInput): Promise<Material> {
    await this.getOrThrow(id);
    return this.repository.update(id, input);
  }

  async remove(id: number): Promise<void> {
    await this.getOrThrow(id);
    await this.repository.delete(id);
  }

  private async getOrThrow(id: number): Promise<Material> {
    const row = await this.repository.findById(id);
    if (!row) throw new NotFoundException(`Material ${id} not found`);
    return row;
  }
}
