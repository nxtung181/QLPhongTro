import {
  BadRequestException,
  ForbiddenException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { RoomService, Service, ServiceUnit, Status } from './service.entity';
import {
  CreateServiceRentalDto,
  CreateServiceRoomDto,
  DataRoomServiceFromContract,
  DeleteRoomServiceIds,
  RoomServiceRes,
  ServiceRentalRes,
  UpdateRoomServiceArrayDto,
} from './service.dto';
import { ApartmentService } from '../apartment/apartment.service';

@Injectable()
export class ServiceRentalService {
  constructor(
    @InjectRepository(Service)
    private readonly serviceRentalRepository: Repository<Service>,

    @InjectRepository(RoomService)
    private readonly roomServiceRepository: Repository<RoomService>,

    private readonly apartmentService: ApartmentService,
  ) { }

  async create(
    landlordId: number,
    createData: CreateServiceRentalDto,
  ): Promise<ServiceRentalRes> {
    await this.apartmentService.findOne(createData.apartmentId, landlordId);
    const apartment = this.serviceRentalRepository.create({
      name: createData.name,
      unit: createData.unit,
      note: createData.note,
      isUtilityReading: createData.isUtilityReading || false,
      apartment: { id: createData.apartmentId },
    });
    const newServiceRental = await this.serviceRentalRepository.save(apartment);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'SUCCESS',
      data: newServiceRental,
    };
  }

  async getAllServiceRentalByApartmentId(
    landlordId: number,
    apartmentId: number,
  ): Promise<ServiceRentalRes> {
    await this.apartmentService.findOne(apartmentId, landlordId);

    const services = await this.serviceRentalRepository.find({
      where: {
        apartment: { id: apartmentId },
      },
    });
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: services,
    };
  }

  async update(
    landlordId: number,
    serviceId: number,
    updateData: Partial<Service>,
  ): Promise<ServiceRentalRes> {
    await this.checkServiceBelongApartment(serviceId, landlordId);
    await this.serviceRentalRepository.update(serviceId, updateData);
    const updatedService = await this.serviceRentalRepository.findOne({
      where: { id: serviceId },
    });
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: updatedService,
    };
  }

  async delete(
    serviceId: number,
    landlordId: number,
  ): Promise<ServiceRentalRes> {
    const service = await this.checkServiceBelongApartment(
      serviceId,
      landlordId,
    );
    await this.serviceRentalRepository.remove(service);
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: true,
    };
  }

  async applyServiceToRooms(
    landlordId: number,
    serviceId: number,
    dto: CreateServiceRoomDto,
  ) {
    await this.checkServiceBelongApartment(serviceId, landlordId);
    const service = await this.serviceRentalRepository.findOne({
      where: { id: serviceId },
    });
    if (!service) throw new NotFoundException('Service not found');

    const results = await Promise.all(
      dto.roomIds.map(async (roomId) => {
        const rs = this.roomServiceRepository.create({
          startDate: undefined,
          endDate: undefined,
          price: dto.price,
          status: Status.ACTIVE,
          room: {
            id: roomId,
          },
          service: {
            id: serviceId,
          },
        });
        return this.roomServiceRepository.save(rs);
      }),
    );

    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: results,
    };
  }

  async getAllRoomServicesByApartmentId(
    landlordId: number,
    apartmentId: number,
    status?: string,
  ): Promise<any> {
    const apartment = await this.apartmentService.getAllRoomsByApartmentId(
      apartmentId,
      landlordId,
    );

    if (!apartment.rooms.length)
      return { statusCode: HttpStatus.OK, message: 'SUCCESS', data: [] };

    const roomIds = apartment.rooms.map((r) => r.id);

    const roomServices = await this.roomServiceRepository.find({
      where: {
        room: { id: In(roomIds) },
        status: status ? status.toLowerCase() : Status.ACTIVE,
      },
      relations: ['room', 'service'],
    });

    const result = apartment.rooms.map((room) => {
      const assignedServices = roomServices
        .filter((rs) => rs.room.id === room.id)
        .map((rs) => ({
          roomServiceId: rs.id,
          serviceId: rs.service.id,
          name: rs.service.name,
          price: Number(rs.price),
          unit: rs.service.unit,
          status: rs.status,
          startDate: rs.startDate,
          endDate: rs.endDate,
        }));

      return {
        roomId: room.id,
        roomName: room.name,
        roomServices: assignedServices,
      };
    });

    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: result,
    };
  }

  async deleteRoomServiceByIds(
    landlordId: number,
    roomId: number,
  ): Promise<any> {
    const result = await this.roomServiceRepository.delete({
      room: { id: roomId },
    });
    if (!result.affected || result.affected === 0) {
      throw new NotFoundException('No room services found for that roomId');
    }
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: true,
    };
  }

  async updateRoomServiceByIds(
    landlordId: number,
    updateData: UpdateRoomServiceArrayDto,
  ): Promise<any> {
    await this.apartmentService.findOne(updateData.apartmentId, landlordId);
    const { roomId } = updateData;
    const roomServices = await this.roomServiceRepository.find({
      where: {
        room: { id: roomId },
        status: Status.ACTIVE,
      },
      select: ['id'],
    });
    const existingIds = roomServices.map((rs) => rs.id);
    const incomingIds = updateData.services
      .filter((s) => s.roomServiceId)
      .map((s) => s.roomServiceId);
    const idsToDelete = existingIds.filter((id) => !incomingIds.includes(id));
    if (idsToDelete.length > 0) {
      await this.roomServiceRepository.delete(idsToDelete);
    }
    const result: RoomServiceRes[] = [];
    for (const item of updateData.services) {
      let savedService;
      if (item.roomServiceId) {
        await this.roomServiceRepository.update(item.roomServiceId, {
          price: item.price,
        });

        savedService = {
          roomServiceId: item.roomServiceId,
          serviceId: item.serviceId,
          price: item.price,
        };
      } else {
        const service = await this.roomServiceRepository.findOne({
          where: {
            service: { id: item.serviceId },
            room: { id: updateData.roomId },
            status: Status.ACTIVE,
          },
        });
        if (service) {
          throw new BadRequestException('Vui lòng truyền roomServiceId');
        }
        const newRoomService = this.roomServiceRepository.create({
          startDate: undefined,
          endDate: undefined,
          price: item.price,
          status: Status.ACTIVE,
          room: { id: updateData.roomId },
          service: { id: item.serviceId },
        });

        const saved = await this.roomServiceRepository.save(newRoomService);
        savedService = {
          roomServiceId: saved.id,
          serviceId: item.serviceId,
          price: saved.price,
        };
      }

      result.push(savedService);
    }

    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: result,
    };
  }

  async getServicesByisUtilityReading(
    roomId: number,
  ): Promise<ServiceRentalRes> {
    const services = await this.roomServiceRepository
      .createQueryBuilder('rs')
      .innerJoin('rs.service', 's')
      .leftJoin(
        (qb) =>
          qb
            .select('ur2.room_service_id', 'roomServiceId')
            .addSelect('MAX(ur2.recorded_at)', 'latestRecordedAt')
            .from('utility_reading', 'ur2')
            .groupBy('ur2.room_service_id'),
        'latest',
        'latest.roomServiceId = rs.id',
      )
      .leftJoin(
        'utility_reading',
        'ur',
        'ur.room_service_id = rs.id AND ur.recorded_at = latest.latestRecordedAt',
      )
      .where('rs.room_id = :roomId', { roomId })
      .andWhere('s.isUtilityReading = true')
      .andWhere('rs.status = :status', { status: 'active' })
      .select([
        'rs.id AS roomServiceId',
        's.name AS serviceName',
        's.unit AS unit',
        'rs.price AS price',
        'ur.new_index AS oldIndex',
      ])
      .getRawMany();

    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: services,
    };
  }

  async createRoomServiceFromContract(data: DataRoomServiceFromContract) {
    const { roomId, services, startDate, endDate } = data;
    const result: RoomService[] = [];

    for (const s of services) {
      const existing = await this.roomServiceRepository.findOne({
        where: {
          room: { id: roomId },
          service: { id: s.serviceId },
          status: Status.ACTIVE,
        },
      });

      if (existing) {
        existing.status = Status.INACTIVE;
        const updated = await this.roomServiceRepository.save(existing);
        result.push(updated);
      }
      const newEntity = this.roomServiceRepository.create({
        room: { id: roomId },
        service: { id: s.serviceId },
        price: s.servicePrice,
        startDate,
        endDate,
        status: Status.ACTIVE,
      });
      const saved = await this.roomServiceRepository.save(newEntity);
      result.push(saved);
    }

    return true;
  }

  private async checkServiceBelongApartment(
    serviceId: number,
    landlordId: number,
  ): Promise<Service> {
    const service = await this.serviceRentalRepository.findOne({
      where: { id: serviceId },
      relations: ['apartment', 'apartment.landlord'],
    });
    if (!service) {
      throw new NotFoundException('Service not found');
    }

    if (service.apartment.landlord.id !== landlordId) {
      throw new ForbiddenException(
        'You are not the owner of this service and apartment',
      );
    }
    return service;
  }

  async checkExistingRoomService(roomServiceId: number): Promise<RoomService> {
    const roomService = await this.roomServiceRepository.findOne({
      where: { id: roomServiceId },
      relations: ['room', 'service'],
    });

    if (!roomService) {
      throw new NotFoundException('RoomService không tồn tại');
    }

    return roomService;
  }

  async updateRoomServiceFromContract(data: {
    roomId: number;
    services: { roomServiceId?: number; serviceId: number; price: number }[];
    startDate?: Date;
    endDate?: Date;
  }): Promise<RoomService[]> {
    const { roomId, services, startDate, endDate } = data;

    const existingRoomServices = await this.roomServiceRepository.find({
      where: { room: { id: roomId }, status: Status.ACTIVE },
    });

    const existingIds = existingRoomServices.map((rs) => rs.id);

    const incomingIds = services
      .filter((s) => s.roomServiceId)
      .map((s) => s.roomServiceId);

    const result: RoomService[] = [];

    for (const existing of existingRoomServices) {
      if (!incomingIds.includes(existing.id)) {
        existing.status = Status.INACTIVE;
        const updated = await this.roomServiceRepository.save(existing);
        result.push(updated);
      }
    }

    for (const item of services) {
      let savedItem: RoomService;

      if (item.roomServiceId) {
        const existing = await this.roomServiceRepository.findOne({
          where: { id: item.roomServiceId },
        });

        if (!existing) {
          throw new NotFoundException('roomServiceId không tồn tại');
        }

        existing.price = item.price;
        existing.startDate = startDate;
        existing.endDate = endDate;

        savedItem = await this.roomServiceRepository.save(existing);
      }

      else {
        const duplicate = await this.roomServiceRepository.findOne({
          where: {
            room: { id: roomId },
            service: { id: item.serviceId },
            status: Status.ACTIVE,
          },
        });

        if (duplicate) {
          throw new BadRequestException('Service đã tồn tại trong phòng, vui lòng truyền roomServiceId');
        }

        const newEntity = this.roomServiceRepository.create({
          room: { id: roomId },
          service: { id: item.serviceId },
          price: item.price,
          startDate,
          endDate,
          status: Status.ACTIVE,
        });

        savedItem = await this.roomServiceRepository.save(newEntity);
      }

      result.push(savedItem);
    }

    return result;
  }

  async getAllUnit(): Promise<string[]> {
    return Object.values(ServiceUnit);
  }

}
