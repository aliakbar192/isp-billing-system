import { Model } from 'mongoose';
import { UserDocument } from '../schemas/user.schema';
import { IUser, IUserResponse, IUserUpdate } from '../common/interfaces/user.interface';
import { CreateUserDto } from './dto/create-user.dto';
export declare class UsersService {
    private userModel;
    constructor(userModel: Model<UserDocument>);
    create(createUserDto: CreateUserDto): Promise<IUserResponse>;
    findById(id: string): Promise<IUser | null>;
    findByUsername(username: string): Promise<IUser | null>;
    findAll(): Promise<IUserResponse[]>;
    findActiveUsers(): Promise<IUserResponse[]>;
    update(id: string, updateUserDto: IUserUpdate): Promise<IUserResponse>;
    remove(id: string): Promise<void>;
    toggleUserStatus(id: string): Promise<IUserResponse>;
    updateLastLogin(id: string): Promise<void>;
    validatePassword(user: IUser, password: string): Promise<boolean>;
    changePassword(id: string, currentPassword: string, newPassword: string): Promise<void>;
    createSuperAdmin(): Promise<void>;
    private mapToUser;
    private sanitizeUser;
}
