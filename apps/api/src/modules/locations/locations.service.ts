import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateLocationInput, Location, UpdateLocationInput } from '@hotel-asset/contracts';
import { LocationsRepository } from './locations.repository';

@Injectable()
export class LocationsService {
  constructor(private readonly repository: LocationsRepository) {}

  list(): Promise<Location[]> {
    return this.repository.findAll();
  }

  create(input: CreateLocationInput): Promise<Location> {
    return this.repository.create(input);
  }

  async update(id: number, input: UpdateLocationInput): Promise<Location> {
    await this.getOrThrow(id);
    return this.repository.update(id, input);
  }

  async remove(id: number): Promise<void> {
    await this.getOrThrow(id);
    await this.repository.delete(id);
  }

  private async getOrThrow(id: number): Promise<Location> {
    const row = await this.repository.findById(id);
    if (!row) throw new NotFoundException(`Location ${id} not found`);
    return row;
  }
}
