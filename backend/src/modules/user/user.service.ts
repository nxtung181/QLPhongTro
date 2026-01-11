import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsRelations, Repository } from 'typeorm';
import { User } from './user.entity';
import { Role } from '../role/role.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(userData: Partial<User>): Promise<User> {
    const user = this.userRepository.create(userData);
    return this.userRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.userRepository.find({ relations: ['roles'] });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['roles'],
    });
    if (!user) throw new NotFoundException(`USER_NOT_FOUND`);
    return user;
  }

  async findByEmailOrPhone(
    email?: string,
    phone?: string,
  ): Promise<User | null> {
    if (email) {
      return this.userRepository.findOne({ where: { email } });
    }
    if (phone) {
      return this.userRepository.findOne({ where: { phone } });
    }
    return null;
  }

  async findByEmail(
    email: string,
    relations?: FindOptionsRelations<User>,
  ): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: { email },
      relations,
    });
    return user;
  }

  getMany(apartmentId: number, userIds?: number[]): Promise<User[]> {
    const qb = this.userRepository
      .createQueryBuilder('user')
      .innerJoin('user.tenants', 't')
      .innerJoin('t.contractTenants', 'ct')
      .innerJoin('ct.contract', 'contract')
      .innerJoin('contract.room', 'room')
      .innerJoin('room.apartment', 'apartment')
      .where('apartment.id = :apartmentId', { apartmentId });

    if (userIds?.length) {
      qb.andWhere('user.id IN (:...userIds)', { userIds });
    } else {
      qb.innerJoin('user.roles', 'role').andWhere('role.name = :role', {
        role: Role.ROLE_TENANT,
      });
    }

    return qb.getMany();
  }

  async update(id: number, userData: Partial<User>): Promise<User> {
    if (userData.birthOfDate) {
      const d = new Date(userData.birthOfDate);
      userData.birthOfDate = d.toISOString().split('T')[0] as any;
    }

    await this.userRepository.update(id, userData);
    return this.findOne(id);
  }

  async delete(id: number): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepository.remove(user);
  }

  async getTenantInApartment(
    apartmentId: number,
    tenantId: number,
  ): Promise<User> {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .innerJoin('user.tenants', 't')
      .innerJoin('t.contractTenants', 'ct')
      .innerJoin('ct.contract', 'contract')
      .innerJoin('contract.room', 'room')
      .innerJoin('room.apartment', 'apartment')
      .where('apartment.id = :apartmentId', { apartmentId })
      .andWhere('user.id = :tenantId', { tenantId })
      .getOne();
    if (!user) throw new NotFoundException(`TENANT_NOT_FOUND_IN_APARTMENT`);
    return user;
  }

  async getLandlordByApartment(
    landlordId: number,
    apartmentId: number,
  ): Promise<User> {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .innerJoin('user.apartments', 'apartment')
      .where('apartment.id = :apartmentId', { apartmentId })
      .andWhere('user.id = :landlordId', { landlordId })
      .getOne();
    if (!user) throw new NotFoundException(`LANDLORD_NOT_FOUND_IN_APARTMENT`);
    return user;
  }

  async hasLandlord(): Promise<boolean> {
    const count = await this.userRepository
      .createQueryBuilder('user')
      .leftJoin('user.roles', 'role')
      .where('role.name = :role', { role: Role.ROLE_LANDLORD })
      .getCount();

    return count > 0;
  }
}
