import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import * as puppeteer from 'puppeteer';
import { Contract } from '../entities/contract.entity';
import { ContractTenant } from '../entities/contract-tenant.entity';
import { RoomService, Status } from '../../rental-service/service.entity';
import { numberToVietnamese } from 'src/helpers/number-to-vietnamese';
import { getBrowser } from 'src/common/puppeteer/puppeteer.provider';

@Injectable()
export class PdfContractService {
  private cachedDefaultTemplate: string;

  constructor(
    @InjectRepository(Contract)
    private contractRepo: Repository<Contract>,

    @InjectRepository(RoomService)
    private roomServiceRepo: Repository<RoomService>,
  ) {}

  loadDefaultTemplate(): string {
    if (!this.cachedDefaultTemplate) {
      this.cachedDefaultTemplate = fs.readFileSync(
        path.join(
          process.cwd(),
          'src/modules/contract/templates/default-template.html',
        ),
        'utf8',
      );
    }
    return this.cachedDefaultTemplate;
  }

  formatMoney(amount: number): string {
    return new Intl.NumberFormat('vi-VN').format(amount || 0);
  }

  formatDate(dateStr: string | Date): string {
    if (!dateStr) return '.../.../....';
    const d = new Date(dateStr);
    const day = `0${d.getDate()}`.slice(-2);
    const month = `0${d.getMonth() + 1}`.slice(-2);
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }

  async getContractFullData(contractId: number) {
    const contract = await this.contractRepo.findOne({
      where: { id: contractId },
      relations: [
        'room',
        'room.apartment',
        'room.apartment.landlord',
        'contractTenants',
        'contractTenants.tenant',
        'template',
      ],
    });

    if (!contract) throw new NotFoundException('Contract not found');

    const mainTenantData =
      contract.contractTenants.find((t) => t.isMain) ||
      contract.contractTenants[0];

    const roomServices = await this.roomServiceRepo.find({
      where: { room: { id: contract.room.id }, status: Status.ACTIVE },
      relations: ['service'],
    });

    return {
      contract,
      mainTenant: mainTenantData?.tenant,
      roomServices,
      room: contract.room,
      apartment: contract.room.apartment,
      landlord: contract.room.apartment.landlord,
    };
  }

  async generateContractHtml(contractId: number): Promise<string> {
    const { contract, mainTenant, roomServices, room, apartment, landlord } =
      await this.getContractFullData(contractId);

    let htmlContent = '';

    if (contract.template && contract.template.content) {
      htmlContent = contract.template.content;
    } else {
      htmlContent = this.loadDefaultTemplate();
    }

    const createdDate = new Date(contract.createdAt);

    const servicesHtml = roomServices
      .map(
        (rs, index) =>
          `<tr>
            <td style="text-align: center;">${index + 1}</td>
            <td>${rs.service.name}</td>
            <td>${this.formatMoney(rs.price)} / ${rs.service.unit}</td>
           </tr>`,
      )
      .join('');

    const contractTypeText =
      contract.contractType === 'fixed' ? 'Cố định' : 'Tự động gia hạn';

    const systemDataMap: Record<string, any> = {
      '{{contractNumber}}': `HĐ-${contract.id}`,
      '{{createDateDay}}': `0${createdDate.getDate()}`.slice(-2),
      '{{createDateMonth}}': `0${createdDate.getMonth() + 1}`.slice(-2),
      '{{createDateYear}}': createdDate.getFullYear(),

      '{{landlordName}}':
        landlord?.name?.toUpperCase() || '....................',
      '{{landlordPhone}}': landlord?.phone || '....................',
      '{{landlordIdentity}}': landlord?.citizenId || '....................',
      '{{landlordIssueDate}}': '.../.../....',
      '{{landlordIssuePlace}}': '....................',
      '{{landlordBankNumber}}': apartment.bankAccountNumber || '....................',
      '{{landlordBankName}}': apartment.bankName || '....................',

      '{{tenantName}}':
        mainTenant?.name?.toUpperCase() || '....................',
      '{{tenantPhone}}': mainTenant?.phone || '....................',
      '{{tenantBirthDate}}': this.formatDate(mainTenant?.birthOfDate),
      '{{tenantIdentity}}': mainTenant?.citizenId || '....................',
      '{{tenantPermanentAddress}}':
        mainTenant?.address || '....................',
      '{{tenantIssueDate}}': '.../.../....',
      '{{tenantIssuePlace}}': '....................',

      '{{roomName}}': room.name,
      '{{apartmentAddress}}': apartment.address,
      '{{roomArea}}': room.area,
      '{{maxOccupancy}}': room.maxOccupancy,

      '{{rentPeriod}}': contract.rentPeriod,
      '{{startDate}}': this.formatDate(contract.startDate),
      '{{endDate}}': this.formatDate(contract.endDate),
      '{{contractType}}': contractTypeText,

      '{{rentalPrice}}': this.formatMoney(contract.rentalPrice),
      '{{rentalPriceWords}}': `(Bằng chữ: ${numberToVietnamese(contract.rentalPrice)} đồng)`,
      '{{paymentPeriod}}': contract.paymentPeriod,

      '{{deposit}}': this.formatMoney(contract.depositAmount),
      '{{depositWords}}': `(Bằng chữ: ${numberToVietnamese(contract.depositAmount)} đồng)`,

      '{{services}}': servicesHtml,
      '{{note}}': contract.note || 'Không có',
    };

    Object.keys(systemDataMap).forEach((key) => {
      const val = String(systemDataMap[key]);
      htmlContent = htmlContent.split(key).join(val);
    });

    const dynamicData = contract.dynamicData || {};
    Object.keys(dynamicData).forEach((key) => {
      const placeholder = `{{${key}}}`;
      const val = String(dynamicData[key] || '....................');
      htmlContent = htmlContent.split(placeholder).join(val);
    });

    return htmlContent;
  }

  async createContractPdf(contractId: number): Promise<Buffer> {
    const html = await this.generateContractHtml(contractId);
    return this.generatePdf(html);
  }

  async generatePdf(html: string): Promise<Buffer> {
    const browser = await getBrowser();
    const page = await browser.newPage();

    await page.setContent(html, {
      waitUntil: 'domcontentloaded',
    });

    const pdfUint8 = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '15mm',
        bottom: '15mm',
        left: '15mm',
        right: '15mm',
      },
    });

    await page.close();
    return Buffer.from(pdfUint8);
  }
}
