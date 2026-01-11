import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
  Req,
} from '@nestjs/common';
import { ContractService } from './services/contract.service';
import { Public } from 'src/common/decorators/public.decorator';
import {
  ContractRes,
  CreateDTO,
  UpdateDto,
} from './contract.dto';
import { PdfContractService } from './services/pdf-contract.service';

@Controller('contract')
export class ContractController {
  constructor(
    private readonly contractService: ContractService,
    private readonly pdfService: PdfContractService,
  ) {}

  @Post()
  async create(@Body() data: CreateDTO): Promise<any> {
    const res = await this.contractService.create(data);
    if (!res)
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'CREATE_CONTRACT_FAILED',
      };
    return {
      statusCode: HttpStatus.CREATED,
      message: 'CREATE_CONTRACT_SUCCESFULLY',
      data: { id: res.contractId, mainTenantId: res.mainTenantId },
    };
  }

  @Get('apartment/:apartmentId')
  findContractsByApartment(
    @Req() req,
    @Param('apartmentId') apartmentId: number,
  ): Promise<ContractRes> {
    const landlordId = req.user.id;
    return this.contractService.findContractsByApartment(
      landlordId,
      apartmentId,
    );
  }

  @Put(':contractId')
  async update(
    @Param('contractId') contractId: number,
    @Body() data: UpdateDto,
  ): Promise<ContractRes> {
    const updatedContract = await this.contractService.updateContract(
      contractId,
      data,
    );

    if (!updatedContract) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'UPDATE_CONTRACT_FAILED',
        data: null,
      };
    }
    return {
      statusCode: HttpStatus.OK,
      message: 'UPDATE_CONTRACT_SUCCESSFULLY',
      data: true,
    };
  }

  @Put(':contractId/renew')
  async renewContract(
    @Param('contractId') contractId: number,
  ): Promise<ContractRes> {
    const result = await this.contractService.renewContract(contractId);
    return {
      statusCode: HttpStatus.OK,
      message: 'RENEW_CONTRACT_SUCCESSFULLY',
      data: result,
    };
  }

  @Put(':contractId/end-contract')
  async endContract(
    @Param('contractId') contractId: number,
  ): Promise<ContractRes> {
    await this.contractService.endContract(contractId);
    return {
      statusCode: HttpStatus.OK,
      message: 'END_CONTRACT_SUCCESSFULLY',
      data: true,
    };
  }

  @Delete(':contractId')
  async delete(
    @Req() req,
    @Param('contractId') contractId: number,
  ): Promise<ContractRes> {
    // const  = req.user.id;
    return await this.contractService.delete(contractId);
  }

  // @Public()
  @Get('tenant')
  // @Roles('tenant')
  async findContractWithRoomServiceByTenantId(
    @Req() req,
  ): Promise<ContractRes> {
    const tenantId = req.user.id;
    const result =
      await this.contractService.findContractWithRoomServiceByTenantId(
        tenantId,
      );
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: result,
    };
  }

  @Get(':contractId/pdf')
  async getContractPdf(
    @Param('contractId') contractId: number,
  ): Promise<{ statusCode: number; message: string; data: string }> {
    const pdfBuffer = await this.pdfService.createContractPdf(contractId);
    const pdfBase64 = pdfBuffer.toString('base64');

    return {
      statusCode: HttpStatus.OK,
      message: 'GENERATE_CONTRACT_PDF_SUCCESSFULLY',
      data: pdfBase64,
    };
  }
}
