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
import { TenantService } from './tenant.service';
import { CreateTenantDto, LinkTenantAccountDto, MovedTenantReq, TenantRes } from './tenant.dto';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('tenants')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Post()
  // @Roles('landlord')
  create(@Req() req, @Body() createData: CreateTenantDto): Promise<TenantRes> {
    const landlordId = req.user.id;
    return this.tenantService.create(landlordId, createData);
  }

  @Get('by-room/:roomId/active')
  async getActiveTenantsByRoom(@Param('roomId') roomId: number) {
    const result = await this.tenantService.findActiveByRoom(roomId);
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: result,
    };
  }

  @Put(':contractTenantId')
  update(
    @Req() req,
    @Param('contractTenantId') contractTenantId: number,
    @Body() updateData: Partial<CreateTenantDto>,
  ): Promise<TenantRes> {
    const landlordId = req.user.id;
    return this.tenantService.update(landlordId, contractTenantId, updateData);
  }

  @Put(':contractTenantId/moved')
  updateMovedContractTenant(
    @Req() req,
    @Param('contractTenantId') contractTenantId: number,
    @Body() data: MovedTenantReq,
  ): Promise<TenantRes> {
    return this.tenantService.updateMovedContractTenant(contractTenantId, data);
  }

  @Delete(':contractTenantId')
  delete(
    @Req() req,
    @Param('contractTenantId') contractTenantId: number,
  ): Promise<TenantRes> {
    const landlordId = req.user.id;
    return this.tenantService.delete(landlordId, contractTenantId);
  }

  @Post(':contractTenantId/account')
  linkTenantAccount(
    @Req() req,
    @Param('contractTenantId') contractTenantId: number,
    @Body() dto: LinkTenantAccountDto,
  ): Promise<TenantRes> {
    const landlordId = req.user.id;
    return this.tenantService.linkTenantAccount(landlordId, contractTenantId, dto);
  }

  @Delete(':contractTenantId/account')
  unlinkTenantAccount(
    @Req() req,
    @Param('contractTenantId') contractTenantId: number,
  ): Promise<TenantRes> {
    const landlordId = req.user.id;
    return this.tenantService.unlinkTenantAccount(landlordId, contractTenantId);
  }

  @Get('apartment/:apartmentId')
  getTenantsByApartment(
    @Req() req,
    @Param('apartmentId') apartmentId: number,
  ): Promise<TenantRes> {
    const landlordId = req.user.id;
    return this.tenantService.getTenantsByApartment(landlordId, apartmentId);
  }

  @Public()
  @Get('contract/:contractId')
  getTenantsByContractId(
    @Req() req,
    @Param('contractId') contractId: number,
  ): Promise<TenantRes> {
    // const landlordId = req.user.id;
    return this.tenantService.getTenantsByContractId(contractId);
  }
}
