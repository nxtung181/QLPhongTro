import { Module, Global } from '@nestjs/common';
import { GeminiService } from './gemini.service';

@Global() // Đặt Global để đỡ phải import vào từng module con (tùy chọn)
@Module({
  providers: [GeminiService],
  exports: [GeminiService], // Export để module khác dùng được
})
export class GeminiModule {}