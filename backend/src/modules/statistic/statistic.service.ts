import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CashFlow, CashFlowType } from '../cash-flow/cash-flow.entity';
import { Bill } from '../bill/entities/bill.entity';
import {
  CashFlowChartDto,
  ChartMonth,
  IncomeStructureDto,
  MonthlyFinanceData,
} from './statistic.dto';
import { UtilityReading } from '../utility-reading/utilityReading.entity';
import { Contract, ContractStatus } from '../contract/entities/contract.entity';
import { BillItem } from '../bill/entities/bill-item.entity';

@Injectable()
export class StatisticService {
  constructor(
    @InjectRepository(Bill)
    private readonly billRepository: Repository<Bill>,

    @InjectRepository(BillItem)
    private readonly billItemRepository: Repository<BillItem>,

    @InjectRepository(CashFlow)
    private readonly cashFlowRepository: Repository<CashFlow>,

    @InjectRepository(Contract)
    private readonly contractRepository: Repository<Contract>,

    @InjectRepository(UtilityReading)
    private readonly utilityReadingRepository: Repository<UtilityReading>,
  ) {}

  async getOverview(
    landlordId: number,
    apartmentId: number,
    month: number,
    year: number,
  ) {
    const [expectedIncome, collectedIncome, totalExpense, expiringContracts] =
      await Promise.all([
        this.getExpectedIncome(apartmentId, month, year),
        this.getCollectedIncome(apartmentId, month, year),
        this.sumCashFlowByType(apartmentId, CashFlowType.EXPENSE, month, year),
        this.countExpiringContracts(apartmentId),
      ]);

    return {
      expectedIncome,
      collectedIncome,
      totalExpense,
      expiringContracts,
    };
  }

  async getTotalIncome(
    landlordId: number,
    apartmentId: number,
    month: number,
    year: number,
  ) {
    const collectedIncome = await this.getCollectedIncome(
      apartmentId,
      month,
      year,
    );
    return collectedIncome;
  }

  async getIncomeStructure(
    apartmentId: number,
    fromMonth: number,
    fromYear: number,
    toMonth: number,
    toYear: number,
  ): Promise<IncomeStructureDto> {
    const [expectIncome, otherIncome, service] = await Promise.all([
      this.sumIncome(apartmentId, fromMonth, fromYear, toMonth, toYear),
      this.getTotalCashflowTimeRangeByType(
        apartmentId,
        CashFlowType.INCOME,
        fromMonth,
        fromYear,
        toMonth,
        toYear,
      ),
      this.sumServiceIncome(apartmentId, fromMonth, fromYear, toMonth, toYear),
    ]);

    return {
      expectIncome,
      otherIncome,
      service,
    };
  }

  async getUtilityReadingRange(
    apartmentId: number,
    fromMonth: number,
    fromYear: number,
    toMonth: number,
    toYear: number,
  ) {
    const months = this.generateMonthRange(
      fromMonth,
      fromYear,
      toMonth,
      toYear,
    );

    const raw = await this.utilityReadingRepository
      .createQueryBuilder('ur')
      .select([
        'ur.year AS year',
        'ur.month AS month',
        'service.name AS serviceName',
        'service.unit AS unit',
        'SUM(ur.newIndex - ur.oldIndex) AS total',
      ])
      .innerJoin('ur.roomService', 'rs')
      .innerJoin('rs.service', 'service')
      .innerJoin('rs.room', 'room')
      .innerJoin('room.apartment', 'apartment')
      .where('apartment.id = :apartmentId', { apartmentId })
      .andWhere('service.isUtilityReading = true')
      .andWhere(
        `(ur.year > :fromYear OR (ur.year = :fromYear AND ur.month >= :fromMonth))`,
        { fromYear, fromMonth },
      )
      .andWhere(
        `(ur.year < :toYear OR (ur.year = :toYear AND ur.month <= :toMonth))`,
        { toYear, toMonth },
      )
      .groupBy('ur.year, ur.month, service.name, service.unit')
      .getRawMany();

    return this.mapUtilityReadingChart(months, raw);
  }
  async getFinanceChartData(
    apartmentId: number,
    fromMonth: number,
    fromYear: number,
    toMonth: number,
    toYear: number,
  ) {
    const result: MonthlyFinanceData[] = [];

    let currentM = fromMonth;
    let currentY = fromYear;

    while (currentY < toYear || (currentY === toYear && currentM <= toMonth)) {
      const [billIncome, cashFlowIncome, cashFlowExpense] = await Promise.all([
        this.sumBillPaidInRange(
          apartmentId,
          currentM,
          currentY,
          currentM,
          currentY,
        ),
        this.getTotalCashflowTimeRangeByType(
          apartmentId,
          CashFlowType.INCOME,
          currentM,
          currentY,
          currentM,
          currentY,
        ),
        this.getTotalCashflowTimeRangeByType(
          apartmentId,
          CashFlowType.EXPENSE,
          currentM,
          currentY,
          currentM,
          currentY,
        ),
      ]);

      const totalIncome = (billIncome || 0) + (cashFlowIncome || 0);
      const totalExpense = cashFlowExpense || 0;

      result.push({
        month: currentM,
        year: currentY,
        label: `T${currentM}/${currentY}`,
        income: totalIncome,
        expense: totalExpense,
        profit: totalIncome - totalExpense,
      });

      if (currentM === 12) {
        currentM = 1;
        currentY++;
      } else {
        currentM++;
      }
    }
    const summary = result.reduce(
      (acc, item) => ({
        totalIncome: acc.totalIncome + item.income,
        totalExpense: acc.totalExpense + item.expense,
        profit: acc.profit + item.profit,
      }),
      { totalIncome: 0, totalExpense: 0, profit: 0 },
    );

    return {
      summary,
      chartData: result,
    };
  }

  private async sumIncome(
    apartmentId: number,
    fromMonth: number,
    fromYear: number,
    toMonth: number,
    toYear: number,
  ): Promise<number> {
    const raw = await this.billRepository
      .createQueryBuilder('b')
      .select('SUM(b.totalAmount)', 'total')
      .innerJoin('b.room', 'room')
      .innerJoin('room.apartment', 'apartment')
      .where('apartment.id = :apartmentId', { apartmentId })
      // .andWhere('b.type = :type', { type: Bill.BILL_TYPE_ROOM })
      .andWhere('b.status = :status', { status: Bill.BILL_STATUS_PAID })
      .andWhere(
        `(b.year > :fromYear OR (b.year = :fromYear AND b.month >= :fromMonth))`,
        { fromYear, fromMonth },
      )
      .andWhere(
        `(b.year < :toYear OR (b.year = :toYear AND b.month <= :toMonth))`,
        { toYear, toMonth },
      )
      .getRawOne();
    return Number(raw?.total ?? 0);
  }
  private async sumServiceIncome(
    apartmentId: number,
    fromMonth: number,
    fromYear: number,
    toMonth: number,
    toYear: number,
  ): Promise<number> {
    const result = await this.billItemRepository
      .createQueryBuilder('bi')
      .select('SUM(bi.amount)', 'total')
      .innerJoin('bi.bill', 'b')
      .innerJoin('b.room', 'room')
      .innerJoin('room.apartment', 'apartment')
      .where('apartment.id = :apartmentId', { apartmentId })
      .andWhere('b.status = :status', { status: Bill.BILL_STATUS_PAID })
      .andWhere('bi.type = :type', {
        type: BillItem.ITEM_TYPE_SERVICE,
      })
      .andWhere(
        `(b.year > :fromYear OR (b.year = :fromYear AND b.month >= :fromMonth))`,
        { fromYear, fromMonth },
      )
      .andWhere(
        `(b.year < :toYear OR (b.year = :toYear AND b.month <= :toMonth))`,
        { toYear, toMonth },
      )
      .getRawOne();

    return Number(result?.total ?? 0);
  }

  private async getExpectedIncomeFromBill(
    apartmentId: number,
    month: number,
    year: number,
  ): Promise<number> {
    const result = await this.billRepository
      .createQueryBuilder('bill')
      .select('SUM(bill.totalAmount)', 'total')
      .innerJoin('bill.room', 'room')
      .innerJoin('room.apartment', 'apartment')
      .where('apartment.id = :apartmentId', { apartmentId })
      // .andWhere('bill.status = :status', { status: Bill.BILL_STATUS_PAID })

      //   .andWhere('bill.type = :type', { type: Bill.BILL_TYPE_ROOM })
      .andWhere('bill.month = :month', { month })
      .andWhere('bill.year = :year', { year })
      .getRawOne();

    return Number(result?.total ?? 0);
  }

  private async getExpectedIncome(
    apartmentId: number,
    month: number,
    year: number,
  ): Promise<number> {
    const [billExpectIncome, cashFlowIncome] = await Promise.all([
      this.getExpectedIncomeFromBill(apartmentId, month, year),
      this.sumCashFlowByType(apartmentId, CashFlowType.INCOME, month, year),
    ]);

    return billExpectIncome + cashFlowIncome;
  }

  private async getCollectedIncome(
    apartmentId: number,
    month: number,
    year: number,
  ): Promise<number> {
    const [billIncome, cashFlowIncome] = await Promise.all([
      this.getPaidBillAmount(apartmentId, month, year),
      this.sumCashFlowByType(apartmentId, CashFlowType.INCOME, month, year),
    ]);

    return billIncome + cashFlowIncome;
  }

  private async getPaidBillAmount(
    apartmentId: number,
    month: number,
    year: number,
  ): Promise<number> {
    const result = await this.billRepository
      .createQueryBuilder('bill')
      .select('SUM(bill.paidAmount)', 'total')
      .innerJoin('bill.room', 'room')
      .innerJoin('room.apartment', 'apartment')
      .where('apartment.id = :apartmentId', { apartmentId })
      .andWhere('bill.month = :month', { month })
      .andWhere('bill.year = :year', { year })
      .andWhere('bill.status IN (:...statuses)', {
        statuses: [Bill.BILL_STATUS_PARTIAL, Bill.BILL_STATUS_PAID],
      })
      .getRawOne();

    return Number(result?.total ?? 0);
  }

  private async sumCashFlowByType(
    apartmentId: number,
    type: CashFlowType,
    month: number,
    year: number,
  ): Promise<number> {
    const { total } = await this.cashFlowRepository
      .createQueryBuilder('cf')
      .select('SUM(cf.amount)', 'total')
      .where('cf.apartment_id = :apartmentId', { apartmentId })
      .andWhere('cf.type = :type', { type })
      .andWhere('EXTRACT(MONTH FROM cf.flowDate) = :month', { month })
      .andWhere('EXTRACT(YEAR FROM cf.flowDate) = :year', { year })
      .getRawOne();

    return Number(total ?? 0);
  }

  private async countExpiringContracts(apartmentId: number): Promise<number> {
    const today = new Date();
    const next30Days = new Date();
    next30Days.setDate(today.getDate() + 30);

    return this.contractRepository
      .createQueryBuilder('contract')
      .innerJoin('contract.room', 'room')
      .innerJoin('room.apartment', 'apartment')
      .where('apartment.id = :apartmentId', { apartmentId })
      .andWhere('contract.status = :status', {
        status: ContractStatus.ACTIVE,
      })
      .andWhere('contract.endDate BETWEEN :today AND :next30Days', {
        today,
        next30Days,
      })
      .getCount();
  }
  private async getTotalCashflowTimeRangeByType(
    apartmentId: number,
    type: CashFlowType,
    fromMonth: number,
    fromYear: number,
    toMonth: number,
    toYear: number,
  ): Promise<number> {
    const result = await this.cashFlowRepository
      .createQueryBuilder('cf')
      .select('SUM(cf.amount)', 'total')
      .where('cf.apartment_id = :apartmentId', { apartmentId })
      .andWhere('cf.type = :type', { type })
      .andWhere(
        `(
        YEAR(cf.flowDate) > :fromYear
        OR (YEAR(cf.flowDate) = :fromYear AND MONTH(cf.flowDate) >= :fromMonth)
      )`,
        { fromYear, fromMonth },
      )
      .andWhere(
        `(
        YEAR(cf.flowDate) < :toYear
        OR (YEAR(cf.flowDate) = :toYear AND MONTH(cf.flowDate) <= :toMonth)
      )`,
        { toYear, toMonth },
      )
      .getRawOne();

    return Number(result?.total ?? 0);
  }

  private generateMonthRange(
    fromMonth: number,
    fromYear: number,
    toMonth: number,
    toYear: number,
  ): ChartMonth[] {
    const result: ChartMonth[] = [];
    const current = new Date(fromYear, fromMonth - 1, 1);
    const end = new Date(toYear, toMonth - 1, 1);

    while (current <= end) {
      const month = current.getMonth() + 1;
      result.push({
        year: current.getFullYear(),
        month,
        label: `T${month}`,
      });
      current.setMonth(current.getMonth() + 1);
    }

    return result;
  }

  private mapUtilityReadingChart(
    months: { year: number; month: number; label: string }[],
    raw: any[],
  ) {
    const services = Array.from(
      new Map(
        raw.map((r) => [
          `${r.serviceName}-${r.unit}`,
          { name: r.serviceName, unit: r.unit },
        ]),
      ).values(),
    );

    const dataMap = new Map<string, number>();
    for (const r of raw) {
      dataMap.set(
        `${r.year}-${r.month}-${r.serviceName}-${r.unit}`,
        Number(r.total),
      );
    }

    return months.map((m) => ({
      month: m.label,
      services: services.map((s) => ({
        name: s.name,
        unit: s.unit,
        total: dataMap.get(`${m.year}-${m.month}-${s.name}-${s.unit}`) ?? 0,
      })),
    }));
  }
  private async sumBillPaidInRange(
    apartmentId: number,
    fromMonth: number,
    fromYear: number,
    toMonth: number,
    toYear: number,
  ): Promise<number> {
    const result = await this.billRepository
      .createQueryBuilder('bill')
      .select('SUM(bill.paidAmount)', 'total')
      .innerJoin('bill.room', 'room')
      .innerJoin('room.apartment', 'apartment')
      .where('apartment.id = :apartmentId', { apartmentId })
      .andWhere(
        `(bill.year > :fromYear OR (bill.year = :fromYear AND bill.month >= :fromMonth))`,
        { fromYear, fromMonth },
      )
      .andWhere(
        `(bill.year < :toYear OR (bill.year = :toYear AND bill.month <= :toMonth))`,
        { toYear, toMonth },
      )
      .getRawOne();

    return Number(result?.total ?? 0);
  }
}
