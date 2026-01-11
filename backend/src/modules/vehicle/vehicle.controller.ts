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
import { VehicleService } from './vehicle.service';
import { CreateVehicleDto, UpdateVehicleDto } from './vehicle.dto';
import { Vehicle } from './vehicle.entity';

@Controller('vehicle')
export class VehicleController {
  constructor(private readonly vehicleService: VehicleService) {}

  @Post()
  async create(@Body() body: CreateVehicleDto) {
    const result = await this.vehicleService.create(body);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'CREATED',
      data: result.id,
    };
  }

  @Get('by-apartment/:apartmentId')
  async getVehiclesByApartment(@Param('apartmentId') apartmentId: number) {
    const result = await this.vehicleService.findByApartment(apartmentId);
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: result,
    };
  }

  @Get('by-tenant')
  async getByTenant(@Req() req) {
    const tenantId = req.user.id;

    const result = await this.vehicleService.findByTenantId(tenantId);
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: result,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: number) {
    await this.vehicleService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: true,
    };
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() body: UpdateVehicleDto) {
    const result = await this.vehicleService.update(id, body);
    return {
      statusCode: HttpStatus.OK,
      message: 'UPDATED',
      data: result,
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: number) {
    await this.vehicleService.remove(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'DELETED',
      data: id,
    };
  }
}
