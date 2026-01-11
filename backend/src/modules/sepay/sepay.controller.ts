import { Body, Controller, Get, Headers, HttpStatus, Param, Post } from '@nestjs/common';
import { SepayService } from './sepay.service';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('sepay')
export class SepayController {
    constructor(
        private readonly sepayService: SepayService
    ) { }

    @Public()
    @Post('webhook')
    async webhook(@Body() body: any, @Headers('authorization') authorization: string) {
        return this.sepayService.webhook(body, authorization);
    }
}
