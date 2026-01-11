import {
  BadRequestException,
  HttpStatus,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, QueryRunner, Repository } from 'typeorm';
import {
  Contract,
  ContractStatus,
  ContractType,
} from '../entities/contract.entity';
import { ContractRes, CreateDTO, UpdateDto } from '../contract.dto';
import { RoomService } from 'src/modules/room/room.service';
import { ServiceRentalService } from 'src/modules/rental-service/service.repo';
import {
  ContractTenant,
  TenantStatus,
} from '../entities/contract-tenant.entity';
import { Room, RoomStatus } from 'src/modules/room/room.entity';
import { Tenant } from 'src/modules/tenant/tenant.entity';
import { UtilityReadingService } from 'src/modules/utility-reading/utilityReading.service';
import { Template } from 'src/modules/template/template.entity';

@Injectable()
export class ContractService {
  constructor(
    @InjectRepository(Contract)
    private readonly contractRepository: Repository<Contract>,

    @InjectRepository(ContractTenant)
    private readonly contractTenantRepository: Repository<ContractTenant>,

    private dataSource: DataSource,

    private readonly roomService: RoomService,
    private readonly utilityReadingService: UtilityReadingService,

    private retalSerivce: ServiceRentalService,
  ) {}

  private validateRepresentative(representative: CreateDTO['representative']) {
    if (!representative) {
      throw new BadRequestException('REPRESENTATIVE_REQUIRED');
    }
  }

  private async ensureNoActiveContract(roomId: number) {
    const existing = await this.contractRepository.findOne({
      where: {
        room: { id: roomId },
        status: ContractStatus.ACTIVE,
      },
    });

    if (existing) {
      throw new BadRequestException('ROOM_ALREADY_HAS_ACTIVE_CONTRACT');
    }
  }
  private async handleRoomServices(
    queryRunner: QueryRunner,
    roomId: number,
    services: any[],
    startDate: Date,
    endDate: Date,
  ) {
    const roomServices = await this.retalSerivce.updateRoomServiceFromContract({
      roomId,
      services: services.map((s) => ({
        serviceId: s.serviceId,
        price: s.servicePrice,
      })),
      startDate,
      endDate,
    });

    const date = new Date(startDate);
    const month = date.getMonth() + 1;
    const year = date.getFullYear();

    for (const service of services) {
      if (service.initialIndex == null) continue;

      const roomService = roomServices.find(
        (rs) => rs.service?.id === service.serviceId,
      );
      if (!roomService) continue;
      await this.utilityReadingService.upsertInitialReading(
        queryRunner.manager,
        {
          roomId,
          serviceId: service.serviceId,
          roomServiceId: roomService.id,
          month,
          year,
          initialIndex: service.initialIndex,
          pricePerUnit: roomService.price,
        },
      );
    }
  }
  private async createMainTenant(
    queryRunner: QueryRunner,
    contract: Contract,
    representative: any,
    startDate: Date,
    isFuture: boolean,
  ) {
    const contractTenant = queryRunner.manager.create(ContractTenant, {
      contract,
      isMain: true,
      joinedAt: startDate.toISOString().split('T')[0],
      status: isFuture ? TenantStatus.RESERVED : TenantStatus.ACTIVE,
    });

    const tenant = await queryRunner.manager.save(Tenant, {
      contractTenant,
      name: representative.name,
      phone: representative.phone,
      email: representative.email ?? null,
      citizenId: representative.citizenId,
    });

    contractTenant.tenant = tenant;
    await queryRunner.manager.save(contractTenant);

    return tenant;
  }
  private async updateRoomStatus(
    queryRunner: QueryRunner,
    room: Room,
    isFuture: boolean,
  ) {
    room.status = isFuture ? RoomStatus.RESERVED : RoomStatus.OCCUPIED;
    await queryRunner.manager.save(room);
  }

  private async createContract(
    queryRunner: QueryRunner,
    room: Room,
    data: CreateDTO,
    isFuture: boolean,
  ) {
    const contract = queryRunner.manager.create(Contract);
    contract.room = room;
    contract.contractType = data.contractType ?? ContractType.FIXED;
    contract.startDate = data.startDate.toISOString().split('T')[0];
    contract.endDate = data.endDate.toISOString().split('T')[0];
    contract.rentPeriod = data.rentPeriod;
    contract.depositAmount = data.deposit;
    contract.rentalPrice = data.rentalPrice;
    contract.paymentPeriod = data.paymentPeriod ?? 1;
    contract.status = isFuture
      ? ContractStatus.RESERVED
      : ContractStatus.ACTIVE;
    contract.note = data.note;
    if (data.templateId) {
      contract.template = { id: data.templateId } as Template;
    }
    contract.dynamicData = data.dynamicData ?? {};

    return queryRunner.manager.save(contract);
  }

  async create(
    data: CreateDTO,
  ): Promise<{ contractId: number; mainTenantId: number }> {
    this.validateRepresentative(data.representative);

    const room = await this.roomService.findOne(data.roomId);
    await this.ensureNoActiveContract(data.roomId);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const now = new Date();
      const isFuture = now < new Date(data.startDate);

      if (data.services?.length) {
        await this.handleRoomServices(
          queryRunner,
          data.roomId,
          data.services,
          data.startDate,
          data.endDate,
        );
      }

      const contract = await this.createContract(
        queryRunner,
        room,
        data,
        isFuture,
      );

      const mainTenant = await this.createMainTenant(
        queryRunner,
        contract,
        data.representative,
        data.startDate,
        isFuture,
      );

      await this.updateRoomStatus(queryRunner, room, isFuture);

      await queryRunner.commitTransaction();

      return { contractId: contract.id, mainTenantId: mainTenant.id };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findContractsByApartment(
    landlordId: number,
    apartmentId: number,
  ): Promise<ContractRes> {
    try {
      const contracts = await this.contractRepository
        .createQueryBuilder('contract')
        .leftJoinAndSelect('contract.room', 'room')
        .leftJoinAndSelect('room.apartment', 'apartment')
        .leftJoinAndSelect('contract.contractTenants', 'contractTenant')
        .leftJoinAndSelect('contractTenant.tenant', 'tenant')
        .where('apartment.id = :apartmentId', { apartmentId })
        .andWhere('apartment.landlord_id = :landlordId', { landlordId })
        .andWhere('contract.deleted_at IS NULL')
        .getMany();

      const result = contracts.map((c) => {
        const mainTenant = c.contractTenants?.find((ct) => ct.isMain) || null;

        return {
          id: c.id,
          roomId: c.room?.id,
          roomName: c.room?.name,

          tenantId: mainTenant?.tenant?.id,
          tenantName: mainTenant?.tenant?.name,
          tenantPhone: mainTenant?.tenant?.phone,
          tenantCitizenId: mainTenant?.tenant?.citizenId,

          startDate: c.startDate,
          endDate: c.endDate,

          rentPeriod: c.rentPeriod,
          rentPrice: c.rentalPrice,
          deposit: c.depositAmount,
          contractType: c.contractType,
          status: c.status,
          note: c.note,
        };
      });

      return {
        statusCode: HttpStatus.OK,
        message: 'Lấy danh sách hợp đồng thành công',
        data: result,
      };
    } catch (error) {
      return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Đã xảy ra lỗi khi lấy danh sách hợp đồng',
        data: null,
      };
    }
  }

  async findByRoom(room: Room): Promise<Contract> {
    const contract = await this.contractRepository.findOne({
      where: {
        room: { id: room.id },
      },
      relations: ['contractTenants'],
    });
    if (!contract) throw new NotFoundException('NOT_FOUND_CONTRACT');
    return contract;
  }
  async updateContract(contractId: number, dto: UpdateDto): Promise<Contract> {
    const {
      roomId,
      services,
      mainTenantId,
      rentPeriod,
      contractType,
      startDate,
      endDate,
      deposit,
      rentalPrice,
      paymentPeriod,
      status,
      note,
    } = dto;
    const contractRepo = this.dataSource.getRepository(Contract);
    const tenantProfileRepo = this.dataSource.getRepository(Tenant);
    const roomRepo = this.dataSource.getRepository(Room);

    const contract = await contractRepo.findOne({
      where: { id: contractId },
      relations: ['contractTenants', 'contractTenants.tenant', 'room'],
    });
    if (!contract) throw new NotFoundException('Hợp đồng không tồn tại');

    const room = await roomRepo.findOne({ where: { id: roomId } });
    if (!room) throw new NotFoundException('Room not found');

    const mainTenant = await tenantProfileRepo.findOne({
      where: { id: mainTenantId },
    });
    if (!mainTenant) throw new NotFoundException('Tenant not found');

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      if (services && services.length > 0) {
        await this.retalSerivce.updateRoomServiceFromContract({
          roomId,
          services: services.map((s) => ({
            serviceId: s.serviceId,
            price: s.price,
          })),
          startDate,
          endDate,
        });
      }
      contract.room = room;
      contract.startDate = startDate.toISOString().split('T')[0];
      contract.endDate = endDate.toISOString().split('T')[0];
      contract.depositAmount = deposit;
      contract.rentalPrice = rentalPrice;
      ((contract.contractType = contractType),
        (contract.rentPeriod = rentPeriod));
      if (note) contract.note = note;

      await queryRunner.manager.save(contract);
      const contractTenants = contract.contractTenants || [];

      for (const ct of contractTenants) {
        ct.isMain = false;
        await queryRunner.manager.save(ct);
      }

      let mainContractTenant = contractTenants.find(
        (ct) => ct.tenant.id === mainTenant.id,
      );
      if (mainContractTenant) {
        mainContractTenant.isMain = true;
        mainContractTenant.joinedAt = contract.startDate;
        await queryRunner.manager.save(mainContractTenant);
      }
      await queryRunner.commitTransaction();
      return contract;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async renewContract(contractId: number): Promise<ContractRes> {
    const contract = await this.contractRepository.findOne({
      where: { id: contractId },
      relations: ['room'],
    });

    if (!contract) {
      throw new NotFoundException('CONTRACT_NOT_FOUND');
    }

    const checkActiveRoomContract = await this.contractRepository.findOne({
      where: { room: { id: contract.room.id }, status: ContractStatus.ACTIVE },
    });
    if (checkActiveRoomContract) {
      throw new BadRequestException('Phòng này đang có hợp đồng hiệu lực');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const oldEnd = new Date(contract.endDate);
      oldEnd.setMonth(oldEnd.getMonth() + contract.rentPeriod);
      const formatDate = oldEnd.toISOString().split('T')[0];
      contract.endDate = formatDate;
      contract.status = ContractStatus.ACTIVE;
      await queryRunner.manager.save(contract);
      if (contract.room) {
        contract.room.status = RoomStatus.OCCUPIED;
        await queryRunner.manager.save(contract.room);
      }
      await queryRunner.manager.update(
        ContractTenant,
        {
          contract: { id: contract.id },
          status: TenantStatus.EXPIRED,
        },
        {
          status: TenantStatus.ACTIVE,
        },
      );

      await queryRunner.commitTransaction();
      return {
        statusCode: HttpStatus.OK,
        message: 'SUCCESS',
        data: {
          id: contractId,
          startDate: contract.startDate,
          endDate: formatDate,
        },
      };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async endContract(contractId: number): Promise<ContractRes> {
    const contract = await this.contractRepository.findOne({
      where: { id: contractId },
      relations: ['room'],
    });

    if (!contract) throw new NotFoundException('Hợp đồng không tồn tại');
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      contract.status = ContractStatus.EXPIRED;
      await queryRunner.manager.save(contract);
      if (contract.room) {
        contract.room.status = RoomStatus.AVAILABLE;
        await queryRunner.manager.save(contract.room);
      }
      await queryRunner.manager.update(
        ContractTenant,
        {
          contract: { id: contract.id },
          status: In([TenantStatus.ACTIVE, TenantStatus.RESERVED]),
        },
        {
          status: TenantStatus.EXPIRED,
        },
      );

      await queryRunner.commitTransaction();
      return {
        statusCode: HttpStatus.OK,
        message: 'SUCCESS',
        data: true,
      };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async delete(contractId: number): Promise<ContractRes> {
    const contract = await this.contractRepository.findOne({
      where: { id: contractId },
      relations: ['room'],
    });
    if (!contract) {
      throw new NotFoundException(`Hợp đồng không tồn tại`);
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      if (contract.room) {
        contract.room.status = RoomStatus.AVAILABLE;
        await queryRunner.manager.save(contract.room);
      }
      contract.deletedAt = new Date();
      await queryRunner.manager.save(contract);

      await queryRunner.commitTransaction();

      return {
        statusCode: HttpStatus.OK,
        message: 'SUCCESS',
        data: true,
      };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findContractWithRoomServiceByTenantId(userId: number): Promise<any> {
    const contractTenants = await this.contractTenantRepository
      .createQueryBuilder('ct')
      .innerJoin('ct.tenant', 'tenant')
      .leftJoinAndSelect('ct.contract', 'contract')
      .leftJoinAndSelect('contract.room', 'room')
      .leftJoinAndSelect('room.apartment', 'apartment')
      .leftJoinAndSelect('room.roomServices', 'rs', 'rs.status = :active', {
        active: 'active',
      })
      .leftJoinAndSelect('rs.service', 'service')
      .where('tenant.user = :userId', { userId })
      .getMany();

    if (!contractTenants.length) {
      return { rooms: [] };
    }

    const rooms = await Promise.all(
      contractTenants.map(async (ct) => {
        const room = ct.contract.room;

        const stayingPeople = await this.contractTenantRepository.count({
          where: {
            status: TenantStatus.ACTIVE,
            contract: { id: ct.contract.id, status: 'active' },
          },
        });

        return {
          id: room.id,
          name: room.name,
          price: ct.contract.rentalPrice,
          floor: room.floor,
          maxOccupancy: room.maxOccupancy,
          area: room.area,
          status: room.status,
          stayingPeople,
          services: room.roomServices.map((rs) => ({
            id: rs.service.id,
            name: rs.service.name,
            unit: rs.service.unit,
            price: rs.price,
            isUtilityReading: rs.service.isUtilityReading,
            status: rs.status,
          })),
          apartmentId: room.apartment.id,
          apartmentName: room.apartment.name,
          apartmentAddress: room.apartment.address,
          contract: {
            id: ct.contract.id,
            startDate: ct.contract.startDate,
            endDate: ct.contract.endDate,
            rentalPrice: ct.contract.rentalPrice,
            depositAmount: ct.contract.depositAmount,
            rentPeriod: ct.contract.rentPeriod,
            status: ct.contract.status,
          },
        };
      }),
    );
    return { rooms };
  }

  async checkTenantInApartment(
    tenantId: number,
    apartmentId: number,
  ): Promise<boolean> {
    const count = await this.contractTenantRepository
      .createQueryBuilder('ct')
      .innerJoin('ct.contract', 'contract')
      .innerJoin('contract.room', 'room')
      .innerJoin('room.apartment', 'apartment')
      .where('ct.tenant_id = :tenantId', { tenantId })
      .andWhere('apartment.id = :apartmentId', { apartmentId })
      .andWhere('ct.status = :status', { status: TenantStatus.ACTIVE })
      .getCount();

    return count > 0;
  }
}
