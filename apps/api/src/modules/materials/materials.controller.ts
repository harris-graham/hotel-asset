import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import {
  createMaterialSchema,
  idSchema,
  materialListQuerySchema,
  updateMaterialSchema,
  type CreateMaterialInput,
  type Material,
  type MaterialListQuery,
  type UpdateMaterialInput,
} from '@hotel-asset/contracts';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { MaterialsService } from './materials.service';

const idPipe = new ZodValidationPipe(idSchema);

@Controller('materials')
export class MaterialsController {
  constructor(private readonly materials: MaterialsService) {}

  @Get()
  list(@Query(new ZodValidationPipe(materialListQuerySchema)) query: MaterialListQuery): Promise<Material[]> {
    return this.materials.list(query.unused);
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(createMaterialSchema)) body: CreateMaterialInput,
  ): Promise<Material> {
    return this.materials.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', idPipe) id: number,
    @Body(new ZodValidationPipe(updateMaterialSchema)) body: UpdateMaterialInput,
  ): Promise<Material> {
    return this.materials.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', idPipe) id: number): Promise<void> {
    await this.materials.remove(id);
  }
}
