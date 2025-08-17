"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateCustomerDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const customer_interface_1 = require("../../common/interfaces/customer.interface");
class CreateCustomerDto {
    name;
    phoneNumber;
    package;
    monthlyAmount;
    discount = 0;
    address;
    status = customer_interface_1.CustomerStatus.ACTIVE;
    notes;
    emergencyContact;
    email;
}
exports.CreateCustomerDto = CreateCustomerDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Customer name is required' }),
    (0, class_validator_1.MinLength)(2, { message: 'Name must be at least 2 characters long' }),
    (0, class_validator_1.MaxLength)(100, { message: 'Name cannot exceed 100 characters' }),
    (0, class_transformer_1.Transform)(({ value }) => value.trim()),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Phone number is required' }),
    (0, class_validator_1.Matches)(/^[0-9+\-\s()]+$/, {
        message: 'Phone number must contain only digits, spaces, hyphens, plus signs, and parentheses'
    }),
    (0, class_transformer_1.Transform)(({ value }) => value.replace(/\s+/g, '')),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "phoneNumber", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Package is required' }),
    (0, class_validator_1.MinLength)(2, { message: 'Package must be at least 2 characters long' }),
    (0, class_validator_1.MaxLength)(100, { message: 'Package cannot exceed 100 characters' }),
    (0, class_transformer_1.Transform)(({ value }) => value.trim()),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "package", void 0);
__decorate([
    (0, class_validator_1.IsNumber)({}, { message: 'Monthly amount must be a valid number' }),
    (0, class_validator_1.Min)(0, { message: 'Monthly amount must be non-negative' }),
    (0, class_transformer_1.Transform)(({ value }) => parseFloat(value)),
    __metadata("design:type", Number)
], CreateCustomerDto.prototype, "monthlyAmount", void 0);
__decorate([
    (0, class_validator_1.IsNumber)({}, { message: 'Discount must be a valid number' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'Discount must be non-negative' }),
    (0, class_transformer_1.Transform)(({ value }) => value ? parseFloat(value) : 0),
    __metadata("design:type", Number)
], CreateCustomerDto.prototype, "discount", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Address is required' }),
    (0, class_validator_1.MinLength)(10, { message: 'Address must be at least 10 characters long' }),
    (0, class_validator_1.MaxLength)(500, { message: 'Address cannot exceed 500 characters' }),
    (0, class_transformer_1.Transform)(({ value }) => value.trim()),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "address", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(customer_interface_1.CustomerStatus, { message: 'Invalid customer status' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.MaxLength)(200, { message: 'Notes cannot exceed 200 characters' }),
    (0, class_transformer_1.Transform)(({ value }) => value?.trim()),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "notes", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.MaxLength)(100, { message: 'Emergency contact cannot exceed 100 characters' }),
    (0, class_transformer_1.Transform)(({ value }) => value?.trim()),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "emergencyContact", void 0);
__decorate([
    (0, class_validator_1.IsEmail)({}, { message: 'Invalid email format' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(({ value }) => value?.toLowerCase().trim()),
    __metadata("design:type", String)
], CreateCustomerDto.prototype, "email", void 0);
//# sourceMappingURL=create-customer.dto.js.map