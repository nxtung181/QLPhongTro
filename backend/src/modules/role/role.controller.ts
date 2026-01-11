import { Body, Controller, HttpStatus, Post } from "@nestjs/common";
import { RoleService } from "./role.service";
import { Public } from "src/common/decorators/public.decorator";

@Controller('role')
export class RoleController {
    constructor(
        private readonly roleService: RoleService,
    ) { }

    @Public()
    @Post()
    async create(@Body() name: string): Promise<any> {
        try {
            await this.roleService.create(name);
            return {
                status: HttpStatus.CREATED,
                message: 'CREATE_ROLE_SUCCESSFULLY'
            }
        } catch (error) {
            return {
                status: HttpStatus.BAD_REQUEST,
                message: error.message
            }
        }
    }
}