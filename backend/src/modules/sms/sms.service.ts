import { Injectable, Logger } from '@nestjs/common';
import { Sms } from './sms.entity';
import * as MoceanSDK from 'mocean-sdk';

@Injectable()
export class SmsService {
    private readonly logger = new Logger(SmsService.name);

    private readonly mocean = new MoceanSDK({
        apiKey: process.env.MOCEAN_API_KEY,
        apiSecret: process.env.MOCEAN_API_SECRET,
    });

    private readonly sender = process.env.MOCEAN_FROM || 'MY_BRAND';

    async sendSingleSMS(to: string, text: string) {
        return this.sendToMocean(to, text);
    }

    async sendBulkSMS(recipients: string[], text: string) {
        const jobs = recipients.map(to =>
            this.sendToMocean(to, text)
                .then(result => ({
                    status: Sms.STATUS_FULLFILLED,
                    to,
                    result,
                }))
                .catch(error => ({
                    status: Sms.STATUS_REJECTED,
                    to,
                    error,
                }))
        );

        const results = await Promise.all(jobs);

        const success = results.filter(
            (r): r is { status: typeof Sms.STATUS_FULLFILLED; to: string; result: any } =>
                r.status === Sms.STATUS_FULLFILLED,
        );
        const failed = results.filter(
            (r): r is { status: typeof Sms.STATUS_REJECTED; to: string; error: any } =>
                r.status === Sms.STATUS_REJECTED,
        );

        const summary = {
            success: success.length,
            failed: failed.length,
            failedNumbers: failed.map(f => ({
                to: f.to,
                error: f.error,
            })),
        };

        this.logger.log(`Bulk SMS Result: ${JSON.stringify(summary)}`);

        return summary;
    }

    private async sendToMocean(to: string, text: string) {
        try {
            const res = await this.mocean.sms.send({
                moceanFrom: this.sender,
                moceanTo: to,
                moceanText: text,
            });

            this.logger.log(`SMS sent to ${to}: ${JSON.stringify(res)}`);
            return res;
        } catch (err) {
            this.logger.error(`Failed to send SMS to ${to}: ${err.message}`);
            throw err;
        }
    }


    // NOTE: chưa test OTP
    /**
     * Gửi OTP tới số điện thoại
     * @param to số điện thoại nhận
     * @param brand tên hiển thị OTP (mocean-brand)
     * @param length độ dài OTP (mặc định 6)
     * @param validity thời gian hiệu lực OTP (giây, mặc định 300s)
     */
    async sendOtp(
        to: string,
        brand: string, // tên người dùng, ví dụ: brand = "VNS" => Your VNS verification code is 123456
    ): Promise<any> {
        try {
            const res = await this.mocean.verify.request({
                moceanTo: to,
                moceanBrand: brand,
                moceanRequestNl: 1,
            });

            this.logger.log(`OTP sent to ${to}: ${JSON.stringify(res)}`);
            return res;
        } catch (err) {
            this.logger.error(`Failed to send OTP to ${to}: ${err.message}`);
            throw err;
        }
    }

    /**
     * Xác thực OTP
     * @param reqid request ID trả về từ sendOtp
     * @param code OTP người dùng nhập
     */
    async verifyOtp(reqid: string, code: string): Promise<any> {
        try {
            const res = await this.mocean.verify.check({
                moceanReqId: reqid,
                moceanCode: code,
            });

            this.logger.log(`OTP verification result: ${JSON.stringify(res)}`);
            return res;
        } catch (err) {
            this.logger.error(`OTP verification failed: ${err.message}`);
            throw err;
        }
    }
}
