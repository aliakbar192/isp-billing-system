import { UserRole } from '../../common/interfaces/user.interface';
export declare class CreateUserDto {
    username: string;
    password: string;
    role?: UserRole;
}
