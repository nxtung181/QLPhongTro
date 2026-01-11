import { BadRequestException, HttpStatus } from '@nestjs/common';
import { validateOrReject } from 'class-validator';
import {
    BaseEntity as TypeOrmBaseEntity,
    BeforeInsert,
    BeforeUpdate,
} from 'typeorm';

export abstract class BaseEntity extends TypeOrmBaseEntity {
    @BeforeInsert()
    @BeforeUpdate()
    async validateEntity(): Promise<void> {
        try {
            await validateOrReject(this, { whitelist: true });
        } catch (errors) {
            const formatted = errors.map(e => ({
                property: e.property,
                constraints: e.constraints,
            }));
            throw new BadRequestException({
                statusCode: HttpStatus.NOT_ACCEPTABLE,
                message: 'Validation failed',
                errors: formatted,
            });
        }
    }
}
