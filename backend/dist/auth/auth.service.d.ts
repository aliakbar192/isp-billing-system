import { UsersService } from '../users/users.service';
import { JwtService } from '../common/services/jwt.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { IUser } from '../common/interfaces/user.interface';
export declare class AuthService {
    private usersService;
    private jwtService;
    constructor(usersService: UsersService, jwtService: JwtService);
    validateUser(username: string, password: string): Promise<IUser | null>;
    login(loginDto: LoginDto): Promise<{
        access_token: string;
        refresh_token: string;
        user: {
            id: string;
            username: string;
            role: import("../common/interfaces/user.interface").UserRole;
        };
    }>;
    refreshToken(refreshTokenDto: RefreshTokenDto): Promise<{
        access_token: string;
        refresh_token: string;
        user: {
            id: string;
            username: string;
            role: import("../common/interfaces/user.interface").UserRole;
        };
    }>;
    validateToken(token: string): Promise<any>;
    logout(userId: string): Promise<void>;
}
