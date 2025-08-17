import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument } from '../schemas/user.schema';
import { UserRole, IUser, IUserResponse, IUserCreate, IUserUpdate } from '../common/interfaces/user.interface';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<IUserResponse> {
    const { username, password, role = UserRole.ADMIN } = createUserDto;

    // Check if user already exists
    const existingUser = await this.userModel.findOne({ username }).exec();
    if (existingUser) {
      throw new ConflictException('Username already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = new this.userModel({
      username: username.toLowerCase(),
      password: hashedPassword,
      role,
      isActive: true,
    });

    const savedUser = await user.save();
    return this.sanitizeUser(savedUser);
  }

  async findById(id: string): Promise<IUser | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }

    const user = await this.userModel.findById(id).exec();
    if (!user) return null;

    return this.mapToUser(user);
  }

  async findByUsername(username: string): Promise<IUser | null> {
    const user = await this.userModel.findOne({ username: username.toLowerCase() }).exec();
    if (!user) return null;

    return this.mapToUser(user);
  }

  async findAll(): Promise<IUserResponse[]> {
    const users = await this.userModel.find().sort({ createdAt: -1 }).exec();
    return users.map(user => this.sanitizeUser(user));
  }

  async findActiveUsers(): Promise<IUserResponse[]> {
    const users = await this.userModel.find({ isActive: true }).sort({ username: 1 }).exec();
    return users.map(user => this.sanitizeUser(user));
  }

  async update(id: string, updateUserDto: IUserUpdate): Promise<IUserResponse> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid user ID format');
    }

    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if username is being updated and if it conflicts with existing user
    if (updateUserDto.username && updateUserDto.username !== user.username) {
      const existingUser = await this.userModel.findOne({ 
        username: updateUserDto.username.toLowerCase(),
        _id: { $ne: id }
      }).exec();
      
      if (existingUser) {
        throw new ConflictException('Username already exists');
      }
    }

    // Hash password if being updated
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 12);
    }

    // Convert username to lowercase if updating
    if (updateUserDto.username) {
      updateUserDto.username = updateUserDto.username.toLowerCase();
    }

    const updatedUser = await this.userModel.findByIdAndUpdate(
      id,
      updateUserDto,
      { new: true, runValidators: true }
    ).exec();

    if (!updatedUser) {
      throw new NotFoundException('User not found');
    }

    return this.sanitizeUser(updatedUser);
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid user ID format');
    }

    const result = await this.userModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('User not found');
    }
  }

  async toggleUserStatus(id: string): Promise<IUserResponse> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid user ID format');
    }

    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Prevent deactivating the last SuperAdmin
    if (user.role === UserRole.SUPER_ADMIN && user.isActive) {
      const superAdminCount = await this.userModel.countDocuments({
        role: UserRole.SUPER_ADMIN,
        isActive: true,
      });

      if (superAdminCount <= 1) {
        throw new BadRequestException('Cannot deactivate the last SuperAdmin user');
      }
    }

    user.isActive = !user.isActive;
    const updatedUser = await user.save();

    return this.sanitizeUser(updatedUser);
  }

  async updateLastLogin(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      return;
    }

    await this.userModel.findByIdAndUpdate(id, {
      lastLoginAt: new Date(),
    }).exec();
  }

  async validatePassword(user: IUser, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }

  async changePassword(id: string, currentPassword: string, newPassword: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid user ID format');
    }

    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      throw new BadRequestException('Current password is incorrect');
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    user.password = hashedNewPassword;
    await user.save();
  }

  async createSuperAdmin(): Promise<void> {
    const existingSuperAdmin = await this.userModel.findOne({ role: UserRole.SUPER_ADMIN }).exec();
    
    if (!existingSuperAdmin) {
      const hashedPassword = await bcrypt.hash('superadmin123', 12);
      
      const superAdmin = new this.userModel({
        username: 'superadmin',
        password: hashedPassword,
        role: UserRole.SUPER_ADMIN,
        isActive: true,
        fullName: 'System Super Administrator',
      });

      await superAdmin.save();
      console.log('✅ SuperAdmin user created successfully');
    }
  }

  private mapToUser(user: UserDocument): IUser {
    const userObj = user.toObject();
    return {
      _id: userObj._id.toString(),
      username: userObj.username,
      password: userObj.password,
      role: userObj.role,
      isActive: userObj.isActive,
      createdAt: userObj.createdAt,
      updatedAt: userObj.updatedAt,
    };
  }

  private sanitizeUser(user: UserDocument): IUserResponse {
    const userObj = user.toObject();
    return {
      _id: userObj._id.toString(),
      username: userObj.username,
      role: userObj.role,
      isActive: userObj.isActive,
      createdAt: userObj.createdAt,
    };
  }
}