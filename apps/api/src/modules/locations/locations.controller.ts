import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import {
  createLocationSchema,
  idSchema,
  updateLocationSchema,
  type CreateLocationInput,
  type Location,
  type UpdateLocationInput,
} from '@hotel-asset/contracts';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { LocationsService } from './locations.service';

const idPipe = new ZodValidationPipe(idSchema);

@Controller('locations')
export class LocationsController {
  constructor(private readonly locations: LocationsService) {}

  @Get()
  list(): Promise<Location[]> {
    return this.locations.list();
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(createLocationSchema)) body: CreateLocationInput,
  ): Promise<Location> {
    return this.locations.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', idPipe) id: number,
    @Body(new ZodValidationPipe(updateLocationSchema)) body: UpdateLocationInput,
  ): Promise<Location> {
    return this.locations.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', idPipe) id: number): Promise<void> {
    await this.locations.remove(id);
  }
}
