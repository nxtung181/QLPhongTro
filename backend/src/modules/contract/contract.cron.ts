import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contract, ContractStatus, ContractType } from './entities/contract.entity';
import { ContractTenant, TenantStatus } from './entities/contract-tenant.entity';
import { CreateNotificationDto } from '../notification/notification.dto';
import { NotificationType } from '../notification/entity/notification.entity';
import { NotificationService } from '../notification/notification.service';
import { RoomStatus } from '../room/room.entity';


@Injectable()
export class ContractCron {
    private readonly logger = new Logger(ContractCron.name);

    constructor(
        @InjectRepository(Contract)
        private readonly contractRepo: Repository<Contract>,

        @InjectRepository(ContractTenant)
        private readonly contractTenantRepo: Repository<ContractTenant>,
        private readonly notificationService: NotificationService,
    ) { }


    @Cron('0 0 * * *')
    async handleContractDailyJob() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        await this.activateReservedContracts(today);
        await this.notifyContractsAboutToExpire(today);
        await this.handleExpiredContracts(today);
    }

    private async notifyContractsAboutToExpire(today: Date) {
        const notifyDate = new Date(today);
        notifyDate.setMonth(notifyDate.getMonth() + 1);

        const dateStr = notifyDate.toISOString().split('T')[0];

        const contracts = await this.contractRepo
            .createQueryBuilder('c')
            .leftJoinAndSelect('c.room', 'room')
            .leftJoinAndSelect('room.apartment', 'apartment')
            .leftJoinAndSelect('apartment.landlord', 'landlord')
            .leftJoinAndSelect('c.contractTenants', 'ct', 'ct.status = :ctStatus', {
                ctStatus: TenantStatus.ACTIVE,
            })
            .leftJoinAndSelect('ct.tenant', 'tenant')
            .leftJoinAndSelect('tenant.user', 'user')
            .where('c.status = :status', { status: ContractStatus.ACTIVE })
            .andWhere('c.end_date = :date', { date: dateStr })
            .getMany();

        for (const contract of contracts) {
            const roomName = contract.room?.name ?? 'Không xác định';
            const apartmentName = contract.room?.apartment?.name ?? 'Không xác định';
            const landlordId = contract.room?.apartment?.landlord?.id;

            const receiverIds =
                contract.contractTenants
                    ?.map(ct => ct.tenant?.user?.id)
                    .filter(Boolean) || [];

            if (!receiverIds.length) continue;

            const notification: CreateNotificationDto = {
                title: "HỢP ĐỒNG",
                content: `Hợp đồng thuê phòng ${roomName} tại ${apartmentName} sẽ hết hạn vào ngày ${contract.endDate}.`,
                type: NotificationType.WARNING,
                url: "Đường dẫn xem hợp đồng chi tiết ở frontend",
                apartmentId: contract.room.apartment.id,
                userIds: receiverIds
            };

            await this.notificationService.sendMany(landlordId, notification);
            this.logger.log(
                `Notify contract #${contract.id} | Room: ${roomName} | Apartment: ${apartmentName} | Users: ${receiverIds.join(',')}`,
            );
        }
    }

    private async handleExpiredContracts(today: Date) {
        const dateStr = today.toISOString().split('T')[0];

        const contracts = await this.contractRepo
            .createQueryBuilder('c')
            .leftJoinAndSelect('c.room', 'room')
            .where('c.status = :status', { status: ContractStatus.ACTIVE })
            .andWhere('c.end_date = :date', { date: dateStr })
            .getMany();

        for (const contract of contracts) {
            if (contract.contractType === ContractType.AUTO_RENEW) {
                await this.autoRenewContract(contract);
            } else {
                await this.expireContract(contract);
            }
        }
    }

    private async autoRenewContract(contract: Contract) {
        const oldEnd = new Date(contract.endDate);
        oldEnd.setMonth(oldEnd.getMonth() + contract.rentPeriod);

        contract.endDate = oldEnd.toISOString().split('T')[0];
        contract.status = ContractStatus.ACTIVE;

        await this.contractRepo.save(contract);

        await this.contractTenantRepo.update(
            {
                contract: { id: contract.id },
                status: TenantStatus.EXPIRED,
            },
            { status: TenantStatus.ACTIVE },
        );

        this.logger.log(
            `Auto-renew contract #${contract.id} → new endDate: ${contract.endDate}`,
        );
    }

    private async expireContract(contract: Contract) {
        contract.status = ContractStatus.EXPIRED;
        await this.contractRepo.save(contract);

        await this.contractTenantRepo.update(
            {
                contract: { id: contract.id },
                status: TenantStatus.ACTIVE,
            },
            { status: TenantStatus.EXPIRED },
        );

        this.logger.log(`Expired contract #${contract.id}`);
    }

    private async activateReservedContracts(today: Date) {
        const dateStr = today.toISOString().split('T')[0];

        const contracts = await this.contractRepo
            .createQueryBuilder('c')
            .leftJoinAndSelect('c.room', 'room')
            .leftJoinAndSelect('c.contractTenants', 'ct', 'ct.status = :ctStatus', {
                ctStatus: TenantStatus.RESERVED,
            })
            .where('c.status = :status', { status: ContractStatus.RESERVED })
            .andWhere('c.start_date = :date', { date: dateStr })
            .getMany();

        for (const contract of contracts) {
            contract.status = ContractStatus.ACTIVE;
            await this.contractRepo.save(contract);

            if (contract.room) {
                contract.room.status = RoomStatus.OCCUPIED;
                await this.contractRepo.manager.save(contract.room);
            }

            await this.contractTenantRepo.update(
                {
                    contract: { id: contract.id },
                    status: TenantStatus.RESERVED,
                },
                {
                    status: TenantStatus.ACTIVE,
                    joinedAt: contract.startDate,
                },
            );

            this.logger.log(
                `Activated reserved contract #${contract.id} at ${contract.startDate}`,
            );
        }
    }
}
