import { JwtService as NestJwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
export interface JwtPayload {
    sub: string;
    username: string;
    role: string;
    iat?: number;
    exp?: number;
}
export declare class JwtService {
    private readonly jwtService;
    private readonly configService;
    constructor(jwtService: NestJwtService, configService: ConfigService);
    generateAccessToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string;
    generateRefreshToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string;
    verifyToken(token: string, isRefreshToken?: boolean): JwtPayload;
    decodeToken(token: string): JwtPayload;
}
