import { Body, Controller, Get, Post } from '@nestjs/common';
import { addStockSchema, type AddStockInput, type InventoryItem } from '@hotel-asset/contracts';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { InventoryService } from './inventory.service';

@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventory: InventoryService) {}

  @Get()
  list(): Promise<InventoryItem[]> {
    return this.inventory.list();
  }

  @Post()
  addStock(@Body(new ZodValidationPipe(addStockSchema)) body: AddStockInput): Promise<InventoryItem> {
    return this.inventory.addStock(body);
  }
}
