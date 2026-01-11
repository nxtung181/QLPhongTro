import { Controller, Get, Param, Req, Query, HttpStatus } from '@nestjs/common';
import { StatisticService } from './statistic.service';

@Controller('statistics')
export class StatisticController {
  constructor(private readonly statisticService: StatisticService) {}

  @Get('overview/apartment/:apartmentId')
  async getOverview(
    @Req() req,
    @Param('apartmentId') apartmentId: number,
    @Query('month') month: number,
    @Query('year') year: number,
  ) {
    const data = await this.statisticService.getOverview(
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

  @Get('total-income/apartment/:apartmentId')
  async getTotalIncome(
    @Req() req,
    @Param('apartmentId') apartmentId: number,
    @Query('month') month: number,
    @Query('year') year: number,
  ) {
    const data = await this.statisticService.getTotalIncome(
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

  @Get('utility-reading/apartment/:apartmentId')
  async getUtilityReadingChart(
    @Param('apartmentId') apartmentId: number,
    @Query('fromMonth') fromMonth: number,
    @Query('fromYear') fromYear: number,
    @Query('toMonth') toMonth: number,
    @Query('toYear') toYear: number,
  ) {
    const data = await this.statisticService.getUtilityReadingRange(
      apartmentId,
      fromMonth,
      fromYear,
      toMonth,
      toYear,
    );

    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data,
    };
  }

  @Get('income-structure/apartment/:apartmentId')
  async getIncomeStructure(
    @Param('apartmentId') apartmentId: number,
    @Query('fromMonth') fromMonth: number,
    @Query('fromYear') fromYear: number,
    @Query('toMonth') toMonth: number,
    @Query('toYear') toYear: number,
  ) {
    const data = await this.statisticService.getIncomeStructure(
      apartmentId,
      fromMonth,
      fromYear,
      toMonth,
      toYear,
    );
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data,
    };
  }

@Get('finance-chart/apartment/:apartmentId')
async getFinanceChartData(
  @Param('apartmentId') apartmentId: number,
  @Query('fromMonth') fromMonth: number,
  @Query('fromYear') fromYear: number,
  @Query('toMonth') toMonth: number,
  @Query('toYear') toYear: number,
) {
  const data = await this.statisticService.getFinanceChartData(
    apartmentId,
    fromMonth,
    fromYear,
    toMonth,
    toYear,
  );

  return {
    statusCode: HttpStatus.OK,
    message: 'SUCCESS',
    data,
  };
}
}
