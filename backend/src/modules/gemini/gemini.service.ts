import { Injectable, Logger } from '@nestjs/common';
import {
  GenerationConfig,
  GoogleGenerativeAI,
  HarmBlockThreshold,
  HarmCategory,
  SafetySetting,
} from '@google/generative-ai';
import { SYSTEM_CONTRACT_FIELDS } from '../template/contract-variables.constant';

@Injectable()
export class GeminiService {
  private logger = new Logger(GeminiService.name);
  private model: any;
  private client: GoogleGenerativeAI;

  constructor() {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY not set');
    }

    this.logger.log('GEMINI_API_KEY loaded');
    this.client = new GoogleGenerativeAI(key);

    const safetySettings: SafetySetting[] = [
      {
        category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
        threshold: HarmBlockThreshold.BLOCK_NONE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
        threshold: HarmBlockThreshold.BLOCK_NONE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_NONE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
        threshold: HarmBlockThreshold.BLOCK_NONE,
      },
    ];

    const generationConfig: GenerationConfig = {
      maxOutputTokens: 65535,
      temperature: 0.2, 
    };

    this.model = this.client.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: generationConfig,
      safetySettings: safetySettings,
    });
  }

  async generateTemplateContractHtml(userPrompt: string): Promise<string> {
    const fieldsDescription = SYSTEM_CONTRACT_FIELDS.map(
      (f) => `- ${f.key}: ${f.desc}`,
    ).join('\n');

    const baseStyle = `
      <style>
        body { font-family: "Times New Roman", Times, serif; font-size: 13pt; line-height: 1.4; }
        .container { width: 100%; margin: 0 auto; padding: 20px; }
        .header { text-align: center; margin-bottom: 20px; }
        .header h3 { margin: 5px 0; font-size: 14pt; font-weight: bold; text-transform: uppercase; }
        .header h4 { margin: 5px 0; font-size: 13pt; font-weight: bold; }
        .contract-title { text-align: center; font-size: 18pt; font-weight: bold; margin: 25px 0 10px 0; text-transform: uppercase; }
        .section-title { font-weight: bold; font-size: 13pt; margin-top: 20px; margin-bottom: 10px; text-transform: uppercase; text-decoration: underline; }
        .info-row { margin-bottom: 5px; display: flex; }
        .info-label { font-weight: bold; min-width: 160px; }
        .info-content { flex: 1; }
        table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 12pt; }
        th, td { border: 1px solid black; padding: 6px; text-align: left; }
        th { background-color: #f2f2f2; text-align: center; }
        .signatures { margin-top: 40px; display: flex; justify-content: space-between; }
        .signature-box { width: 45%; text-align: center; }
        .bold { font-weight: bold; }
        .italic { font-style: italic; }
        .center { text-align: center; }
      </style>
    `;

    const systemInstruction = `
      Bạn là một chuyên gia soạn thảo hợp đồng thuê nhà. 
      Nhiệm vụ: Tạo mã HTML cho hợp đồng dựa trên yêu cầu người dùng.

      QUY TẮC BẮT BUỘC VỀ DỮ LIỆU (PLACEHOLDERS):
      Tuyệt đối KHÔNG điền dữ liệu giả (như "Nguyễn Văn A", "5 triệu").
      Chỉ được sử dụng các biến sau đây vào đúng vị trí:
      ${fieldsDescription}

      QUY TẮC BẮT BUỘC VỀ CẤU TRÚC HTML (Rất quan trọng):
      1. Output: Trả về trọn bộ thẻ <div class="container">...</div> và kèm thẻ <style> ở đầu. KHÔNG trả về thẻ <html>, <head>, <body> bao ngoài.
      
      2. Phần QUỐC HIỆU & TIÊU NGỮ (Căn giữa chuẩn):
         Phải dùng thẻ <div class="header"> để căn giữa, KHÔNG dùng bảng (table).
         Mẫu:
         <div class="header">
            <h3>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</h3>
            <h4>Độc lập - Tự do - Hạnh phúc</h4>
            <p>---o0o---</p>
         </div>

      3. Phần BẢNG DỊCH VỤ (Services):
         Bắt buộc phải tạo khung bảng, và đặt biến {{services}} vào trong thẻ <tbody>.
         Mẫu:
         <table>
            <thead>
                <tr>
                    <th>STT</th>
                    <th>Khoản mục</th>
                    <th>Đơn giá / Cách tính</th>
                </tr>
            </thead>
            <tbody>
                {{services}}
            </tbody>
         </table>

      QUY TẮC VỀ DYNAMIC DATA (RẤT QUAN TRỌNG):
      Nếu bạn tạo ra các biến Dynamic (dạng camelCase nằm trong {{ }}), bạn phải tự đặt cho nó một Nhãn (Label) tiếng Việt ngắn gọn, dễ hiểu.

      OUTPUT FORMAT (BẮT BUỘC JSON):
      Không trả về HTML thuần. Hãy trả về một JSON object duy nhất có cấu trúc sau:
      {
        "html": "<div class='container'>...nội dung html...</div>",
        "fieldConfig": {
           "bienLaThuNhat": "Tên hiển thị tiếng Việt 1",
           "bienLaThuHai": "Tên hiển thị tiếng Việt 2"
        }
      }
      Ví dụ: Nếu bạn dùng biến {{petPolicy}}, thì trong fieldConfig phải có "petPolicy": "Quy định thú cưng".
      5. Format:
         Sử dụng các class CSS: .section-title (cho tiêu đề điều khoản), .info-row (cho dòng thông tin), .signatures (cho phần ký tên).
    `;

    try {
      const result = await this.model.generateContent([
        systemInstruction,
        `Yêu cầu của người dùng: "${userPrompt}"`,
      ]);

      const response = await result.response;
      let text = response.text();

      this.logger.log(`Raw Gemini Response: ${text}`);
      text = text.replace(/```json|```html|```|^json/g, '').trim();

      const firstOpen = text.indexOf('{');
      const lastClose = text.lastIndexOf('}');
      if (firstOpen !== -1 && lastClose !== -1) {
        text = text.substring(firstOpen, lastClose + 1);
      }

      const parsed = JSON.parse(text);

      return parsed;
    } catch (error) {
      this.logger.error('Gemini API Error:', error);
      throw error;
    }
  }
}
