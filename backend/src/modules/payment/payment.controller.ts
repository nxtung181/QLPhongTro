import { Body, Controller, Get, HttpStatus, Param, Post, Put, Query, Req } from '@nestjs/common';
import { Public } from 'src/common/decorators/public.decorator';
import { PaymentService } from './payment.service';
import { PaymentMethod } from './payment.entity';
import { Role } from '../role/role.entity';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('payment')
export class PaymentController {

    constructor(
        private readonly paymentService: PaymentService
    ) { }

    @Post('create')
    async create(
        @Req() req,
        @Body() body: {
            billId: number,
            method: PaymentMethod,
            amount?: number
        }
    ): Promise<any> {
        const { payment, QRCodeUrl } = await this.paymentService.create(req.user.id, body);
        if (!payment) {
            return {
                statusCode: HttpStatus.BAD_REQUEST,
                message: 'PAYMENT_CREATION_FAILED',
            };
        }
        return {
            statusCode: HttpStatus.CREATED,
            data: {
                payment,
                QRCodeUrl,
            },
        };
    }

    @Get(':id')
    async get(@Param('id') id: number): Promise<any> {
        const { payment, QRCodeUrl } = await this.paymentService.get(id);
        return {
            statusCode: HttpStatus.OK,
            data: {
                payment,
                QRCodeUrl,
            },
        };
    }

    @Get('bill/:billId')
    async findAllOfBill(@Param('billId') billId: number): Promise<any> {
        const payments = await this.paymentService.findAllOfBill(billId);
        return {
            statusCode: HttpStatus.OK,
            data: payments,
        };
    }

    // @Roles(Role.ROLE_LANDLORD)
    @Post(':id/paid')
    async markAsPaid(
        @Param('id') id: number,
        @Body('amount') amount: number,
    ): Promise<any> {
        await this.paymentService.markAsPaid(id, amount);
        return {
            statusCode: HttpStatus.OK,
            message: 'PAYMENT_PAID',
        };
    }

    @Post(':id/canceled')
    async markAsCanceled(
        @Param('id') id: number,
    ): Promise<any> {
        const payment = await this.paymentService.markAsCanceled(id);
        return {
            statusCode: HttpStatus.OK,
            data: payment,
        };
    }

    @Post('method')
    async getPaymentMethods(
        @Req() req,
        @Body('billId') billId: number
    ): Promise<any> {
        const methods = await this.paymentService.getPaymentMethod(req.user.id, billId);
        return {
            statusCode: HttpStatus.OK,
            data: methods,
        };
    }
}
