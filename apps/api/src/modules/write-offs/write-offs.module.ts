import { Module } from '@nestjs/common';
import { InventoryModule } from '../inventory/inventory.module';
import { WriteOffsController } from './write-offs.controller';
import { WriteOffsService } from './write-offs.service';

@Module({
  imports: [InventoryModule],
  controllers: [WriteOffsController],
  providers: [WriteOffsService],
})
export class WriteOffsModule {}
