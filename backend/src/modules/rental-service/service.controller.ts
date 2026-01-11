import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Req,
  Query,
  HttpStatus,
} from '@nestjs/common';
import { ServiceRentalService } from './service.repo';
import { CreateServiceRentalDto, CreateServiceRoomDto, DeleteRoomServiceIds, ServiceRentalRes, UpdateRoomServiceArrayDto } from './service.dto';
import { Service } from './service.entity';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('services')
export class ServiceRentalController {
  constructor(private readonly serviceRentalSer: ServiceRentalService) { }

  @Post()
  // @Roles('landlord')
  create(
    @Req() req,
    @Body() createData: CreateServiceRentalDto,
  ): Promise<ServiceRentalRes> {
    const landlordId = req.user.id;
    return this.serviceRentalSer.create(landlordId, createData);
  }

  @Get('apartment/:apartmentId')
  // @Roles('landlord')
  getAllServiceRentalByApartmentId(
    @Req() req,
    @Param('apartmentId') apartmentId: number,
  ): Promise<ServiceRentalRes> {
    const landlordId = req.user.id;
    return this.serviceRentalSer.getAllServiceRentalByApartmentId(
      landlordId,
      apartmentId,
    );
  }

  @Get('room/:roomId/utility-reading-service')
  // @Roles('landlord')
  get(
    @Req() req,
    @Param('roomId') roomId: number,
  ): Promise<ServiceRentalRes> {
    return this.serviceRentalSer.getServicesByisUtilityReading(
      roomId,
    );
  }

  @Put(':serviceId')
  update(
    @Req() req,
    @Param('serviceId') serviceId: number,
    @Body() updateData: Partial<Service>,
  ): Promise<ServiceRentalRes> {
    const landlordId = req.user.id;
    return this.serviceRentalSer.update(landlordId, serviceId, updateData);
  }

  @Delete(':serviceId')
  delete(@Req() req, @Param('serviceId') serviceId: number): Promise<ServiceRentalRes> {
    const landlordId = req.user.id;
    return this.serviceRentalSer.delete(serviceId, landlordId);
  }


  @Post(':serviceId/rooms')
  // @Roles('landlord')
  applyServiceToRooms(
    @Req() req,
    @Param('serviceId') serviceId: number,
    @Body() createData: CreateServiceRoomDto,
  ): Promise<ServiceRentalRes> {
    const landlordId = req.user.id;
    return this.serviceRentalSer.applyServiceToRooms(landlordId, serviceId, createData);
  }

  @Get('room-services/apartment/:apartmentId')
  // @Roles('landlord')
  getAllRoomServicesByApartmentId(
    @Req() req,
    @Query('status') status: string,
    @Param('apartmentId') apartmentId: number,
  ): Promise<ServiceRentalRes> {
    const landlordId = req.user.id;
    return this.serviceRentalSer.getAllRoomServicesByApartmentId(
      landlordId,
      apartmentId,
      status
    );
  }

  @Put('room-services/update')
  // @Roles('landlord')
  async updateRoomServiceByIds(
    @Req() req,
    @Body() updateData: UpdateRoomServiceArrayDto,
  ): Promise<ServiceRentalRes> {
    const landlordId = req.user.id;
    const res = await this.serviceRentalSer.updateRoomServiceByIds(
      landlordId,
      updateData
    );
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: res
    }
  }

  @Delete('room-services/room/:roomId')
  // @Roles('landlord')
  deleteRoomServiceByIds(
    @Req() req,
    @Param('roomId') roomId: number,
  ): Promise<ServiceRentalRes> {
    const landlordId = req.user.id;
    return this.serviceRentalSer.deleteRoomServiceByIds(
      landlordId,
      roomId,
    );
  }

  @Public()
  @Get('units')
  async getAllUnits(): Promise<string[]> {
    return this.serviceRentalSer.getAllUnit();
  }
}
