import { BadRequestException, HttpStatus, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Transaction } from './transaction.entity';
import { Repository } from 'typeorm';
import { PaymentService } from '../payment/payment.service';

@Injectable()
export class SepayService {
    private readonly logger = new Logger(SepayService.name);

    constructor(
        @InjectRepository(Transaction)
        private readonly transactionRepo: Repository<Transaction>,
        private readonly paymentService: PaymentService,
    ) { }

    async webhook(body: any, authorization: string): Promise<any> {
        if (!authorization || !authorization.startsWith('Apikey ')) {
            throw new UnauthorizedException('INVALID_HEADER');
        }

        const apiKey = authorization.replace('Apikey ', '').trim();
        if (apiKey !== process.env.SEPAY_API_KEY) {
            throw new UnauthorizedException('INVALID_API_KEY');
        }

        if (!body) {
            return {
                success: false,
                message: 'INVALID_DATA',
            }
        }

        const transaction = this.transactionRepo.create({
            sepayId: body.id,
            gateway: body.gateway,
            transactionDate: body.transactionDate,
            accountNumber: body.accountNumber,
            subAccount: body.subAccount,
            transferType: body.transferType,
            transferAmount: body.transferAmount,
            code: body.code,
            content: body.content,
            referenceCode: body.referenceCode,
            description: body.description,
        });

        try {
            await this.transactionRepo.save(transaction);

            const content = transaction.content;
            const match = content.match(/TTHD0*(\d+)\b/i);
            const paymentId = match ? parseInt(match[1], 10) : null;
            if(!paymentId) return;

            const amount = transaction.transferAmount;
            await this.paymentService.markAsPaid(paymentId, amount);

            this.logger.log(`Processed payment for Payment ID: ${paymentId} from Sepay webhook.`);

            return {
                success: true
            };
        } catch (error) {
            this.logger.error('Failed to process Sepay webhook', error);
            return {
                success: false,
                message: error.message
            };
        }

    }
}
