import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './role.entity';

@Injectable()
export class RoleService {
    constructor(
        @InjectRepository(Role)
        private readonly roleRepository: Repository<Role>,
    ) { }

    async create(name: string): Promise<any> {
        const existRole = await this.findByName(name);
        if (existRole) throw new ConflictException("ROLE_EXIST");

        const role = await this.roleRepository.create({ name });
        return await this.roleRepository.save(role);
    }

    async findByName(name: string): Promise<Role> {
        const role = await this.roleRepository.findOne({
            where: { name },
        });
        if (!role) throw new NotFoundException(`NOT_FOUND_ROLE`);
        return role;
    }
}
