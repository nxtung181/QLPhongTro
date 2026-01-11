import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GeminiModule } from '../gemini/gemini.module';
import { Template } from '../template/template.entity';
import { TemplateController } from './template.controller';
import { TemplateService } from './template.service';
@Module({
  imports: [TypeOrmModule.forFeature([Template]), GeminiModule],
  controllers: [TemplateController],
  providers: [TemplateService],
  exports: [TemplateService],
})
export class TemplateModule {}
