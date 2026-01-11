import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Apartment } from './apartment.entity';
import {
  ApartmentRes,
  CreateApartmentDto,
} from './apartment.dto';
import { UserService } from '../user/user.service';
import axios from "axios";

@Injectable()
export class ApartmentService {
  constructor(
    @InjectRepository(Apartment)
    private readonly apartmentRepository: Repository<Apartment>,

    private userService: UserService,
  ) { }

  async create(
    landlordId: number,
    createData: CreateApartmentDto,
  ): Promise<ApartmentRes> {
    const apartment = this.apartmentRepository.create({
      name: createData.name,
      address: createData.address,
      numberOfFloors: createData.numberOfFloors,
      numberOfRooms: createData.numberOfRooms,
      note: createData.note,
      landlord: { id: landlordId },
    });

    const newApartment = await this.apartmentRepository.save(apartment);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'SUCCESS',
      data: newApartment,
    };
  }

  async findApartmentsByLandlordId(landlordId: number): Promise<ApartmentRes> {
    const apartments = await this.apartmentRepository.find({
      where: {
        landlord: { id: landlordId },
      },
      relations: ['rooms'],
    });

    const result = apartments.map((apartment) => {
      const total = apartment.rooms.length;
      const occupied = apartment.rooms.filter(
        (r) => r.status === 'occupied',
      ).length;
      const available = total - occupied;
      return {
        id: apartment.id,
        name: apartment.name,
        address: apartment.address,
        numberOfFloors: apartment.numberOfFloors,
        numberOfRooms: total,
        occupiedRooms: occupied,
        availableRooms: available,
        occupancyRate: total ? +(occupied / total).toFixed(2) : 0,
        note: apartment.note,
        bankName: apartment.bankName,
        bankShortName: apartment.bankShortName,
        bankBin: apartment.bankBin,
        bankAccountNumber: apartment.bankAccountNumber,
        bankOwnerName: apartment.bankOwnerName,
        isActiveBank: apartment.isActiveBank,
      };
    });
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: result,
    };
  }

  async findOne(id: number, landlordId: number): Promise<Apartment> {
    const apartment = await this.apartmentRepository.findOne({
      where: {
        id,
        landlord: { id: landlordId },
      },
    });
    if (!apartment) throw new NotFoundException(`APARTMENT_NOT_FOUND`);
    return apartment;
  }

  async findById(id: number): Promise<Apartment> {
    const apartment = await this.apartmentRepository.findOne({
      where: { id },
    });
    if (!apartment) throw new NotFoundException(`APARTMENT_NOT_FOUND`);
    return apartment;
  }

  async update(
    id: number,
    landlordId: number,
    updateData: Partial<Apartment>,
  ): Promise<ApartmentRes> {
    await this.findOne(id, landlordId);
    await this.apartmentRepository.update(id, updateData);
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: await this.findOne(id, landlordId),
    };
  }

  async delete(id: number, landlordId: number): Promise<ApartmentRes> {
    const apartment = await this.findOne(id, landlordId);
    await this.apartmentRepository.remove(apartment);
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: true,
    };
  }

  async getAllRoomsByApartmentId(apartmentId: number, landlordId: number) {
    const apartment = await this.apartmentRepository.findOne({
      where: {
        id: apartmentId,
        landlord: { id: landlordId },
      },
      relations: ['rooms'],
    });

    if (!apartment) {
      throw new NotFoundException('Apartment not found');
    }

    return apartment;
  }

  async checkLandlordApartment(landlordId: number, apartmentId: number) {
    return this.apartmentRepository.exists({
      where: {
        id: apartmentId,
        landlord: { id: landlordId },
      },
    });
  }

  async getApartmentOfBill(billId: number) {
    const apartment = await this.apartmentRepository
      .createQueryBuilder('apartment')
      .innerJoin('apartment.rooms', 'room')
      .innerJoin('room.bills', 'bill')
      .where('bill.id = :billId', { billId })
      .getOne();
    return apartment;
  }

  async getListBank() {
    const fs = await import('fs');
    const path = await import('path');

    const filePath = path.join(process.cwd(), 'storage', 'banks.json');
    const raw = fs.readFileSync(filePath, 'utf-8');

    const banks = JSON.parse(raw);

    return banks;
  }

  async getBankOwnerName(bankBin: string, accountNumber: string): Promise<string> {
    try {
      const response = await axios.post(
        "https://api.banklookup.net",
        {
          bank: bankBin,
          account: accountNumber
        },
        {
          headers: {
            "x-api-key": process.env.BANKLOOKUP_API_KEY!,
            "x-api-secret": process.env.BANKLOOKUP_API_SECRET!,
            "Content-Type": "application/json"
          }
        }
      );

      return response.data.data.ownerName;
    } catch (error: any) {
      console.error("Get bank owner name error:", error.response?.data || error.message);
      throw error;
    }
  }

  async updateApartmentBanking(
    id: number,
    bankName: string,
    bankShortName: string,
    bankBin: string,
    bankAccountNumber: string,
    bankOwnerName: string,
    isActiveBank: boolean
  ) {
    const result = await this.apartmentRepository.update(id, {
      bankName,
      bankShortName,
      bankBin,
      bankAccountNumber,
      bankOwnerName,
      isActiveBank,
    });

    return result.affected && result.affected > 0;
  }
}
