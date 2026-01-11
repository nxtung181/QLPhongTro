import {
  BadRequestException,
  ConflictException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, Repository } from 'typeorm';
import { UtilityReading } from './utilityReading.entity';
import {
  CreateUtilityReadingDto,
  UtilityReadingRes,
} from './utilityReading.dto';
import { ServiceRentalService } from '../rental-service/service.repo';
import { Contract } from '../contract/entities/contract.entity';
import { RoomService } from '../rental-service/service.entity';
import { clampMonthRange } from 'src/helpers/clampMothRange';

@Injectable()
export class UtilityReadingService {
  constructor(
    @InjectRepository(UtilityReading)
    private readonly utilityReadingRepository: Repository<UtilityReading>,

    @InjectRepository(Contract)
    private readonly contractRepository: Repository<Contract>,

    @InjectRepository(RoomService)
    private readonly roomServiceRepository: Repository<RoomService>,

    private readonly serviceRentalSer: ServiceRentalService,
  ) {}
  async getRoomReadings(
    month: number,
    year: number,
    apartmentId: number,
  ): Promise<UtilityReadingRes> {
    const readingsQuery = await this.utilityReadingRepository
      .createQueryBuilder('ur')
      .leftJoinAndSelect('ur.roomService', 'rs')
      .leftJoinAndSelect('rs.room', 'room')
      .leftJoinAndSelect('rs.service', 'service')
      .leftJoin('room.apartment', 'ap')
      .where('ur.month = :month', { month })
      .andWhere('ur.year = :year', { year })
      .andWhere('ap.id = :apartmentId', { apartmentId })
      .orderBy('room.id', 'ASC')
      .getMany();

    const grouped = new Map();

    readingsQuery.forEach((ur) => {
      const roomId = ur.roomService.room.id;
      const roomName = ur.roomService.room.name;
      const service = ur.roomService.service;

      if (!grouped.has(roomId)) {
        grouped.set(roomId, {
          roomId,
          roomName,
          month,
          year,
          readings: [],
        });
      }

      grouped.get(roomId).readings.push({
        id: ur.id,
        name: service.name,
        price: Number(ur.pricePerUnit ?? ur.roomService.price),
        unit: service.unit,
        oldIndex: ur.oldIndex,
        newIndex: ur.newIndex,
        totalPrice:
          ur.newIndex && ur.oldIndex
            ? (ur.newIndex - ur.oldIndex) *
              Number(ur.pricePerUnit ?? ur.roomService.price)
            : 0,
      });
    });

    return {
      statusCode: HttpStatus.OK,
      message: 'Lấy danh sách bản ghi thành công',
      data: Array.from(grouped.values()),
    };
  }

  async getReadingsByContractId(
    month: number,
    year: number,
    contractId: number,
  ) {
    const contract = await this.contractRepository.findOne({
      where: { id: contractId },
      relations: ['room'],
    });
    if (!contract) throw new NotFoundException('Không tìm thấy hợp đồng');

    const roomId = contract.room.id;

    const start = new Date(contract.startDate);
    const end = new Date(contract.endDate);

    const queryDate = new Date(year, month - 1, 1);
    if (
      queryDate < new Date(start.getFullYear(), start.getMonth(), 1) ||
      queryDate > new Date(end.getFullYear(), end.getMonth(), 1)
    ) {
      throw new BadRequestException('Tháng này nằm ngoài phạm vi hợp đồng');
    }
    const roomServices = await this.roomServiceRepository.find({
      where: { room: { id: roomId } },
    });

    if (!roomServices.length) return [];

    const roomServiceIds = roomServices.map((rs) => rs.id);
    const readings = await this.utilityReadingRepository.find({
      where: {
        roomService: { id: In(roomServiceIds) },
        month,
        year,
      },
      relations: ['roomService', 'roomService.service'],
      order: { roomService: { id: 'ASC' } },
    });

    return readings.map((r) => ({
      id: r.id,
      serviceName: r.roomService.service.name,
      month: r.month,
      year: r.year,
      oldIndex: r.oldIndex,
      newIndex: r.newIndex,
      pricePerUnit: r.pricePerUnit,
      totalPrice: (r.newIndex - r.oldIndex) * r.pricePerUnit,
      recordedAt: r.recordedAt.toISOString().split('T')[0],
    }));
  }

  async getReadingsByContractIdRange(
    fromMonth: number,
    fromYear: number,
    toMonth: number,
    toYear: number,
    contractId: number,
  ) {
    const contract = await this.contractRepository.findOne({
      where: { id: contractId },
      relations: ['room'],
    });

    if (!contract) {
      throw new NotFoundException('Không tìm thấy hợp đồng');
    }

    const range = clampMonthRange({
      fromMonth,
      fromYear,
      toMonth,
      toYear,
      contractStart: new Date(contract.startDate),
      contractEnd: new Date(contract.endDate),
    });

    if (!range) {
      return [];
    }
    const roomServices = await this.roomServiceRepository.find({
      where: { room: { id: contract.room.id } },
    });
    if (!roomServices.length) {
      return [];
    }

    const roomServiceIds = roomServices.map((rs) => rs.id);

    const readings = await this.utilityReadingRepository
      .createQueryBuilder('ur')
      .leftJoinAndSelect('ur.roomService', 'rs')
      .leftJoinAndSelect('rs.service', 's')
      .where('rs.id IN (:...roomServiceIds)', { roomServiceIds })
      .andWhere('(ur.year * 100 + ur.month) BETWEEN :from AND :to', {
        from: range.fromValue,
        to: range.toValue,
      })
      .orderBy('ur.year', 'ASC')
      .addOrderBy('ur.month', 'ASC')
      .addOrderBy('rs.id', 'ASC')
      .getMany();

    const grouped = new Map<
      string,
      {
        year: number;
        month: number;
        services: any[];
      }
    >();

    for (const r of readings) {
      const key = `${r.year}-${r.month}`;

      if (!grouped.has(key)) {
        grouped.set(key, {
          year: r.year,
          month: r.month,
          services: [],
        });
      }

      grouped.get(key)!.services.push({
        id: r.id,
        serviceId: r.roomService.service.id,
        serviceName: r.roomService.service.name,
        oldIndex: r.oldIndex,
        newIndex: r.newIndex,
        usage: r.newIndex - r.oldIndex,
        pricePerUnit: r.pricePerUnit,
        totalPrice: (r.newIndex - r.oldIndex) * r.pricePerUnit,
        recordedAt: r.recordedAt.toISOString().split('T')[0],
      });
    }

    return Array.from(grouped.values());
  }

  async getRoomServiceReadings(
    roomServiceIds: number[],
    month: number,
    year: number,
  ): Promise<any[]> {
    if (!roomServiceIds || roomServiceIds.length === 0) {
      return [];
    }

    const readings = await this.utilityReadingRepository.find({
      where: {
        roomService: { id: In(roomServiceIds) },
        month,
        year,
      },
      relations: ['roomService', 'roomService.service'],
    });

    const result = readings.map((reading) => ({
      id: reading.roomService.id,
      name: reading.roomService.service.name,
      unit: reading.roomService.service.unit,
      price: reading.roomService.price,
      isUtilityReading: true,
      old: reading.oldIndex,
      new: reading.newIndex,
    }));

    return result;
  }

  async createReading(dto: CreateUtilityReadingDto) {
    const { roomServiceId, month, year, oldIndex, newIndex, pricePerUnit } =
      dto;
    const roomService =
      await this.serviceRentalSer.checkExistingRoomService(roomServiceId);
    const existed = await this.utilityReadingRepository.findOne({
      where: { month, year, roomService: { id: roomServiceId } },
    });

    if (existed) {
      throw new BadRequestException('Tháng này đã được ghi chỉ số');
    }
    if (newIndex < oldIndex) {
      throw new BadRequestException('newIndex không được nhỏ hơn oldIndex');
    }
    const reading = this.utilityReadingRepository.create({
      month,
      year,
      oldIndex,
      newIndex,
      pricePerUnit: pricePerUnit ?? Number(roomService.price),
      roomService,
    });
    await this.utilityReadingRepository.save(reading);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Tạo bản ghi số thành công',
      data: reading.id,
    };
  }

  async updateReading(
    id: number,
    updateData: Partial<UtilityReading>,
  ): Promise<UtilityReadingRes> {
    const reading = await this.utilityReadingRepository.findOne({
      where: { id },
      relations: ['roomService'],
    });
    if (!reading) {
      throw new NotFoundException('Bản ghi chỉ số không tồn tại');
    }
    await this.utilityReadingRepository.update(id, updateData);

    return {
      statusCode: HttpStatus.OK,
      message: 'Cập nhật thành công',
      data: true,
    };
  }
  async deleteReading(id: number): Promise<UtilityReadingRes> {
    const reading = await this.utilityReadingRepository.findOne({
      where: { id },
    });

    if (!reading) {
      throw new NotFoundException('Bản ghi chỉ số không tồn tại');
    }

    await this.utilityReadingRepository.remove(reading);

    return {
      statusCode: HttpStatus.OK,
      message: 'Xóa bản ghi chỉ số thành công',
      data: true,
    };
  }
  
  async upsertInitialReading(
    manager: EntityManager,
    dto: {
      roomId: number,
      serviceId: number,
      roomServiceId: number;
      month: number;
      year: number;
      initialIndex: number;
      pricePerUnit?: number;
    },
  ) {
    const { roomId, serviceId, roomServiceId, month, year, initialIndex, pricePerUnit } = dto;

    const existed = await manager.findOne(UtilityReading, {
      where: {
        roomService: { room: {id: roomId}, service: {id: serviceId}},
        month,
        year,
      },
    });

    if (existed && existed.newIndex !== null) {
      throw new BadRequestException(
        'Không thể chỉnh sửa chỉ số vì đã phát sinh kỳ sử dụng',
      );
    }

    const roomService =
      await this.serviceRentalSer.checkExistingRoomService(roomServiceId);

    if (existed) {
      existed.oldIndex = initialIndex;
      existed.pricePerUnit = pricePerUnit ?? Number(roomService.price);
      return manager.save(existed);
    }

    const reading = manager.create(UtilityReading, {
      roomService: { id: roomService.id },
      month,
      year,
      oldIndex: initialIndex,
      newIndex: undefined,
      pricePerUnit: pricePerUnit ?? Number(roomService.price),
    });

    return manager.save(reading);
  }
}
