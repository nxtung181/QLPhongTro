import {
  ForbiddenException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room, RoomStatus } from './room.entity';
import { RoomRes, CreateRoomDto } from './room.dto';
import { Apartment } from '../apartment/apartment.entity';
import { ContractStatus } from '../contract/entities/contract.entity';

@Injectable()
export class RoomService {
  constructor(
    @InjectRepository(Room)
    private readonly roomRepository: Repository<Room>,
  ) { }

  async create(
    landlordId: number,
    createData: CreateRoomDto,
  ): Promise<RoomRes> {
    const {
      name,
      price,
      area,
      floor,
      maxOccupancy,
      status,
      note,
      apartmentId,
    } = createData;
    const apartment = await this.roomRepository.manager.findOne(Apartment, {
      where: { id: apartmentId, landlord: { id: landlordId } },
    });

    if (!apartment) {
      throw new ForbiddenException('Bạn không sở hữu tòa nhà này');
    }
    const room = this.roomRepository.create({
      name,
      price,
      area,
      maxOccupancy: maxOccupancy,
      floor,
      note,
      status,
      apartment: { id: apartmentId },
    });
    const newRoom = await this.roomRepository.save(room);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'SUCCESS',
      data: newRoom,
    };
  }

  async findOne(id: number): Promise<Room> {
    const room = await this.roomRepository.findOne({ where: { id } });
    if (!room) throw new NotFoundException('Không tìm thấy phòng');
    return room;
  }

  private buildRoomWithRelationQB() {
    return this.roomRepository
      .createQueryBuilder('room')
      .innerJoinAndSelect(
        'room.contracts',
        'contract',
        'contract.status = :contractStatus',
        { contractStatus: ContractStatus.ACTIVE },
      )
      .leftJoinAndSelect('contract.contractTenants', 'contractTenant')
      .leftJoinAndSelect('contractTenant.tenant', 'tenant')
      .leftJoinAndSelect('room.roomServices', 'roomService')
      .leftJoinAndSelect('roomService.service', 'service')
      .leftJoinAndSelect('room.bills', 'bill')
      .andWhere('room.status = :roomStatus', {
        roomStatus: RoomStatus.OCCUPIED,
      });
  }


  async getRoomWithRelation(roomId: number): Promise<any> {
    return this.buildRoomWithRelationQB()
      .andWhere('room.id = :roomId', { roomId })
      .getOne();
  }

  async getListRoomsWithRelation(
    apartmentId: number,
    roomIds?: number[],
  ): Promise<any[]> {
    const qb = this.buildRoomWithRelationQB()
      .andWhere('room.apartmentId = :apartmentId', { apartmentId });

    if (roomIds?.length) {
      qb.andWhere('room.id IN (:...roomIds)', { roomIds });
    }

    return qb.getMany();
  }

  async getRoomsInApartment(apartmentId: number, landlordId: number): Promise<any> {
    return this.roomRepository
      .createQueryBuilder('room')
      .innerJoin('room.apartment', 'apartment')
      .innerJoin('apartment.landlord', 'landlord')
      .where('apartment.id = :apartmentId', { apartmentId })
      .andWhere('landlord.id = :landlordId', { landlordId })
      // .andWhere('room.status = :status', { status: RoomStatus.OCCUPIED })
      .getMany();
  }

  async findRoomsByApartment(
    landlordId: number,
    apartmentId: number,
  ): Promise<RoomRes> {
    const apartment = await this.roomRepository.manager.findOne(Apartment, {
      where: { id: apartmentId, landlord: { id: landlordId } },
    });

    if (!apartment) {
      throw new ForbiddenException('You do not own this apartment');
    }

    const rawRooms = await this.roomRepository
      .createQueryBuilder('room')
      .leftJoin('room.apartment', 'apartment')
      .leftJoin(
        'contract',
        'c',
        `c.room_id = room.id AND c.status IN ('active', 'reserved')`,
      )
      .leftJoin(
        'contract_tenant',
        'ct_main',
        `ct_main.contract_id = c.id AND ct_main.is_main = 1`,
      )
      .leftJoin('tenant', 't', 't.id = ct_main.id')
      .leftJoin(
        'contract_tenant',
        'ct',
        `ct.contract_id = c.id AND ct.status IN ('active', 'reserved')`,
      )
      .leftJoin(
        (qb) =>
          qb
            .select('b.room_id', 'room_id')
            .addSelect('SUM(b.total_amount - b.paid_amount)', 'debt')
            .from('bill', 'b')
            .where(`b.status IN ('issued', 'partial', 'overdue')`)
            .groupBy('b.room_id'),
        'bill_debt',
        'bill_debt.room_id = room.id',
      )
      .select([
        'room.id AS id',
        'room.name AS name',
        'room.floor AS floor',
        'room.area AS area',
        'room.note AS note',
        'room.status AS status',
        'room.maxOccupancy AS maxOccupancy',
        'room.price AS defaultPrice',
        'MAX(CASE WHEN c.status = "active" THEN c.rental_price ELSE 0 END) AS activePrice',
        'MAX(CASE WHEN c.status = "reserved" THEN c.rental_price ELSE 0 END) AS reservedPrice',
        't.name AS tenant',
        'COUNT(ct.id) AS stayingPeople',
        'bill_debt.debt AS debt'
      ])
      .where('apartment.id = :apartmentId', { apartmentId })
      .groupBy('room.id')
      .addGroupBy('t.name')
      .addGroupBy('bill_debt.debt')
      .getRawMany();

    const rooms = rawRooms.map((r) => ({
      id: r.id,
      name: r.name,
      floor: r.floor,
      area: r.area,
      note: r.note,
      status: r.status,
      maxOccupancy: r.maxOccupancy,
      price:
        Number(r.activePrice) ||
        Number(r.reservedPrice) ||
        Number(r.defaultPrice),
      tenant: r.tenant,
      stayingPeople: Number(r.stayingPeople),
      debt: Number(r.debt),
    }));

    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: rooms,
    };
  }

  async update(
    id: number,
    landlordId: number,
    updateData: Partial<Room>,
  ): Promise<RoomRes> {
    await this.checkRoomBelongOwner(id, landlordId);
    await this.roomRepository.update(id, updateData);
    const updatedRoom = await this.roomRepository.findOne({
      where: { id },
    });
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: updatedRoom,
    };
  }

  async delete(id: number, landlordId: number): Promise<RoomRes> {
    const room = await this.checkRoomBelongOwner(id, landlordId);
    await this.roomRepository.remove(room);
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: true,
    };
  }

  async checkRoomBelongOwner(
    roomId: number,
    landlordId: number,
  ): Promise<Room> {
    const room = await this.roomRepository.findOne({
      where: { id: roomId },
      relations: ['apartment', 'apartment.landlord'],
    });
    if (!room) {
      throw new NotFoundException('Room not found');
    }

    if (room.apartment.landlord.id !== landlordId) {
      throw new ForbiddenException('You are not the owner of this apartment');
    }
    return room;
  }
}
