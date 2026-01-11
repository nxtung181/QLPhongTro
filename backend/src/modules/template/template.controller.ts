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
import { Public } from 'src/common/decorators/public.decorator';

import { TemplateService } from './template.service';
import { PreviewTemplateDto, SaveTemplateDto, TemplateRes } from './template.dto';
import { Template } from './template.entity';

@Controller('template')
export class TemplateController {
  constructor(private readonly templateService: TemplateService) {}

  @Public()
  @Post('preview')
  async previewTemplate(@Body() dto: PreviewTemplateDto) : Promise<TemplateRes> {
    const res = await this.templateService.previewTemplate(dto.prompt);
    return {
      statusCode: HttpStatus.OK,
      message: 'Success',
      data: res,
    };
  }

  @Post()
  async saveTemplate(@Req() req, @Body() dto: SaveTemplateDto) : Promise<TemplateRes>{
    const userId = req.user.id;
    const res = await this.templateService.saveTemplate(userId, dto);
    return {
      statusCode: HttpStatus.OK,
      message: 'Success',
      data: res,
    };
  }

  @Put(':id')
  async update(@Req() req, @Param("id") id: number, @Body() dto: Partial<Template>) : Promise<TemplateRes>{
    const userId = req.user.id;
    await this.templateService.update(userId, id, dto);
    return {
      statusCode: HttpStatus.OK,
      message: 'Success',
      data: true
    };
  }

  
  @Delete(':id')
  async delete(@Req() req, @Param("id") id: number) : Promise<TemplateRes>{
    const userId = req.user.id;
    await this.templateService.delete(userId, id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Success',
      data: true
    };
  }

  @Get('list')
  async getTemplates(@Req() req) : Promise<TemplateRes> {
    const userId = req.user.id;
    const res = await this.templateService.findTemplates(userId);
    return {
      statusCode: HttpStatus.OK,
      message: 'Success',
      data: res,
    };
  }

  @Get(':id/inspect')
  async inspectTemplate(@Param('id') id: number) : Promise<TemplateRes>{
    const res = await this.templateService.inspectTemplate(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Success',
      data: res,
    };
  }
}
