export declare enum UserRole {
    SUPER_ADMIN = "SuperAdmin",
    ADMIN = "Admin"
}
export interface IUser {
    _id: string;
    username: string;
    password: string;
    role: UserRole;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export interface IUserResponse {
    _id: string;
    username: string;
    role: UserRole;
    isActive: boolean;
    createdAt: Date;
}
export interface IUserCreate {
    username: string;
    password: string;
    role?: UserRole;
}
export interface IUserUpdate {
    username?: string;
    password?: string;
    role?: UserRole;
    isActive?: boolean;
}
