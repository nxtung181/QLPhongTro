import {
  BadRequestException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, In, Not } from 'typeorm';
import {
  CreateTenantDto,
  LinkTenantAccountDto,
  MovedTenantReq,
  TenantRes,
} from './tenant.dto';
import { Room } from 'src/modules/room/room.entity';
import {
  Contract,
  ContractStatus,
} from 'src/modules/contract/entities/contract.entity';
import {
  ContractTenant,
  TenantStatus,
} from 'src/modules/contract/entities/contract-tenant.entity';
import * as bcrypt from 'bcrypt';
import { Tenant } from './tenant.entity';
import { User } from '../user/user.entity';
import { MailService } from '../mail/mail.service';
import { tenantInviteTemplate } from './templates/tenant-invite.template';
import { tenantLinkedAccountTemplate } from './templates/tenant-linked-account.template';
import { RoleService } from '../role/role.service';
import { Role } from '../role/role.entity';
import { addRoleIfNotExists } from 'src/helpers/role.util';

@Injectable()
export class TenantService {
  constructor(
    private roleService: RoleService,
    private mailService: MailService,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) { }

  private formatDate(date?: Date | string | null): string | undefined {
    if (!date) return undefined;
    const d = date instanceof Date ? date : new Date(date);
    return d.toISOString().split('T')[0];
  }

  private async findRoomAndCheckPermission(
    queryRunner,
    landlordId: number,
    roomId: number,
  ) {
    const room = await queryRunner.manager.findOne(Room, {
      where: { id: roomId },
      relations: ['apartment', 'apartment.landlord'],
    });

    if (!room) throw new NotFoundException('Phòng không tồn tại');

    if (room.apartment.landlord.id !== landlordId)
      throw new NotFoundException('Bạn không có quyền thao tác với phòng này');

    return room;
  }

  private async findTenantAndCheckPermission(
    queryRunner,
    landlordId: number,
    contractTenantId: number,
  ) {
    const contractTenant = await queryRunner.manager.findOne(ContractTenant, {
      where: {
        id: contractTenantId,
        contract: {
          room: {
            apartment: {
              landlord: { id: landlordId },
            },
          },
        },
      },
      relations: ['tenant', 'contract', 'contract.room'],
    });

    if (!contractTenant) {
      throw new NotFoundException(
        'Bạn không có quyền thao tác với tenant này hoặc contractTenant không tồn tại',
      );
    }

    return {
      tenant: contractTenant.tenant,
      contractTenant,
    };
  }

  async create(
    landlordId: number,
    createData: CreateTenantDto,
  ): Promise<TenantRes> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      const room = await this.findRoomAndCheckPermission(
        queryRunner,
        landlordId,
        createData.roomId,
      );
      const contract = await queryRunner.manager.findOne(Contract, {
        where: {
          room: { id: room.id },
          status: Not(ContractStatus.EXPIRED),
        },
      });
      if (!contract)
        throw new NotFoundException('Không tìm thấy hợp đồng còn hiệu lực');

      await queryRunner.startTransaction();
      const tenant = await queryRunner.manager.save(
        Tenant,
        queryRunner.manager.create(Tenant, {
          email: createData.email,
          name: createData.name,
          phone: createData.phone,
          birthOfDate: createData.birthOfDate
            ? new Date(createData.birthOfDate)
            : undefined,
          citizenId: createData.citizenId,
          address: createData.hometown,
          note: createData.note,
        }),
      );
      const contractTenant = await queryRunner.manager.save(ContractTenant, {
        contract,
        tenant,
        isMain: false,
        joinedAt: createData.joinedAt,
        status:
          new Date() < new Date(createData.joinedAt)
            ? TenantStatus.RESERVED
            : TenantStatus.ACTIVE,
      });

      await queryRunner.commitTransaction();
      return {
        statusCode: HttpStatus.CREATED,
        message: 'SUCCESS',
        data: {
          id: contractTenant.id,
          name: tenant.name,
          email: tenant.email,
          phone: tenant.phone,
          birthOfDate: this.formatDate(tenant.birthOfDate),
          citizenId: tenant.citizenId,
          hometown: tenant.address,
          joinedAt: createData.joinedAt,
          roomId: room.id,
          status: contractTenant.status,
          note: tenant.note,
        },
      };
    } catch (err) {
      if (queryRunner.isTransactionActive)
        await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findActiveByRoom(roomId: number) {
    const list = await this.dataSource.getRepository(ContractTenant).find({
      relations: ['tenant', 'contract', 'contract.room'],
      where: {
        status: In([TenantStatus.ACTIVE, TenantStatus.RESERVED]),
        contract: {
          room: { id: roomId },
        },
      },
      order: {
        isMain: 'DESC',
      },
    });

    return list.map((ct) => ({
      contractTenantId: ct.id,
      tenantName: ct.tenant?.name,
    }));
  }

  async update(
    landlordId: number,
    contractTenantId: number,
    updateData: Partial<CreateTenantDto>,
  ): Promise<TenantRes> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      await queryRunner.startTransaction();
      const { tenant, contractTenant } =
        await this.findTenantAndCheckPermission(
          queryRunner,
          landlordId,
          contractTenantId,
        );
      Object.assign(tenant, {
        name: updateData.name ?? tenant.name,
        phone: updateData.phone ?? tenant.phone,
        email: updateData.email ?? tenant.email,
        birthOfDate: updateData.birthOfDate
          ? new Date(updateData.birthOfDate)
          : tenant.birthOfDate,
        citizenId: updateData.citizenId ?? tenant.citizenId,
        address: updateData.hometown ?? tenant.address,
        note: updateData.note ?? tenant.note,
      });

      await queryRunner.manager.save(Tenant, tenant);

      if (updateData.joinedAt) {
        await queryRunner.manager.update(
          ContractTenant,
          { id: contractTenant.id },
          {
            joinedAt: this.formatDate(updateData.joinedAt),
            status:
              new Date() < new Date(updateData.joinedAt)
                ? TenantStatus.RESERVED
                : TenantStatus.ACTIVE,
          },
        );
      }

      await queryRunner.commitTransaction();

      return {
        statusCode: HttpStatus.OK,
        message: 'Cập nhật tenant thành công',
        data: {
          id: contractTenantId,
          name: tenant.name,
          email: tenant.email,
          phone: tenant.phone,
          birthOfDate: this.formatDate(tenant.birthOfDate),
          citizenId: tenant.citizenId,
          hometown: tenant.address,
          joinedAt: updateData.joinedAt ?? contractTenant.joinedAt,
          roomId: contractTenant.contract.room.id,
          status: contractTenant.status,
          note: tenant.note,
        },
      };
    } catch (err) {
      if (queryRunner.isTransactionActive)
        await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async updateMovedContractTenant(
    contractTenantId: number,
    data: MovedTenantReq,
  ): Promise<TenantRes> {
    const result = await this.dataSource
      .createQueryBuilder()
      .update(ContractTenant)
      .set({ status: TenantStatus.MOVED, leftAt: data.leftAt })
      .where('id = :contractTenantId', { contractTenantId })
      .execute();

    if (result.affected === 0) {
      throw new NotFoundException('Tenant không tồn tại');
    }

    return {
      statusCode: HttpStatus.OK,
      message: 'Tenant đã chuyển trạng thái sang moved',
      data: true,
    };
  }

  async delete(
    landlordId: number,
    contractTenantId: number,
  ): Promise<TenantRes> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const { tenant, contractTenant } =
        await this.findTenantAndCheckPermission(
          queryRunner,
          landlordId,
          contractTenantId,
        );

      if (
        contractTenant.isMain &&
        contractTenant.status !== TenantStatus.EXPIRED
      ) {
        throw new BadRequestException('Không được xóa người đại diện');
      }
      await queryRunner.startTransaction();

      await queryRunner.manager.delete(ContractTenant, {
        id: contractTenant.id,
      });

      await queryRunner.commitTransaction();

      return {
        statusCode: HttpStatus.OK,
        message: 'Xóa tenant thành công',
        data: true,
      };
    } catch (err) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async linkTenantAccount(
    landlordId: number,
    contractTenantId: number,
    dto: LinkTenantAccountDto,
  ) {
    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();

    try {
      const { tenant, contractTenant } =
        await this.findTenantAndCheckPermission(
          qr,
          landlordId,
          contractTenantId,
        );

      if (tenant.user) {
        throw new BadRequestException('Tenant đã có tài khoản liên kết');
      }
      let user = await qr.manager.findOne(User, {
        where: { email: dto.email },
      });

      const tenantRole = await this.roleService.findByName(Role.ROLE_TENANT);
      if (!user) {
        const defaultPassword = '123456789';
        const hashedPassword = bcrypt.hashSync(
          defaultPassword,
          bcrypt.genSaltSync(10),
        );

        user = await qr.manager.save(
          User,
          qr.manager.create(User, {
            name: tenant.name,
            email: dto.email,
            phone: tenant.phone,
            password: hashedPassword,
            birthOfDate: tenant.birthOfDate,
            citizenId: tenant.citizenId,
            address: tenant.address,
            roles: [tenantRole],
            note: tenant.note,
          }),
        );

        await this.mailService.sendHtmlMail(
          dto.email,
          'Cấp tài khoản & liên kết hợp đồng thuê',
          tenantInviteTemplate({
            name: tenant.name,
            email: dto.email,
            password: defaultPassword,
            roomName: contractTenant.contract.room.name,
            contractCode: contractTenant.contract.id.toString(),
            startDate: contractTenant.joinedAt,
          }),
        );
      } else {
        await addRoleIfNotExists(qr.manager, user.id, tenantRole);
        await this.mailService.sendHtmlMail(
          dto.email,
          'Thông báo liên kết hợp đồng mới',
          tenantLinkedAccountTemplate({
            name: tenant.name,
            contractCode: contractTenant.contract?.id?.toString(),
          }),
        );
      }

      tenant.user = user;
      await qr.manager.save(tenant);
      await qr.commitTransaction();

      return {
        statusCode: HttpStatus.CREATED,
        message: 'Cấp tài khoản thành công',
        data: true,
      };
    } catch (e) {
      if (qr.isTransactionActive) {
        await qr.rollbackTransaction();
      }
      throw e;
    } finally {
      await qr.release();
    }
  }

  async unlinkTenantAccount(landlordId: number, contractTenantId: number) {
    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();

    try {
      const { tenant } = await this.findTenantAndCheckPermission(
        qr,
        landlordId,
        contractTenantId,
      );
      if (!tenant) {
        await qr.commitTransaction();
        return {
          statusCode: HttpStatus.OK,
          message: 'Tenant chưa được liên kết tài khoản',
          data: true,
        };
      }
      tenant.user = null;
      await qr.manager.save(tenant);

      await qr.commitTransaction();

      return {
        statusCode: HttpStatus.OK,
        message: 'Gỡ liên kết tài khoản tenant thành công',
        data: true,
      };
    } catch (e) {
      if (qr.isTransactionActive) {
        await qr.rollbackTransaction();
      }
      throw e;
    } finally {
      await qr.release();
    }
  }

  async getTenantsByApartment(
    landlordId: number,
    apartmentId: number,
  ): Promise<TenantRes> {
    const qb = this.dataSource
      .getRepository(Tenant)
      .createQueryBuilder('tenant')
      .leftJoin('tenant.user', 'user')
      // .innerJoin('user.role', 'role')
      .innerJoin('tenant.contractTenants', 'ct')
      .innerJoin('ct.contract', 'contract')
      .innerJoin('contract.room', 'room')
      .innerJoin('room.apartment', 'apartment')
      .innerJoin('apartment.landlord', 'landlord');
    // .where('role.name = :name', { name: Role.ROLE_TENANT })
    // .andWhere('landlord.id = :landlordId', { landlordId });
    // .andWhere('user.id != :landlordId', { landlordId }); // loại trừ chủ trọ

    if (apartmentId)
      qb.andWhere('apartment.id = :apartmentId', { apartmentId });

    qb.select([
      'tenant.id AS tenantId',
      'tenant.name AS name',
      'tenant.birthOfDate AS birthOfDate',
      'tenant.phone AS phone',
      'tenant.email AS email',
      'tenant.citizenId AS citizenId',
      'tenant.address AS address',
      'tenant.note AS note',
      'ct.id AS contractTenantId',
      'ct.status AS status',
      'ct.joinedAt AS joinedAt',
      'ct.leftAt AS leftAt',
      'ct.isMain AS isMain',
      'user.email AS linkedEmail',
      'room.id AS roomId',
      'room.name AS roomName',
    ]);

    const tenants = await qb.getRawMany();

    return {
      statusCode: 200,
      message: 'SUCCESS',
      data: tenants.map((t) => ({
        id: t.contractTenantId,
        tenantId: t.tenantId,
        name: t.name,
        birthOfDate: t.birthOfDate,
        phone: t.phone,
        email: t.email,
        citizenId: t.citizenId,
        hometown: t.address,
        note: t.note,
        status: t.status,
        isMain: t.isMain,
        joinedAt: t.joinedAt,
        linkedEmail: t.linkedEmail,
        leftAt: t.leftAt,
        roomId: t.roomId,
        roomName: t.roomName,
      })),
    };
  }

  async getTenantsByContractId(
    // landlordId: number,
    contractId: number,
  ): Promise<TenantRes> {
    const rawTenants = await this.dataSource
      .getRepository(Tenant)
      .createQueryBuilder('tenant')
      .innerJoin('tenant.contractTenants', 'ct')
      .innerJoin('ct.contract', 'contract')
      .innerJoin('contract.room', 'room')
      // .innerJoin('room.apartment', 'apartment')
      // .innerJoin('apartment.landlord', 'landlord')
      .where('contract.id = :contractId', { contractId })
      // .andWhere('landlord.id = :landlordId', { landlordId })
      .andWhere('ct.status IN (:...allowedStatus)', {
        allowedStatus: ['active', 'reserved'],
      })
      .select([
        'tenant.id AS id',
        'tenant.name AS name',
        'tenant.birthOfDate AS birthOfDate',
        'tenant.phone AS phone',
        'tenant.email AS email',
        'tenant.citizenId AS citizenId',
        'tenant.address AS address',
        'ct.isMain AS isMain',
        'ct.joinedAt AS joinedAt',
      ])

      .getRawMany();

    const tenants = rawTenants.map((t) => ({
      id: t.id,
      name: t.name,
      birthOfDate: t.birthOfDate,
      phone: t.phone,
      email: t.email,
      citizenId: t.citizenId,
      address: t.address,
      isMain: t.isMain,
      joinedAt: t.joinedAt,
    }));

    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: tenants,
    };
  }
}
