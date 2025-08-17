import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    create(createUserDto: CreateUserDto): Promise<import("../common/interfaces/user.interface").IUserResponse>;
    findAll(): Promise<import("../common/interfaces/user.interface").IUserResponse[]>;
    findActive(): Promise<import("../common/interfaces/user.interface").IUserResponse[]>;
    findOne(id: string): Promise<import("../common/interfaces/user.interface").IUser | null>;
    update(id: string, updateUserDto: any): Promise<import("../common/interfaces/user.interface").IUserResponse>;
    remove(id: string): Promise<void>;
    toggleStatus(id: string): Promise<import("../common/interfaces/user.interface").IUserResponse>;
    changePassword(req: any, body: {
        currentPassword: string;
        newPassword: string;
    }): Promise<void>;
    changeUserPassword(id: string, body: {
        newPassword: string;
    }): Promise<import("../common/interfaces/user.interface").IUserResponse>;
}
