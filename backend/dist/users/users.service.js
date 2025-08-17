"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const bcrypt = __importStar(require("bcryptjs"));
const user_schema_1 = require("../schemas/user.schema");
const user_interface_1 = require("../common/interfaces/user.interface");
let UsersService = class UsersService {
    userModel;
    constructor(userModel) {
        this.userModel = userModel;
    }
    async create(createUserDto) {
        const { username, password, role = user_interface_1.UserRole.ADMIN } = createUserDto;
        const existingUser = await this.userModel.findOne({ username }).exec();
        if (existingUser) {
            throw new common_1.ConflictException('Username already exists');
        }
        const hashedPassword = await bcrypt.hash(password, 12);
        const user = new this.userModel({
            username: username.toLowerCase(),
            password: hashedPassword,
            role,
            isActive: true,
        });
        const savedUser = await user.save();
        return this.sanitizeUser(savedUser);
    }
    async findById(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            return null;
        }
        const user = await this.userModel.findById(id).exec();
        if (!user)
            return null;
        return this.mapToUser(user);
    }
    async findByUsername(username) {
        const user = await this.userModel.findOne({ username: username.toLowerCase() }).exec();
        if (!user)
            return null;
        return this.mapToUser(user);
    }
    async findAll() {
        const users = await this.userModel.find().sort({ createdAt: -1 }).exec();
        return users.map(user => this.sanitizeUser(user));
    }
    async findActiveUsers() {
        const users = await this.userModel.find({ isActive: true }).sort({ username: 1 }).exec();
        return users.map(user => this.sanitizeUser(user));
    }
    async update(id, updateUserDto) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid user ID format');
        }
        const user = await this.userModel.findById(id).exec();
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (updateUserDto.username && updateUserDto.username !== user.username) {
            const existingUser = await this.userModel.findOne({
                username: updateUserDto.username.toLowerCase(),
                _id: { $ne: id }
            }).exec();
            if (existingUser) {
                throw new common_1.ConflictException('Username already exists');
            }
        }
        if (updateUserDto.password) {
            updateUserDto.password = await bcrypt.hash(updateUserDto.password, 12);
        }
        if (updateUserDto.username) {
            updateUserDto.username = updateUserDto.username.toLowerCase();
        }
        const updatedUser = await this.userModel.findByIdAndUpdate(id, updateUserDto, { new: true, runValidators: true }).exec();
        if (!updatedUser) {
            throw new common_1.NotFoundException('User not found');
        }
        return this.sanitizeUser(updatedUser);
    }
    async remove(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid user ID format');
        }
        const result = await this.userModel.findByIdAndDelete(id).exec();
        if (!result) {
            throw new common_1.NotFoundException('User not found');
        }
    }
    async toggleUserStatus(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid user ID format');
        }
        const user = await this.userModel.findById(id).exec();
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (user.role === user_interface_1.UserRole.SUPER_ADMIN && user.isActive) {
            const superAdminCount = await this.userModel.countDocuments({
                role: user_interface_1.UserRole.SUPER_ADMIN,
                isActive: true,
            });
            if (superAdminCount <= 1) {
                throw new common_1.BadRequestException('Cannot deactivate the last SuperAdmin user');
            }
        }
        user.isActive = !user.isActive;
        const updatedUser = await user.save();
        return this.sanitizeUser(updatedUser);
    }
    async updateLastLogin(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            return;
        }
        await this.userModel.findByIdAndUpdate(id, {
            lastLoginAt: new Date(),
        }).exec();
    }
    async validatePassword(user, password) {
        return bcrypt.compare(password, user.password);
    }
    async changePassword(id, currentPassword, newPassword) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid user ID format');
        }
        const user = await this.userModel.findById(id).exec();
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const isValidPassword = await bcrypt.compare(currentPassword, user.password);
        if (!isValidPassword) {
            throw new common_1.BadRequestException('Current password is incorrect');
        }
        const hashedNewPassword = await bcrypt.hash(newPassword, 12);
        user.password = hashedNewPassword;
        await user.save();
    }
    async createSuperAdmin() {
        const existingSuperAdmin = await this.userModel.findOne({ role: user_interface_1.UserRole.SUPER_ADMIN }).exec();
        if (!existingSuperAdmin) {
            const hashedPassword = await bcrypt.hash('superadmin123', 12);
            const superAdmin = new this.userModel({
                username: 'superadmin',
                password: hashedPassword,
                role: user_interface_1.UserRole.SUPER_ADMIN,
                isActive: true,
                fullName: 'System Super Administrator',
            });
            await superAdmin.save();
            console.log('✅ SuperAdmin user created successfully');
        }
    }
    mapToUser(user) {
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
    sanitizeUser(user) {
        const userObj = user.toObject();
        return {
            _id: userObj._id.toString(),
            username: userObj.username,
            role: userObj.role,
            isActive: userObj.isActive,
            createdAt: userObj.createdAt,
        };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], UsersService);
//# sourceMappingURL=users.service.js.map