import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import {
  createEntitySchema,
  idSchema,
  updateEntitySchema,
  type CreateEntityInput,
  type Entity,
  type UpdateEntityInput,
} from '@hotel-asset/contracts';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { EntitiesService } from './entities.service';

const idPipe = new ZodValidationPipe(idSchema);

@Controller('entities')
export class EntitiesController {
  constructor(private readonly entities: EntitiesService) {}

  @Get()
  list(): Promise<Entity[]> {
    return this.entities.list();
  }

  @Post()
  create(@Body(new ZodValidationPipe(createEntitySchema)) body: CreateEntityInput): Promise<Entity> {
    return this.entities.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', idPipe) id: number,
    @Body(new ZodValidationPipe(updateEntitySchema)) body: UpdateEntityInput,
  ): Promise<Entity> {
    return this.entities.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', idPipe) id: number): Promise<void> {
    await this.entities.remove(id);
  }
}
