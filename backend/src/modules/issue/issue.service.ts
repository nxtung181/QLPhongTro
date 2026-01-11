import { ConflictException, Injectable, NotAcceptableException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Issue, IssueStatus, IssueType } from './issue.entity';
import { UserService } from '../user/user.service';
import { ApartmentService } from '../apartment/apartment.service';
import { ContractService } from '../contract/services/contract.service';
import { Role } from '../role/role.entity';
import { IssueFilterQuery, IssueResponseDto, UpdateIssueRequestDto, UpdateIssueResponseDto } from './issue.dto';
import { isAdmin } from 'src/helpers/role.util';

@Injectable()
export class IssueService {
    constructor(
        @InjectRepository(Issue)
        private readonly issueRepo: Repository<Issue>,

        private userService: UserService,
        private apartmentService: ApartmentService,
        private contractService: ContractService
    ) { }

    private baseQuery(): SelectQueryBuilder<Issue> {
        return this.issueRepo
            .createQueryBuilder('issue')
            .leftJoinAndSelect('issue.sender', 'sender')
            .leftJoinAndSelect('issue.handler', 'handler')
            .leftJoinAndSelect('issue.apartment', 'apartment');
    }

    private applyIssueFilters(
        qb: SelectQueryBuilder<Issue>,
        query?: IssueFilterQuery
    ) {
        if (!query) return qb;

        const {
            status,
            type,
            keyword,
            anonymous,
            handleDate,
            handlerName,
            senderName,
        } = query;

        if (status) {
            qb.andWhere('issue.status = :status', { status });
        }

        if (type) {
            qb.andWhere('issue.type = :type', { type });
        }

        if (anonymous !== undefined) {
            qb.andWhere('issue.anonymous = :anonymous', { anonymous });
        }

        if (handlerName) {
            qb.andWhere('handler.name LIKE :handlerName', {
                handlerName: `%${handlerName}%`,
            });
        }

        if (senderName) {
            qb.andWhere('sender.name LIKE :senderName', {
                senderName: `%${senderName}%`,
            });
        }

        if (keyword) {
            qb.andWhere(
                '(issue.title LIKE :keyword OR issue.content LIKE :keyword)',
                { keyword: `%${keyword}%` }
            );
        }

        if (handleDate) {
            qb.andWhere('DATE(issue.handle_date) = :handleDate', { handleDate });
        }

        return qb;
    }

    private mapIssueResponse(issues: Issue[]): IssueResponseDto[] {
        return issues.map(issue => ({
            id: issue.id,
            title: issue.title,
            content: issue.content,
            type: issue.type,
            status: issue.status,
            response: issue.response,
            anonymous: issue.anonymous,
            handleDate: issue.handleDate,
            sender: issue.anonymous ? null : issue.sender,
            handler: issue.handler,
            createdAt: issue.createdAt,
            updatedAt: issue.updatedAt,
        }));
    }

    async create(
        senderId: number,
        title: string,
        content: string,
        type: IssueType,
        anonymous: boolean,
        apartmentId: number,
    ) {
        const sender = await this.userService.getTenantInApartment(apartmentId, senderId);
        const apartment = await this.apartmentService.findById(apartmentId);

        const issue = this.issueRepo.create({
            title,
            content,
            type,
            status: IssueStatus.PENDING,
            anonymous,
            sender,
            apartment,
        });

        await this.issueRepo.save(issue);
        return issue;
    }

    async getAllByApartment(
        apartmentId: number,
        query?: IssueFilterQuery
    ): Promise<IssueResponseDto[]> {

        const qb = this.baseQuery().where('apartment.id = :apartmentId', { apartmentId });
        this.applyIssueFilters(qb, query);
        qb.orderBy('issue.createdAt', 'DESC');

        return this.mapIssueResponse(await qb.getMany());
    }

    async getAllByTenant(
        apartmentId: number,
        senderId: number,
        query?: IssueFilterQuery
    ): Promise<IssueResponseDto[]> {

        const qb = this.baseQuery()
            .where('apartment.id = :apartmentId', { apartmentId })
            .andWhere('sender.id = :senderId', { senderId });
        this.applyIssueFilters(qb, query);
        qb.orderBy('issue.createdAt', 'DESC');

        return this.mapIssueResponse(await qb.getMany());
    }

    async get(id: number) {
        return this.issueRepo.findOne({
            where: { id },
            relations: ['sender', 'handler', 'apartment']
        });
    }

    async getCountByStatus(landlordId: number, apartmentId: number, status: IssueStatus) {
        const apartment = await this.apartmentService.findOne(apartmentId, landlordId);
        return this.issueRepo.count({
            where: {
                apartment: { id: apartment.id },
                status: status
            }
        })
    }

    async getAllType() {
        return Object.values(IssueType);
    }

    async getAllStatus() {
        return Object.values(IssueStatus);
    }

    async updateRequest(
        id: number,
        senderId: number,
        payload: UpdateIssueRequestDto,
    ) {
        const sender = await this.userService.findOne(senderId);

        const issue = await this.issueRepo.findOne({
            where: {
                id
            },
            relations: ['sender']
        });
        if (!issue) throw new NotFoundException('ISSUE_NOT_FOUND');
        if (issue.sender.id !== senderId && !isAdmin(sender)) throw new NotAcceptableException("NOT_PERMISSION");
        if (issue.status !== IssueStatus.PENDING) throw new NotAcceptableException('ISSUE_NOT_PENDING');

        if (payload.type !== undefined) issue.type = payload.type;
        if (payload.title !== undefined) issue.title = payload.title;
        if (payload.content !== undefined) issue.content = payload.content;
        if (payload.anonymous !== undefined) issue.anonymous = payload.anonymous;

        await this.issueRepo.save(issue);
        return issue;
    }

    async updateReponse(
        id: number,
        handlerId: number,
        payload: UpdateIssueResponseDto,
    ) {
        const issue = await this.issueRepo.findOne({
            where: {
                id
            },
            relations: ['apartment']
        });
        if (!issue) throw new NotFoundException('ISSUE_NOT_FOUND');

        const handler = await this.userService.getLandlordByApartment(handlerId, issue.apartment.id);
        if (!handler && !isAdmin(handler)) throw new NotAcceptableException("NOT_PERMISSION");

        if (payload.status !== undefined) issue.status = payload.status;
        if (payload.response !== undefined) issue.response = payload.response;
        if (payload.handleDate) issue.handleDate = new Date(payload.handleDate);

        issue.handler = handler;

        await this.issueRepo.save(issue);
        return issue;
    }

    async delete(id: number) {
        const issue = await this.issueRepo.findOneBy({ id });
        if (!issue) return false;
        if (issue.status !== IssueStatus.PENDING) throw new NotAcceptableException("ISSUE_NOT_PENDING");

        await this.issueRepo.delete(id);
        return true;
    }

}
