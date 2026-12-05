import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { BorrowRequestsService } from './borrow-requests.service';
import {
  CreateBorrowRequestDto,
  UpdateBorrowRequestStatusDto,
} from './dto/create-borrow-request.dto';

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateBorrowRequestDto) {
    const userId = req.user?.id ?? req.user?.sub;
    return this.borrowRequestsService.create(userId, dto);
  }

  @Get()
  findAll(@Req() req: any) {
    return this.borrowRequestsService.findAll(req.user);
  }

  @Patch(':id')
  @Roles('LIBRARIAN')
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateBorrowRequestStatusDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, dto);
  }
}
