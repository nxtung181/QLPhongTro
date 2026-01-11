import {
    Body,
    Controller,
    Delete,
    Get,
    HttpStatus,
    Param,
    Patch,
    Post,
    Put,
    Query,
    Req,
} from '@nestjs/common';
import { IssueService } from './issue.service';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from '../role/role.entity';
import { IssueStatus, IssueType } from './issue.entity';
import { UpdateIssueRequestDto, UpdateIssueResponseDto } from './issue.dto';

@Controller('issues')
export class IssueController {
    constructor(private readonly issueService: IssueService) { }

    @Roles(Role.ROLE_TENANT, Role.ROLE_ADMIN, Role.ROLE_LANDLORD)
    @Post()
    async create(
        @Req() req,
        @Body() body: {
            title: string;
            content: string;
            type: IssueType;
            anonymous: boolean;
            apartmentId: number;
        },
    ) {
        const issue = await this.issueService.create(
            req.user.id,
            body.title,
            body.content,
            body.type,
            body.anonymous,
            body.apartmentId,
        );
        if (!issue) return {
            status: HttpStatus.BAD_REQUEST,
            message: 'CREATE_ISSUE_UNSUCCESSFULLY',
        }
        return {
            status: HttpStatus.OK,
            message: "CREATE_ISSUE_SUCCESSFULLY",
            data: issue
        }
    }

    @Roles(Role.ROLE_LANDLORD)
    @Get('apartment/:apartmentId')
    async getAllByApartment(
        @Param('apartmentId') apartmentId: number,
        @Query() query: {
            status?: string;
            type?: string;
            keyword?: string;
            anonymous?: boolean;
            handleDate?: string;
            handlerName?: string;
            senderName?: string
        },
    ) {
        const issues = await this.issueService.getAllByApartment(+apartmentId, query);
        if (!issues || issues.length === 0) return {
            status: HttpStatus.NOT_FOUND,
            message: 'NOT_FOUND_ANY_ISSUE',
            data: issues
        }
        return {
            status: HttpStatus.OK,
            message: 'GET_LIST_ISSUE_BY_APARTMENT',
            data: issues
        }
    }

    @Roles(Role.ROLE_TENANT)
    @Get('apartment/:apartmentId/tenant')
    async getAllByTenant(
        @Param('apartmentId') apartmentId: number,
        @Req() req,
        @Query() query: {
            status?: string;
            type?: string;
            keyword?: string;
            anonymous: boolean;
            handleDate: string;
            handlerId?: number;
        },
    ) {
        const issues = await this.issueService.getAllByTenant(+apartmentId, +req.user.id, query);
        if (!issues || issues.length === 0) return {
            status: HttpStatus.NOT_FOUND,
            message: 'NOT_FOUND_ANY_ISSUE',
            data: issues
        }
        return {
            status: HttpStatus.OK,
            message: 'GET_LIST_ISSUE_BY_TENANT',
            data: issues
        }
    }

    @Get(':id')
    async get(id: number) {
        const issue = await this.issueService.get(id);
        if (!issue) return {
            status: HttpStatus.NOT_FOUND,
            message: 'NOT_FOUND_ISSUE',
            data: null
        }
        return {
            status: HttpStatus.OK,
            message: 'GET_ISSUE',
            data: issue
        }
    }

    @Roles(Role.ROLE_LANDLORD)
    @Get('/count/apartment/:apartmentId')
    async getCountByStatus(
        @Req() req,
        @Param('apartmentId') apartmentId: number,
        @Query() query: {
            status: IssueStatus;
        },
    ) {
        const countIssues = await this.issueService.getCountByStatus(req.user.id, +apartmentId, query.status);
        return {
            status: HttpStatus.OK,
            message: 'COUNT_ISSUE_BY_APARTMENT',
            data: countIssues
        }
    }

    @Get('types')
    getTypes() {
        const types = this.issueService.getAllType();
        return {
            status: HttpStatus.OK,
            messsage: 'GET_ISSUE_TYPE_SUCCESSFULLY',
            data: types
        }
    }

    @Get('statuses')
    getStatuses() {
        const statuses = this.issueService.getAllStatus();
        return {
            status: HttpStatus.OK,
            messsage: 'GET_ISSUE_TYPE_SUCCESSFULLY',
            data: statuses
        }
    }

    @Roles(Role.ROLE_TENANT)
    @Put(':id/request')
    async updateRequest(
        @Param('id') id: number,
        @Req() req,
        @Body() body: UpdateIssueRequestDto
    ) {
        const issue = await this.issueService.updateRequest(
            +id,
            req.user.id,
            body
        );
        if (!issue) return {
            status: HttpStatus.BAD_REQUEST,
            message: 'UPDATE_ISSUE_UNSUCCESSFULLY',
        }
        return {
            status: HttpStatus.OK,
            message: "UPDATE_ISSUE_SUCCESSFULLY",
            data: issue
        }
    }

    @Roles(Role.ROLE_LANDLORD)
    @Put(':id/response')
    async updateResponse(
        @Param('id') id: number,
        @Req() req,
        @Body() body: UpdateIssueResponseDto
    ) {
        const issue = await this.issueService.updateReponse(
            +id,
            req.user.id,
            body
        );
        if (!issue) return {
            status: HttpStatus.BAD_REQUEST,
            message: 'UPDATE_ISSUE_UNSUCCESSFULLY',
        }
        return {
            status: HttpStatus.OK,
            message: "UPDATE_ISSUE_SUCCESSFULLY",
            data: issue
        }
    }

    @Roles(Role.ROLE_TENANT)
    @Delete(':id')
    async remove(
        @Param('id') id: number,
    ) {
        const isDelete = await this.issueService.delete(+id);
        if (!isDelete) {
            return {
                status: HttpStatus.BAD_REQUEST,
                message: "DELETE_UNSUCCESSFULLY"
            }
        }
        return {
            status: HttpStatus.OK,
            message: "DELETE_SUCCESSFULLY"
        }
    }

}
