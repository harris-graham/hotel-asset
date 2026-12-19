import { Body, Controller, Get, Post } from '@nestjs/common';
import {
  createWriteOffSchema,
  type AuthUser,
  type CreateWriteOffInput,
  type WriteOff,
} from '@hotel-asset/contracts';
import { CurrentUser } from '../../common/decorators';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { WriteOffsService } from './write-offs.service';

@Controller('write-offs')
export class WriteOffsController {
  constructor(private readonly writeOffs: WriteOffsService) {}

  @Get()
  list(): Promise<WriteOff[]> {
    return this.writeOffs.list();
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(createWriteOffSchema)) body: CreateWriteOffInput,
    @CurrentUser() user: AuthUser,
  ): Promise<WriteOff> {
    return this.writeOffs.create(body, user.id);
  }
}
