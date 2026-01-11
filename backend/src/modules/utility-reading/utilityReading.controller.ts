import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import { UtilityReadingService } from './utilityReading.service';
import {
  CreateUtilityReadingDto,
  UtilityReadingRes,
} from './utilityReading.dto';
import { UtilityReading } from './utilityReading.entity';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('utility-readings')
export class UtilityReadingController {
  constructor(private readonly utilityReadingService: UtilityReadingService) {}

  @Get('apartment/:apartmentId')
  async getReadings(
    @Param('apartmentId') apartmentId: number,
    @Query('month') month?: string,
    @Query('year') year?: string,
  ): Promise<UtilityReadingRes> {
    const m = Number(month);
    const y = Number(year);

    if (!m || !y) {
      throw new BadRequestException('month và year là bắt buộc');
    }
    return await this.utilityReadingService.getRoomReadings(m, y, apartmentId);
  }

  @Public()
  @Get('contract/:contractId')
  async getReadingsByContractId(
    @Param('contractId') contractId: number,
    @Query('month') month?: string,
    @Query('year') year?: string,
  ): Promise<UtilityReadingRes> {
    const m = Number(month);
    const y = Number(year);

    if (!m || !y) {
      throw new BadRequestException('month và year là bắt buộc');
    }
    const res = await this.utilityReadingService.getReadingsByContractId(
      m,
      y,
      contractId,
    );
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: res,
    };
  }

  @Get('contract/:contractId/time-range')
  async getReadingsByContractIdTimeRange(
    @Param('contractId') contractId: number,
    @Query('fromMonth') fromMonth?: string,
    @Query('fromYear') fromYear?: string,
    @Query('toMonth') toMonth?: string,
    @Query('toYear') toYear?: string,
  ): Promise<UtilityReadingRes> {
    const fm = Number(fromMonth);
    const fy = Number(fromYear);
    const tm = Number(toMonth);
    const ty = Number(toYear);

    if (!fm || !fy || !tm || !ty) {
      throw new BadRequestException(
        'fromMonth, fromYear, toMonth, toYear là bắt buộc',
      );
    }

    const res = await this.utilityReadingService.getReadingsByContractIdRange(
      fm,
      fy,
      tm,
      ty,
      contractId,
    );

    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: res,
    };
  }
  @Post()
  async create(
    @Body() dto: CreateUtilityReadingDto,
  ): Promise<UtilityReadingRes> {
    return await this.utilityReadingService.createReading(dto);
  }

  @Put('/:id')
  async updateReading(
    @Param('id') id: number,
    @Body() body: Partial<UtilityReading>,
  ): Promise<UtilityReadingRes> {
    return this.utilityReadingService.updateReading(id, body);
  }
  @Delete('/:id')
  async deleteReading(@Param('id') id: number): Promise<UtilityReadingRes> {
    return this.utilityReadingService.deleteReading(id);
  }
}
