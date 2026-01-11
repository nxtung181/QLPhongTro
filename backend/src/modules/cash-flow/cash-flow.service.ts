import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CashFlow } from './cash-flow.entity';
import { Apartment } from '../apartment/apartment.entity';
import { CreateCashFlowDto, UpdateCashFlowDto } from './cash-flow.dto';
import { ApartmentService } from '../apartment/apartment.service';

@Injectable()
export class CashFlowService {
  constructor(
    @InjectRepository(CashFlow)
    private readonly cashFlowRepository: Repository<CashFlow>,

    private readonly apartmentService: ApartmentService,
  ) {}

  async create(landlordId: number, dto: CreateCashFlowDto): Promise<CashFlow> {
    const apartment = await this.apartmentService.findOne(dto.apartmentId, landlordId)
    if (!apartment) {
      throw new ForbiddenException('You do not own this apartment');
    }

    const cashFlow = this.cashFlowRepository.create({
      type: dto.type,
      category: dto.category,
      amount: dto.amount,
      flowDate: dto.flowDate,
      note: dto.note,
      apartment,
    });

    return this.cashFlowRepository.save(cashFlow);
  }


  async findByApartment(
    landlordId: number,
    apartmentId: number,
    month?: number,
    year?: number,
  ): Promise<CashFlow[]> {
    const qb = this.cashFlowRepository
      .createQueryBuilder('cf')
      .innerJoin('cf.apartment', 'apartment')
      .where('apartment.id = :apartmentId', { apartmentId })
      .andWhere('apartment.landlord_id = :landlordId', { landlordId });

    if (month && year) {
      const fromDate = new Date(year, month - 1, 1);
      const toDate = new Date(year, month, 1);

      qb.andWhere('cf.flowDate >= :fromDate', { fromDate }).andWhere(
        'cf.flowDate < :toDate',
        { toDate },
      );
    }

    return qb.orderBy('cf.flowDate', 'DESC').getMany();
  }

  async findOne(landlordId: number, id: number): Promise<CashFlow> {
    const cashFlow = await this.cashFlowRepository.findOne({
      where: {
        id,
        apartment: {
          landlord: { id: landlordId },
        },
      },
    });

    if (!cashFlow) {
      throw new NotFoundException('Cash flow not found');
    }

    return cashFlow;
  }

  async update(
    landlordId: number,
    id: number,
    dto: UpdateCashFlowDto,
  ): Promise<CashFlow> {
    const cashFlow = await this.findOne(landlordId, id);

    Object.assign(cashFlow, dto);
    return this.cashFlowRepository.save(cashFlow);
  }

  async remove(landlordId: number, id: number): Promise<void> {
    const cashFlow = await this.findOne(landlordId, id);
    await this.cashFlowRepository.remove(cashFlow);
  }
}
