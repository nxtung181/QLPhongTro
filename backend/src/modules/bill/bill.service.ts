import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, DataSource } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Bill } from './entities/bill.entity';
import { Room, RoomStatus } from '../room/room.entity';
import { BillItem } from './entities/bill-item.entity';
import { ContractStatus } from '../contract/entities/contract.entity';
import { UtilityReadingService } from '../utility-reading/utilityReading.service';
import {
    Status as RSStatus,
    ServiceUnit,
} from '../rental-service/service.entity';
import { UserService } from '../user/user.service';
import { Apartment } from '../apartment/apartment.entity';
import { BillTenant } from './entities/bill-tenant.entity';
import { RoomService } from '../room/room.service';
import { CreateNotificationDto } from '../notification/notification.dto';
import { NotificationType } from '../notification/entity/notification.entity';
import { NotificationService } from '../notification/notification.service';
import { billIssuedTemplate } from './template/billIssued.template';
import { MailService } from '../mail/mail.service';
import { Role } from '../role/role.entity';

@Injectable()
export class BillService {
    constructor(
        @InjectRepository(Bill)
        private readonly billRepo: Repository<Bill>,

        private readonly userService: UserService,
        private readonly utilityReadingService: UtilityReadingService,
        private readonly roomService: RoomService,
        private readonly notificationService: NotificationService,
        private readonly mailService: MailService,
        private dataSource: DataSource,
    ) { }

    async create(body: any): Promise<any> {
        const { roomId, month, year } = body;

        const existingBill = await this.billRepo.findOne({
            where: {
                room: { id: roomId },
                month,
                year,
            },
        });
        if (existingBill) throw new ConflictException('BILL_ALREADY_CREATED');

        const room = await this.roomService.getRoomWithRelation(roomId);
        if (!room) throw new NotFoundException('NOT_FOUND_ROOM');

        const contract = room?.contracts.find(
            (contract) => contract.status === ContractStatus.ACTIVE,
        );
        if (!contract) throw new NotFoundException('NOT_FOUND_CONTRACT');

        const nonReadingRoomServices = room?.roomServices.filter(
            (roomService) =>
                !roomService.service.isUtilityReading &&
                roomService.status === RSStatus.ACTIVE,
        );
        const readingRoomServiceIds = room?.roomServices
            .filter((roomService) => roomService.service.isUtilityReading)
            .map((roomService) => roomService.id);
        const readingServices =
            await this.utilityReadingService.getRoomServiceReadings(
                readingRoomServiceIds || [],
                month,
                year,
            );

        const services = nonReadingRoomServices?.map((roomService) => ({
            id: roomService.id,
            name: roomService.service.name,
            unit: roomService.service.unit,
            price: roomService.price,
            isUtilityReading: false,
            old: null,
            new: null,
        }));

        services?.push(...readingServices);

        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const numberTenants = contract?.contractTenants.length || 1;
            const rentalAmount = contract!.rentalPrice;
            const serviceAmount = services.reduce((total, service) => {
                let amount = 0;
                if (service.isUtilityReading) {
                    if (service.old != null && service.new != null) {
                        amount = (service.new - service.old) * service.price;
                    } else {
                        amount = service.price;
                    }
                } else {
                    switch (service.unit) {
                        case ServiceUnit.PERSON:
                            amount = service.price * numberTenants;
                            break;
                        case ServiceUnit.ROOM:
                            amount = service.price;
                            break;
                        default:
                            amount = service.price;
                            break;
                    }
                }

                return total + amount;
            }, 0);
            const totalAmount = rentalAmount + serviceAmount;

            const bill = new Bill();
            bill.type = Bill.BILL_TYPE_ROOM;
            bill.status = Bill.BILL_STATUS_DRAFT;
            bill.room = room;
            bill.month = month;
            bill.year = year;
            bill.totalAmount = totalAmount;

            const billTenants = contract.contractTenants.map((ct) => {
                const billTenant = new BillTenant();
                billTenant.bill = bill;
                billTenant.tenant = ct.tenant;
                billTenant.isPaymentAllowed = ct.isMain;
                return billTenant;
            });

            const today = new Date();
            const dueDate = new Date(today);
            dueDate.setDate(today.getDate() + 5);
            bill.dueDate = dueDate;

            await queryRunner.manager.save(bill);
            await queryRunner.manager.save(BillTenant, billTenants);

            const billItems = services.map((service) => {
                const item = new BillItem();
                item.bill = bill;
                item.type = BillItem.ITEM_TYPE_SERVICE;
                item.description = service.name;
                item.unitAmount = service.price;

                if (service.isUtilityReading) {
                    const quantity = (service.new ?? 0) - (service.old ?? 0);
                    item.quantity = quantity;
                    item.amount = quantity * service.price;
                } else {
                    switch (service.unit) {
                        case ServiceUnit.PERSON:
                            item.quantity = numberTenants;
                            item.amount = numberTenants * service.price;
                            break;
                        case ServiceUnit.ROOM:
                            item.quantity = 1;
                            item.amount = service.price;
                            break;
                        default:
                            item.quantity = 1;
                            item.amount = service.price;
                    }
                }
                return item;
            });
            const rentalItem = new BillItem();
            rentalItem.bill = bill;
            rentalItem.type = BillItem.ITEM_TYPE_RENT;
            rentalItem.description = BillItem.ITEM_TYPE_RENT;
            rentalItem.unitAmount = rentalAmount;
            rentalItem.quantity = 1;
            rentalItem.amount = rentalAmount;
            billItems.unshift(rentalItem);
            await queryRunner.manager.save(BillItem, billItems);
            await queryRunner.commitTransaction();

            return bill;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
    }

    async get(userId: number, id: number): Promise<Bill> {
        const qb = await this.billRepo
            .createQueryBuilder("bill")
            .leftJoinAndSelect("bill.items", "items")
            .leftJoinAndSelect("bill.payments", "payments")
            .leftJoinAndSelect("bill.room", "room")
            .leftJoinAndSelect("room.apartment", "apartment")
            .leftJoinAndSelect("apartment.landlord", "landlord")
            .leftJoinAndSelect("bill.billTenants", "billTenants")
            .leftJoinAndSelect("billTenants.tenant", "tenant")
            .leftJoin("tenant.user", "user")
            .leftJoin(
                "room.roomServices",
                "roomServices",
                "roomServices.status = :activeRS",
                { activeRS: RSStatus.ACTIVE }
            )
            .leftJoin("roomServices.service", "service")
            .leftJoin(
                "room.contracts",
                "contracts",
                "contracts.status = :activeContract",
                { activeContract: ContractStatus.ACTIVE }
            )
            .leftJoin("contracts.contractTenants", "contractTenants")
            .where("bill.id = :id", { id })
            .orderBy("payments.createdAt", "DESC");

        const bill = await qb.getOne();
        if (!bill) throw new NotFoundException("NOT_FOUND_BILL");

        return bill;
    }

    async getAll(
        landlordId: number,
        apartmentId: number,
        month: number,
        year: number,
    ): Promise<Bill[]> {
        const rooms = await this.roomService.getRoomsInApartment(
            apartmentId,
            landlordId,
        );
        if (rooms.length === 0)
            throw new NotFoundException('NOT_FOUND_ROOM_OCCUPIED');
        const roomIds = rooms.map((r) => r.id);
        const bills = await this.billRepo
            .createQueryBuilder('bill')
            .where('bill.room_id IN (:...roomIds)', { roomIds })
            .andWhere('bill.month = :month', { month })
            .andWhere('bill.year = :year', { year })
            .leftJoinAndSelect('bill.items', 'items')
            .leftJoinAndSelect('bill.payments', 'payments')
            .leftJoinAndSelect('bill.room', 'room')
            .leftJoinAndSelect(
                'room.roomServices',
                'roomServices',
                'roomServices.status = :activeRS',
                { activeRS: RSStatus.ACTIVE },
            )
            .leftJoinAndSelect('roomServices.service', 'service')
            .leftJoinAndSelect(
                'room.contracts',
                'contracts',
                'contracts.status = :activeContract',
                { activeContract: ContractStatus.ACTIVE },
            )
            .leftJoinAndSelect('contracts.contractTenants', 'contractTenants')
            .getMany();

        return bills;
    }

    async getAllByTenant(tenantId: number): Promise<Bill[]> {
        const bills = await this.billRepo
            .createQueryBuilder('bill')
            .leftJoinAndSelect('bill.items', 'items')
            .leftJoinAndSelect('bill.payments', 'payments')
            .leftJoinAndSelect('bill.billTenants', 'billTenants')
            .leftJoinAndSelect('billTenants.tenant', 'tenant')
            .leftJoinAndSelect('tenant.user', 'user')
            .leftJoinAndSelect('bill.room', 'room')
            .leftJoinAndSelect(
                'room.roomServices',
                'roomServices',
                'roomServices.status = :activeRS',
                { activeRS: RSStatus.ACTIVE },
            )
            .leftJoinAndSelect('roomServices.service', 'service')
            .leftJoinAndSelect(
                'room.contracts',
                'contracts',
                'contracts.status = :activeStatus',
                { activeStatus: ContractStatus.ACTIVE },
            )
            .leftJoinAndSelect('contracts.contractTenants', 'contractTenants')
            .where('user.id = :userId', { userId: tenantId })
            .andWhere('bill.status NOT IN (:...excludeStatuses)', {
                excludeStatuses: [Bill.BILL_STATUS_DRAFT, Bill.BILL_STATUS_CANCELLED],
            })
            .getMany();

        return bills;
    }

    async updateStatus(id: number, status: string): Promise<any> {
        const bill = await this.billRepo.findOne({
            where: { id },
        });

        if (!bill) throw new NotFoundException('NOT_FOUND_BILL');

        bill.status = status;
        await this.billRepo.save(bill);

        return true;
    }

    async issuedBill(landlordId: number, ids: number[]): Promise<Bill[]> {
        const queryRunner = this.dataSource.createQueryRunner();

        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const bills = await queryRunner.manager
                .getRepository(Bill)
                .createQueryBuilder('bill')
                .leftJoinAndSelect('bill.billTenants', 'billTenants')
                .leftJoinAndSelect('billTenants.tenant', 'tenant')
                .leftJoinAndSelect('tenant.user', 'user')
                .innerJoinAndSelect('bill.room', 'room')
                .innerJoinAndSelect('room.apartment', 'apartment')
                .where('bill.id IN (:...ids)', { ids })
                .andWhere('apartment.landlord.id = :landlordId', { landlordId })
                .andWhere('bill.status != :issued', {
                    issued: Bill.BILL_STATUS_ISSUED,
                })
                .getMany();

            if (!bills.length) {
                throw new BadRequestException('NOT_FOUND_BILL');
            }

            for (const bill of bills) {
                const billType = String(bill.type).toLowerCase();

                const timeText =
                    bill.type === Bill.BILL_TYPE_ROOM
                        ? ` Tháng ${bill.month}/${bill.year}`
                        : '';

                const receiverIds = bill.billTenants
                    .map((bt) => bt.tenant?.user?.id)
                    .filter((id): id is number => !!id);
                if (!receiverIds || receiverIds.length === 0) continue;
                const notification: CreateNotificationDto = {
                    title: 'HOÁ ĐƠN',
                    content: `Hóa đơn ${billType}${timeText}`,
                    type: NotificationType.INFO,
                    url: '/tenant/bill/' + bill.id,
                    apartmentId: bill.room.apartment.id,
                    userIds: receiverIds,
                };

                await this.notificationService.sendMany(landlordId, notification);
            }
            await queryRunner.manager
                .getRepository(Bill)
                .createQueryBuilder()
                .update()
                .set({ status: Bill.BILL_STATUS_ISSUED })
                .whereInIds(bills.map((b) => b.id))
                .execute();

            await queryRunner.commitTransaction();
            setImmediate(() => {
                this.sendBillMail(bills);
            });
            return bills;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    async generateMonthlyBills(
        apartmentId: number,
        roomIds?: number[],
        month?: number,
        year?: number,
    ) {
        const now = new Date();
        const currentMonth = now.getMonth() === 0 ? 12 : now.getMonth();
        month = month ? month : currentMonth;
        year = year ? year : now.getFullYear();

        const rooms = await this.roomService.getListRoomsWithRelation(
            apartmentId,
            roomIds,
        );
        if (rooms.length === 0) return 'NOT_FOUND_ANY_ROOM';
        const billsToInsert: Partial<Bill>[] = [];
        const billTenantsToInsert: Partial<BillTenant>[] = [];
        const billItemsToInsert: Partial<BillItem>[] = [];
        const roomsFail: { room: { id: number; name: string }; error: string }[] =
            [];

        for (const room of rooms) {
            const existingBill = room.bills.find(
                (bill: Bill) => bill.year === year && bill.month === month,
            );
            if (existingBill) {
                roomsFail.push({
                    room: { id: room.id, name: room.name },
                    error: 'HAVE_ALREADY_BILL',
                });
                continue;
            }
            if (room.contracts.length === 0) {
                roomsFail.push({
                    room: { id: room.id, name: room.name },
                    error: 'NOT_FOUND_CONTRACT',
                });
                continue;
            } else if (room.contracts.length > 1) {
                roomsFail.push({
                    room: { id: room.id, name: room.name },
                    error: 'HAS_MORE_THAN_ONE_CONTRACT',
                });
                continue;
            }
            const contract = room.contracts[0];

            if (contract.contractTenants.length === 0) {
                roomsFail.push({
                    room: { id: room.id, name: room.name },
                    error: 'DONT_HAVE_ANY_TENANTS',
                });
                continue;
            }
            const mainTenantId = contract.contractTenants.find((t) => t.isMain)!.id;
            const mainTenant = await this.userService.findOne(mainTenantId);
            if (!mainTenant) {
                roomsFail.push({
                    room: { id: room.id, name: room.name },
                    error: 'NOT_FOUND_MAIN_TENANT',
                });
                continue;
            }
            const numberTenants = contract?.contractTenants.length || 1;

            if (room.roomServices.length === 0) {
                roomsFail.push({
                    room: { id: room.id, name: room.name },
                    error: 'DONT_HAVE_ANY_ROOM_SERVICES',
                });
                continue;
            }
            const nonReadingRoomServices = room?.roomServices.filter(
                (roomService) =>
                    !roomService.service.isUtilityReading &&
                    roomService.status === RSStatus.ACTIVE,
            );
            const readingRoomServiceIds = room?.roomServices
                .filter((roomService) => roomService.service.isUtilityReading)
                .map((roomService) => roomService.id);

            const readingServices =
                await this.utilityReadingService.getRoomServiceReadings(
                    readingRoomServiceIds || [],
                    month,
                    year,
                );
            if (!readingServices) {
                roomsFail.push({
                    room: { id: room.id, name: room.name },
                    error: 'NO_UTILITY_READING_YET',
                });
                continue;
            }

            const services = nonReadingRoomServices?.map((roomService) => ({
                id: roomService.id,
                name: roomService.service.name,
                unit: roomService.service.unit,
                price: roomService.price,
                isUtilityReading: false,
                old: null,
                new: null,
            }));

            services?.push(...readingServices);

            const rentalAmount = contract.rentalPrice || 0;
            const serviceAmount = services.reduce((total, service) => {
                let amount = 0;
                if (service.isUtilityReading) {
                    if (service.old != null && service.new != null) {
                        amount = (service.new - service.old) * service.price;
                    } else {
                        amount = service.price;
                    }
                } else {
                    amount = service.price * numberTenants;
                }

                return total + amount;
            }, 0);
            const totalAmount = rentalAmount + serviceAmount;

            const bill = new Bill();
            bill.type = Bill.BILL_TYPE_ROOM;
            bill.status = Bill.BILL_STATUS_DRAFT;
            bill.room = room;
            bill.month = month;
            bill.year = year;
            bill.totalAmount = totalAmount;

            const billTenants = contract.contractTenants.map((ct) => {
                const billTenant = new BillTenant();
                billTenant.bill = bill;
                billTenant.tenant = ct.tenant;
                billTenant.isPaymentAllowed = ct.isMain;
                return billTenant;
            });

            const today = new Date();
            const dueDate = new Date(today);
            dueDate.setDate(today.getDate() + 5);
            bill.dueDate = dueDate;

            const billItems = services.map((service) => {
                const oldIndex = service.old ?? 0;
                const newIndex = service.new ?? 0;

                const item = new BillItem();
                item.bill = bill;
                item.type = BillItem.ITEM_TYPE_SERVICE;
                item.description = service.name;
                item.unitAmount = service.price;
                item.quantity = service.isUtilityReading
                    ? newIndex - oldIndex
                    : numberTenants;
                item.amount = service.isUtilityReading
                    ? (newIndex - oldIndex) * service.price
                    : numberTenants * service.price;
                return item;
            });
            const rentalItem = new BillItem();
            rentalItem.bill = bill;
            rentalItem.type = BillItem.ITEM_TYPE_RENT;
            rentalItem.description = BillItem.ITEM_TYPE_RENT;
            rentalItem.unitAmount = rentalAmount;
            rentalItem.quantity = 1;
            rentalItem.amount = rentalAmount;
            billItems.unshift(rentalItem);

            billsToInsert.push(bill);
            for (const billTenant of billTenants)
                billTenantsToInsert.push(billTenant);
            for (const billItem of billItems) billItemsToInsert.push(billItem);
        }
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            await queryRunner.manager.save(Bill, billsToInsert);
            await queryRunner.manager.save(BillTenant, billTenantsToInsert);
            await queryRunner.manager.save(BillItem, billItemsToInsert);
            await queryRunner.commitTransaction();
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        return roomsFail;
    }

    async save(bill: Bill): Promise<Bill> {
        return await this.billRepo.save(bill);
    }

    async delete(id: number): Promise<void> {
        const result = await this.billRepo.delete(id);

        if (result.affected === 0) {
            throw new NotFoundException('NOT_FOUND_BILL');
        }
    }
    private async sendBillMail(bills: Bill[]) {
        for (const bill of bills) {
            for (const bt of bill.billTenants) {
                const user = bt.tenant?.user;
                if (!user?.email) continue;

                try {
                    const html = billIssuedTemplate({
                        tenantName: user.name,
                        roomName: bill.room.name,
                        month: bill.month,
                        year: bill.year,
                        totalAmount: bill.totalAmount,
                    });

                    await this.mailService.sendHtmlMail(
                        user.email,
                        `Hóa đơn tiền phòng ${bill.month}/${bill.year}`,
                        html,
                    );
                } catch (err) {
                    console.error(
                        `SEND_MAIL_FAIL | bill=${bill.id} | email=${user.email}`,
                        err,
                    );
                }
            }
        }
    }
}
