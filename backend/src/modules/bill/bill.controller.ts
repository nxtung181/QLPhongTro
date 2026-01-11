import { Body, Controller, Delete, Get, HttpStatus, Param, Post, Put, Query, Req } from '@nestjs/common';
import { BillService } from './bill.service';
import { Public } from 'src/common/decorators/public.decorator';
import { Bill } from './entities/bill.entity';
import { plainToInstance } from 'class-transformer';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from '../role/role.entity';

@Controller('bill')
export class BillController {
    constructor(
        private readonly billService: BillService,
    ) { }

    @Post()
    async create(
        @Body() body: {
            roomId: number;
            month?: number;
            year?: number
        }
    ): Promise<any> {
        const bill = await this.billService.create(body);
        if (!bill) return {
            status: HttpStatus.BAD_REQUEST,
            message: "CREATE_BILL_UNSUCCESSFULLY"
        }
        return {
            status: HttpStatus.CREATED,
            message: "CREATE_BILL_SUCCESSFULLY",
            data: {
                bill: bill
            }
        }
    }

    @Roles(Role.ROLE_LANDLORD)
    @Post('/create/many')
    async createMany(
        @Body() body: {
            apartmentId: number;
            roomIds?: number[];
            month?: number;
            year?: number
        }
    ): Promise<any> {
        const { apartmentId, roomIds, month, year } = body;
        return this.billService.generateMonthlyBills(apartmentId, roomIds, month, year);
    }

    @Get('tenant')
    async getAllByTenant(
        @Req() req,
    ): Promise<any> {
        const bills = await this.billService.getAllByTenant(req.user.id);
        return {
            status: HttpStatus.OK,
            data: {
                bills: bills
            }
        }
    }

    @Get('/:id')
    async get(
        @Req() req,
        @Param('id') id: number
    ): Promise<any> {
        const bill = await this.billService.get(req.user.id, id);
        return {
            status: HttpStatus.CREATED,
            data: {
                bill: bill
            }
        }
    }

    @Get()
    async getAll(
        @Req() req,
        @Query('apartmentId') apartmentId: number,
        @Query('month') month: number,
        @Query('year') year: number,
    ): Promise<any> {
        const bills = await this.billService.getAll(req.user.id, apartmentId, month, year);
        return {
            status: HttpStatus.OK,
            data: {
                bills: bills
            }
        }
    }

    @Roles(Role.ROLE_LANDLORD)
    @Post('/issued')
    async confirm(
        @Req() req,
        @Body() body: {
            ids: number[]
        }
    ): Promise<any> {
        const confirmed = await this.billService.issuedBill(req.user.id, body.ids)
        if (!confirmed) {
            return {
                status: HttpStatus.BAD_REQUEST,
                message: "CONFIRM_BILL_UNSUCCESSFULLY",
            };
        }

        return {
            status: HttpStatus.OK,
            message: "CONFIRM_BILL_SUCCESSFULLY",
        };
    }

    @Roles(Role.ROLE_LANDLORD)
    @Delete(':id')
    async delete(@Param('id') id: number) {
        await this.billService.delete(id);
        return {
            message: 'BILL_DELETED_SUCCESSFULLY',
        };
    }

}
