import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Issue } from './issue.entity';
import { UserModule } from '../user/user.module';
import { ApartmentModule } from '../apartment/apartment.module';
import { IssueService } from './issue.service';
import { IssueController } from './issue.controller';
import { ContractModule } from '../contract/contract.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Issue]),
        UserModule,
        ApartmentModule,
        ContractModule,
    ],
    providers: [IssueService],
    controllers: [IssueController],
})
export class IssueModule {}
