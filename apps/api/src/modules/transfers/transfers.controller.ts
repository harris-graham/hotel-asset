import { Body, Controller, Get, Post } from '@nestjs/common';
import {
  createTransferSchema,
  type AuthUser,
  type CreateTransferInput,
  type Transfer,
} from '@hotel-asset/contracts';
import { CurrentUser } from '../../common/decorators';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { TransfersService } from './transfers.service';

@Controller('transfers')
export class TransfersController {
  constructor(private readonly transfers: TransfersService) {}

  @Get()
  list(): Promise<Transfer[]> {
    return this.transfers.list();
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(createTransferSchema)) body: CreateTransferInput,
    @CurrentUser() user: AuthUser,
  ): Promise<Transfer> {
    return this.transfers.create(body, user.id);
  }
}
