import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  constructor(private mailerService: MailerService) {}

  /**
   * Gửi mail đơn giản (text)
   */
  async sendTextMail(to: string, subject: string, text: string) {
    return await this.mailerService.sendMail({
      to,
      subject,
      text,
    });
  }

  async sendHtmlMail(to: string, subject: string, html: string) {
  return this.mailerService.sendMail({
    to,
    subject,
    html,
  });
}


  /**
   * Gửi mail với template (HTML)
   */
  async sendTemplateMail(
    to: string,
    subject: string,
    templateName: string,
    context: any,
  ) {
    return await this.mailerService.sendMail({
      to,
      subject,
      template: templateName,
      context,                
    });
  }

  /**
   * Gửi OTP email
   */
  async sendOtpEmail(to: string, otp: string) {
    return await this.mailerService.sendMail({
      to,
      subject: 'Mã OTP xác thực',
      template: 'otp',
      context: { otp },
    });
  }
}
