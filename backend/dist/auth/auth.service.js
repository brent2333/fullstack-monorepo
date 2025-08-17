"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const speakeasy = require("speakeasy");
const nodemailer = require("nodemailer");
const users_service_1 = require("../users/users.service");
let AuthService = class AuthService {
    constructor(usersService, jwtService, configService) {
        this.usersService = usersService;
        this.jwtService = jwtService;
        this.configService = configService;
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
    async generateOtp(email) {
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
    async sendOtp(sendOtpDto) {
        const { email } = sendOtpDto;
        let user = await this.usersService.findByEmail(email);
        const { secret, token } = await this.generateOtp(email);
        if (!user) {
            user = await this.usersService.create({
                email,
                otpSecret: secret,
            });
        }
        else {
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
    async verifyOtp(verifyOtpDto) {
        const { email, otp } = verifyOtpDto;
        const user = await this.usersService.findByEmail(email);
        if (!user || !user.otpSecret) {
            throw new common_1.UnauthorizedException('Invalid OTP');
        }
        const verified = speakeasy.totp.verify({
            secret: user.otpSecret,
            encoding: 'base32',
            token: otp,
            window: 1,
            time: 30,
        });
        if (!verified) {
            throw new common_1.UnauthorizedException('Invalid or expired OTP');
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
    async googleLogin(user) {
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
            }
            else {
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
    async validateUser(payload) {
        const user = await this.usersService.findOne(payload.sub);
        if (!user) {
            throw new common_1.UnauthorizedException();
        }
        return user;
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map