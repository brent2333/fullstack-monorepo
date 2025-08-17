import { PrismaService } from '../common/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createUserDto: CreateUserDto): Promise<{
        id: string;
        email: string;
        name: string | null;
        avatar: string | null;
        provider: string | null;
        providerId: string | null;
        isEmailVerified: boolean;
        otpSecret: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findAll(): Promise<{
        id: string;
        email: string;
        name: string;
        avatar: string;
        isEmailVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        email: string;
        name: string;
        avatar: string;
        isEmailVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findByEmail(email: string): Promise<{
        id: string;
        email: string;
        name: string | null;
        avatar: string | null;
        provider: string | null;
        providerId: string | null;
        isEmailVerified: boolean;
        otpSecret: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findByProvider(provider: string, providerId: string): Promise<{
        id: string;
        email: string;
        name: string | null;
        avatar: string | null;
        provider: string | null;
        providerId: string | null;
        isEmailVerified: boolean;
        otpSecret: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    update(id: string, updateUserDto: UpdateUserDto): Promise<{
        id: string;
        email: string;
        name: string;
        avatar: string;
        isEmailVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    remove(id: string): Promise<{
        id: string;
        email: string;
        name: string | null;
        avatar: string | null;
        provider: string | null;
        providerId: string | null;
        isEmailVerified: boolean;
        otpSecret: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
