import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as speakeasy from 'speakeasy';
import * as nodemailer from 'nodemailer';
import { UsersService } from '../users/users.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

@Injectable()
export class AuthService {
  private transporter: nodemailer.Transporter;

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('SMTP_HOST'),
      port: this.configService.get('SMTP_PORT'),
      secure: false,
      auth: {
        user: this.configService.get('SMTP_USER'),
        pass: this.configService.get('SMTP_PASS'),
      },
    });
  }

  async generateOtp(email: string): Promise<{ secret: string; token: string }> {
    const secret = speakeasy.generateSecret({
      name: `Full-Stack App (${email})`,
      length: 32,
    });

    const token = speakeasy.totp({
      secret: secret.base32,
      encoding: 'base32',
      time: 30,
    });

    return { secret: secret.base32, token };
  }

  async sendOtp(sendOtpDto: SendOtpDto) {
    const { email } = sendOtpDto;
    
    let user = await this.usersService.findByEmail(email);
    
    const { secret, token } = await this.generateOtp(email);
    
    if (!user) {
      user = await this.usersService.create({
        email,
        otpSecret: secret,
      });
    } else {
      await this.usersService.update(user.id, {
        otpSecret: secret,
      });
    }

    await this.transporter.sendMail({
      from: this.configService.get('SMTP_USER'),
      to: email,
      subject: 'Your OTP Code',
      html: `
        <h1>Your OTP Code</h1>
        <p>Your one-time password is: <strong>${token}</strong></p>
        <p>This code will expire in 5 minutes.</p>
      `,
    });

    return { message: 'OTP sent successfully' };
  }

  async verifyOtp(verifyOtpDto: VerifyOtpDto) {
    const { email, otp } = verifyOtpDto;
    
    const user = await this.usersService.findByEmail(email);
    if (!user || !user.otpSecret) {
      throw new UnauthorizedException('Invalid OTP');
    }

    const verified = speakeasy.totp.verify({
      secret: user.otpSecret,
      encoding: 'base32',
      token: otp,
      window: 1,
      time: 30,
    });

    if (!verified) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    await this.usersService.update(user.id, {
      isEmailVerified: true,
      otpSecret: null,
    });

    const payload = { sub: user.id, email: user.email };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        isEmailVerified: true,
      },
    };
  }

  async googleLogin(user: any) {
    let existingUser = await this.usersService.findByProvider('google', user.id);
    
    if (!existingUser) {
      existingUser = await this.usersService.findByEmail(user.email);
      
      if (existingUser) {
        await this.usersService.update(existingUser.id, {
          provider: 'google',
          providerId: user.id,
          name: user.firstName + ' ' + user.lastName,
          avatar: user.picture,
          isEmailVerified: true,
        });
      } else {
        existingUser = await this.usersService.create({
          email: user.email,
          name: user.firstName + ' ' + user.lastName,
          avatar: user.picture,
          provider: 'google',
          providerId: user.id,
          isEmailVerified: true,
        });
      }
    }

    const payload = { sub: existingUser.id, email: existingUser.email };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: existingUser.id,
        email: existingUser.email,
        name: existingUser.name,
        avatar: existingUser.avatar,
        isEmailVerified: existingUser.isEmailVerified,
      },
    };
  }

  async validateUser(payload: any) {
    const user = await this.usersService.findOne(payload.sub);
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}