import { BadRequestException, ConflictException, forwardRef, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Payment, PaymentMethod, PaymentStatus } from './payment.entity';
import { SepayService } from '../sepay/sepay.service';
import { PaymentGateway } from './payment.gateway';
import { BillService } from '../bill/bill.service';
import { Bill } from '../bill/entities/bill.entity';

@Injectable()
export class PaymentService {
    private readonly baseQRCodeUrl: string = process.env.SEPAY_QR_CODE_URL || 'https://sepay.vn/img';

    constructor(
        @InjectRepository(Payment)
        private readonly paymentRepo: Repository<Payment>,
        private readonly billService: BillService,
        @Inject(forwardRef(() => SepayService))
        private readonly sepayService: SepayService,
        private readonly paymentGateway: PaymentGateway,
        private dataSource: DataSource,
    ) { }

    async create(
        userId: number,
        body: {
            billId: number,
            method: PaymentMethod,
            amount?: number
        }
    ): Promise<{ payment: Payment; QRCodeUrl?: string | null }> {
        const { billId, method, amount } = body;
        const bill = await this.billService.get(userId, billId);
        if (bill.status === Bill.BILL_STATUS_PAID) throw new BadRequestException("BILL_ALREADY_PAID");

        const pendingPayment = await this.paymentRepo.findOne({
            where: {
                bill: { id: billId },
                status: PaymentStatus.PENDING
            },
            relations: ['bill', 'bill.room', 'bill.room.apartment'],
        });

        const apartment = bill.room.apartment;

        if (pendingPayment) {
            if (pendingPayment.method === PaymentMethod.BANKING && apartment.isActiveBank === true) {
                const QRCodeUrl = await this.generateQRCode(pendingPayment.id, pendingPayment.amount, apartment.bankAccountNumber, apartment.bankShortName);
                return { payment: pendingPayment, QRCodeUrl };
            }

            return { payment: pendingPayment, QRCodeUrl: null };
        }

        const payment = await this.paymentRepo.create({
            amount: amount ?? bill.totalAmount - bill.paidAmount,
            status: PaymentStatus.PENDING,
            method: method,
            bill: bill,
        });
        await this.paymentRepo.save(payment);

        if (method === PaymentMethod.BANKING && apartment.isActiveBank === true) {
            const QRCodeUrl = await this.generateQRCode(payment.id, payment.amount, apartment.bankAccountNumber, apartment.bankShortName);
            return { payment, QRCodeUrl };
        }

        return { payment, QRCodeUrl: null };
    }

    async findOne(id: number): Promise<Payment | null> {
        const payment = await this.paymentRepo.findOne({ where: { id } });
        if (!payment) throw new NotFoundException('PAYMENT_NOT_FOUND');
        return payment;
    }

    async get(id: number): Promise<{ payment: Payment; QRCodeUrl: string | null }> {
        const payment = await this.paymentRepo.findOne({
            where: { id },
            relations: ['bill', 'bill.room', 'bill.room.apartment'],
        });
        if (!payment) throw new NotFoundException('PAYMENT_NOT_FOUND');

        const apartment = payment.bill.room.apartment;

        let QRCodeUrl: string | null = null;
        if (payment.status === PaymentStatus.PENDING && payment.method === PaymentMethod.BANKING && apartment.isActiveBank === true) {
            QRCodeUrl = await this.generateQRCode(payment.id, payment.amount, apartment.bankAccountNumber, apartment.bankShortName);
        }
        return {
            payment,
            QRCodeUrl,
        }
    }
    async findAllOfBill(billId: number): Promise<Payment[]> {
        const payments = await this.paymentRepo.find({
            where: {
                bill: { id: billId }
            },
            relations: ['bill'],
            order: {
                createdAt: 'DESC',
            },
        });
        return payments;
    }

    async getPaymentMethod(userId: number, billId: number): Promise<PaymentMethod[]> {
        const bill = await this.billService.get(userId, billId);
        if (!bill) throw new NotFoundException('BILL_NOT_FOUND');

        let methods: PaymentMethod[] = [];
        if (bill.room.apartment.isActiveBank) {
            methods.push(PaymentMethod.BANKING);
        }
        methods.push(PaymentMethod.CASH);
        return methods;
    }

    async updateStatus(id: number, status: PaymentStatus) {
        const payment = await this.findOne(id);
        if (!payment) throw new NotFoundException('PAYMENT_NOT_FOUND');
        payment.status = status;
        await this.paymentRepo.save(payment);
    }

    async markAsCanceled(id: number): Promise<any> {
        const payment = await this.paymentRepo.findOne({
            where: { id, status: PaymentStatus.PENDING },
        });

        if (!payment) return false;

        payment.status = PaymentStatus.CANCELED;
        payment.canceledAt = new Date();

        await this.paymentRepo.save(payment);
        return payment;
    }

    async markAsFailed(id: number): Promise<boolean> {
        const result = await this.paymentRepo.update(
            { id },
            {
                status: PaymentStatus.FAILED,
            },
        );

        this.paymentGateway.notifyPayment(id, {
            message: 'PAYMENT_FAILED',
            status: PaymentStatus.FAILED,
        });

        return result.affected === 1;
    }

    async markAsPaid(id: number, amount: number) {
        const queryRunner = this.dataSource.createQueryRunner();

        await queryRunner.connect();
        await queryRunner.startTransaction();

        let payment: Payment | null = null;
        try {
            const paymentRepo = queryRunner.manager.getRepository(Payment);
            const billRepo = queryRunner.manager.getRepository(Bill);

            payment = await paymentRepo.findOne({
                where: { id },
                relations: ['bill'],
            });

            if (!payment) throw new NotFoundException('PAYMENT_NOT_FOUND');

            payment.status = PaymentStatus.PAID;
            payment.paidAt = new Date();
            payment.amount = amount;
            await paymentRepo.save(payment);

            const bill = payment.bill;
            bill.paidAmount += amount;

            if (bill.paidAmount >= bill.totalAmount) {
                bill.status = Bill.BILL_STATUS_PAID;
            } else {
                bill.status = Bill.BILL_STATUS_PARTIAL;
            }

            await billRepo.save(bill);

            await queryRunner.commitTransaction();

            this.paymentGateway.notifyPayment(payment.id, {
                message: 'PAYMENT_SUCCESS',
                amount: payment.amount,
                status: PaymentStatus.PAID,
            });
        } catch (error) {
            await queryRunner.rollbackTransaction();
            await this.markAsFailed(id);
            throw error;

        } finally {
            await queryRunner.release();
        }
    }

    async generateQRCode(id: number, amount: number, bankAccount: string, bankName: string): Promise<string> {
        const QRCodeUrl: string = `${this.baseQRCodeUrl}?acc=${bankAccount}&bank=${bankName}&amount=${amount}&des=TTHD${id}`;
        return QRCodeUrl;
    }
}
