import { Controller, Post, Body } from '@nestjs/common';
import { SmsService } from './sms.service';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('sms')
export class SmsController {
    constructor(
        private readonly smsService: SmsService
    ) { }

    @Public()
    @Post('single')
    async sendSingle(@Body() body: { phone: string; text: string }) {
        return await this.smsService.sendSingleSMS(body.phone, body.text);
    }

    @Public()
    @Post('bulk')
    async sendBulk(@Body() body: { recipients: string[]; text: string }) {
        return await this.smsService.sendBulkSMS(body.recipients, body.text);
    }
}
