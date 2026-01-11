import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { Template } from './template.entity';
import { Repository } from 'typeorm';
import { GeminiService } from '../gemini/gemini.service';
import { InjectRepository } from '@nestjs/typeorm';
import { SaveTemplateDto, TemplateRes } from './template.dto';
import { SYSTEM_CONTRACT_FIELDS } from './contract-variables.constant';
import * as path from 'path';
import * as fs from 'fs';

@Injectable()
export class TemplateService {
  constructor(
    @InjectRepository(Template)
    private readonly templateRepository: Repository<Template>,
    private readonly geminiService: GeminiService,
  ) {}

  async seedDefaultTemplate(userId: number) {
    const filePath = path.join(
      process.cwd(),
      'src/modules/contract/templates/default-template.html',
    );

    if (fs.existsSync(filePath)) {
      const htmlContent = fs.readFileSync(filePath, 'utf8');

      const defaultTemplate = this.templateRepository.create({
        name: 'Mẫu hợp đồng mặc định',
        content: htmlContent,
        isSystem: true,
        isActive: true,
        user: { id: userId },
      });

      await this.templateRepository.save(defaultTemplate);
      console.log('>>> Đã khởi tạo mẫu hợp đồng mặc định vào DB');
    }
  }
  async previewTemplate(prompt: string) {
    const res = await this.geminiService.generateTemplateContractHtml(prompt);
    return res;
  }
  async saveTemplate(userId: number, dto: SaveTemplateDto) {
    const template = this.templateRepository.create({
      name: dto.name,
      content: dto.content,
      fieldConfig: dto.fieldConfig || {},
      isSystem: false,
      user: { id: userId },
    });
    return this.templateRepository.save(template);
  }

  async update(
    landlordId: number,
    id: number,
    updateData: Partial<Template>,
  ): Promise<boolean> {
    const template = await this.templateRepository.findOne({
      where: { id },
    });
    if (!template) throw new NotFoundException('Template not found');
    if (updateData.isActive === true) {
      await this.templateRepository.update(
        {
          user: { id: landlordId },
        },
        { isActive: false },
      );
    }
    await this.templateRepository.update(id, updateData);
    return true;
  }
  async delete(landlordId: number, id: number): Promise<boolean> {
    const template = await this.templateRepository.findOne({
      where: { id, user: { id: landlordId } },
    });
    if (!template) throw new NotFoundException('Template not found');
    await this.templateRepository.remove(template);
    return true;
  }

  async inspectTemplate(templateId: number) {
    const template = await this.templateRepository.findOne({
      where: { id: templateId },
    });
    if (!template) throw new NotFoundException('Template not found');
    const regex = /{{(.*?)}}/g;
    const foundFields = new Set<string>();
    let match;
    while ((match = regex.exec(template.content)) !== null) {
      foundFields.add(match[1].trim());
    }
    const systemFieldMap = new Map<string, string>();
    SYSTEM_CONTRACT_FIELDS.forEach((f) => {
      const cleanKey = f.key.replace(/{{|}}/g, '');
      systemFieldMap.set(cleanKey, f.desc || cleanKey);
    });

    const savedConfig = template.fieldConfig || {};

    const allFields = Array.from(foundFields).map((field) => {
      const systemLabel = systemFieldMap.get(field);

      if (systemLabel) {
        return {
          key: field,
          label: systemLabel,
          type: 'SYSTEM',
        };
      }

      let label = savedConfig[field];
      if (!label) {
        label = this.formatLabelFallback(field);
      }

      return {
        key: field,
        label: label,
        type: 'DYNAMIC',
      };
    });

    return {
      templateId: template.id,
      fields: allFields,
    };
  }

  private formatLabelFallback(key: string): string {
    let label = key.replace(/([A-Z])/g, ' $1');
    return label.charAt(0).toUpperCase() + label.slice(1);
  }

  async findTemplates(userId: number) {
    const templates = await this.templateRepository.find({
      where: [{ user: { id: userId } }, { isSystem: true }],
    });

    return templates;
  }
}
