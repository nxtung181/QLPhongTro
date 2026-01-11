import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  Req,
  HttpStatus,
  Query,
  Put,
} from '@nestjs/common';
import { CashFlowService } from './cash-flow.service';
import { CreateCashFlowDto, UpdateCashFlowDto } from './cash-flow.dto';

@Controller('cash-flow')
export class CashFlowController {
  constructor(private readonly cashFlowService: CashFlowService) {}

  /* CREATE */
  @Post()
  async create(@Req() req, @Body() dto: CreateCashFlowDto) {
    const data = await this.cashFlowService.create(req.user.id, dto);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'CREATE_SUCCESSFULLY',
      data,
    };
  }

  /* READ - LIST */
  @Get('apartment/:apartmentId')
  async findByApartment(
    @Req() req,
    @Param('apartmentId', ParseIntPipe) apartmentId: number,
    @Query('month') month?: number,
    @Query('year') year?: number,
  ) {
    const data = await this.cashFlowService.findByApartment(
      req.user.id,
      apartmentId,
      month,
      year,
    );

    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data,
    };
  }

  @Get(':id')
  async findOne(@Req() req, @Param('id') id: number) {
    const data = await this.cashFlowService.findOne(req.user.id, id);
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data,
    };
  }

  @Put(':id')
  async update(
    @Req() req,
    @Param('id') id: number,
    @Body() dto: UpdateCashFlowDto,
  ) {
    const data = await this.cashFlowService.update(req.user.id, id, dto);
    return {
      statusCode: HttpStatus.OK,
      message: 'UPDATE_SUCCESSFULLY',
      data,
    };
  }

  @Delete(':id')
  async remove(@Req() req, @Param('id') id: number) {
    await this.cashFlowService.remove(req.user.id, id);
    return {
      statusCode: HttpStatus.OK,
      message: 'DELETE_SUCCESSFULLY',
    };
  }
}
