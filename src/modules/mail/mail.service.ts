import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';

@Injectable()
export class MailService {
  constructor(private readonly mailService: MailerService) {}

  public async sendEmails(to: string, otp: string): Promise<string> {
    return await this.mailService.sendMail({
      from: 'E-commerce',
      to,
      subject: 'Verification Code',
      html: `<div style="font-family:Arial,sans-serif; padding:20px; background:#f9f9f9;">
                <div style="max-width:600px; margin:auto; background:white; padding:30px; border-radius:20px; box-shadow:0 0 10px rgba(0,0,0,0.1);">
                    <h2 style="color:#4CAF50;">E-Commerce</h2>
                    <p style="font-size:16px; color:#333;">Your verification code is:</p>
                    <div style="font-size:32px; font-weight:bold; color:#4CAF50; margin:20px 0; justify-content: center; display: flex">${otp}</div>
                    <p style="font-size:14px; color:#777;">This code is valid for 5 minutes. Please don’t share it with anyone.</p>
                    <hr style="margin:30px 0;">
                    <p style="font-size:12px; color:#aaa;">If you didn’t request this, please ignore this email.</p>
                </div>
             </div>`,
    });
  }
}
