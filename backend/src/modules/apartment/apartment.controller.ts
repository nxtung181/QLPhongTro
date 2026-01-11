import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Req,
  HttpStatus,
} from '@nestjs/common';
import { Apartment } from './apartment.entity';
import { ApartmentService } from './apartment.service';
import { ApartmentRes, CreateApartmentDto } from './apartment.dto';
import { Public } from 'src/common/decorators/public.decorator';
import { Role } from '../role/role.entity';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('apartments')
export class ApartmentController {
  constructor(private readonly apartmentService: ApartmentService) { }

  @Post()
  create(
    @Req() req,
    @Body() createData: CreateApartmentDto,
  ): Promise<ApartmentRes> {
    const landlordId = req.user.id;
    return this.apartmentService.create(landlordId, createData);
  }


  @Get('banks')
  async getListBank(): Promise<any> {
    const listBanks = await this.apartmentService.getListBank();
    return {
      status: HttpStatus.OK,
      data: {
        listBanks
      }
    }
  }

  @Post('bankownername')
  async getBankOwnerName(
    @Body() body: {
      bankBin: string,
      accountNumber: string
    }
  ): Promise<any> {
    const ownerName = await this.apartmentService.getBankOwnerName(body.bankBin, body.accountNumber);
    return {
      status: HttpStatus.OK,
      data: {
        ownerName
      }
    }
  }

  @Get()
  // @Roles('landlord')
  findApartmentsByLandlordId(@Req() req): Promise<ApartmentRes> {
    const landlordId = req.user.id;
    return this.apartmentService.findApartmentsByLandlordId(landlordId);
  }

  @Get(':id')
  // @Roles('landlord')
  async findApartmentById(
    @Req() req,
    @Param('id') id: number,
  ): Promise<ApartmentRes> {
    const landlordId = req.user.id;
    const res = await this.apartmentService.findOne(id, landlordId);
    return {
      statusCode: HttpStatus.OK,
      message: 'Successful',
      data: res,
    };
  }

  @Put(':id')
  update(
    @Req() req,
    @Param('id') id: number,
    @Body() updateData: Partial<Apartment>,
  ): Promise<ApartmentRes> {
    const landlordId = req.user.id;
    return this.apartmentService.update(id, landlordId, updateData);
  }

  @Roles(Role.ROLE_LANDLORD)
  @Put(':id/bank')
  async updateBanking(
    @Param('id') id: number,
    @Body() body: {
      bankName: string,
      bankShortName: string,
      bankBin: string,
      bankAccountNumber: string,
      bankOwnerName: string,
      isActiveBank: boolean
    }
  ) {
    console.log(body)
    const updated = await this.apartmentService.updateApartmentBanking(
      id,
      body.bankName,
      body.bankShortName,
      body.bankBin,
      body.bankAccountNumber,
      body.bankOwnerName,
      body.isActiveBank
    )
    if (updated) {
      return {
        status: HttpStatus.OK,
        message: "UPDATE_BANK_SUCCESSFULLY"
      }
    }
    return {
      status: HttpStatus.BAD_REQUEST,
      message: "UPDATE_BANK_FAILED"
    }
  }

  @Delete(':id')
  delete(@Req() req, @Param('id') id: number): Promise<ApartmentRes> {
    const landlordId = req.user.id;
    return this.apartmentService.delete(id, landlordId);
  }

}
