import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateEntityInput, Entity, UpdateEntityInput } from '@hotel-asset/contracts';
import { EntitiesRepository } from './entities.repository';

@Injectable()
export class EntitiesService {
  constructor(private readonly repository: EntitiesRepository) {}

  list(): Promise<Entity[]> {
    return this.repository.findAll();
  }

  create(input: CreateEntityInput): Promise<Entity> {
    return this.repository.create(input);
  }

  async update(id: number, input: UpdateEntityInput): Promise<Entity> {
    await this.getOrThrow(id);
    return this.repository.update(id, input);
  }

  async remove(id: number): Promise<void> {
    await this.getOrThrow(id);
    await this.repository.delete(id);
  }

  private async getOrThrow(id: number): Promise<Entity> {
    const row = await this.repository.findById(id);
    if (!row) throw new NotFoundException(`Entity ${id} not found`);
    return row;
  }
}
