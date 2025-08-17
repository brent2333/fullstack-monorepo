import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
export declare class AuthService {
    private usersService;
    private jwtService;
    private configService;
    private transporter;
    constructor(usersService: UsersService, jwtService: JwtService, configService: ConfigService);
    generateOtp(email: string): Promise<{
        secret: string;
        token: string;
    }>;
    sendOtp(sendOtpDto: SendOtpDto): Promise<{
        message: string;
    }>;
    verifyOtp(verifyOtpDto: VerifyOtpDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            name: string;
            avatar: string;
            isEmailVerified: boolean;
        };
    }>;
    googleLogin(user: any): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            name: string;
            avatar: string;
            isEmailVerified: boolean;
        };
    }>;
    validateUser(payload: any): Promise<{
        id: string;
        email: string;
        name: string;
        avatar: string;
        isEmailVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
