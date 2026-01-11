import { In, Repository } from 'typeorm';
import { Vehicle } from './vehicle.entity';
import {
  ContractTenant,
  TenantStatus,
} from '../contract/entities/contract-tenant.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateVehicleDto, UpdateVehicleDto } from './vehicle.dto';
import { Tenant } from '../tenant/tenant.entity';

@Injectable()
export class VehicleService {
  constructor(
    @InjectRepository(Vehicle)
    private vehicleRepo: Repository<Vehicle>,
    @InjectRepository(Tenant)
    private tenantRepo: Repository<Tenant>,
  ) {}

  async create(dto: CreateVehicleDto) {
    const ct = await this.tenantRepo.findOne({
      where: { id: dto.contractTenantId },
    });
    if (!ct) throw new NotFoundException('Contract tenant not found');

    const vehicle = this.vehicleRepo.create({
      ...dto,
      tenant: ct,
    });

    return this.vehicleRepo.save(vehicle);
  }

  async findByApartment(apartmentId: number) {
    const vehicles = await this.vehicleRepo
      .createQueryBuilder('vehicle')
      .innerJoin('vehicle.tenant', 'tenant')
      .innerJoin(
        'tenant.contractTenants',
        'ct'
      )
      .innerJoin('ct.contract', 'contract')
      .innerJoin('contract.room', 'room')
      .innerJoin('room.apartment', 'apartment')
      .where('apartment.id = :apartmentId', { apartmentId })
      .select([
        'vehicle.id AS id',
        'vehicle.plate_number AS plateNumber',
        'vehicle.type AS type',
        'vehicle.color AS color',

        'ct.id AS contractTenantId',
        'tenant.name AS tenantName',
        'room.name AS roomName',
      ])
      .getRawMany();

    return vehicles.map((v) => ({
      id: v.id,
      plateNumber: v.plateNumber,
      type: v.type,
      color: v.color,
      contractTenantId: v.contractTenantId,
      tenantName: v.tenantName,
      roomName: v.roomName,
    }));
  }

  async findByTenantId(tenantId: number) {
    return await this.vehicleRepo.find({
      relations: ['tenant'],
      where: { tenant: { id: tenantId }},
    });
  }

  async findOne(id: number) {
    return this.vehicleRepo.findOne({ where: { id } });
  }

  async update(id: number, dto: UpdateVehicleDto) {
    const { contractTenantId, ...rest } = dto;
    const updateData: any = { ...rest };
    if (contractTenantId) {
      updateData.contractTenant = { id: contractTenantId };
    }
    await this.vehicleRepo.update(id, updateData);
    return true;
  }

  async remove(id: number) {
    const res = await this.vehicleRepo.delete(id);
    if (res.affected === 0) {
      throw new NotFoundException('Không tìm thấy bản ghi phù hợp');
    }
    return true;
  }
}
