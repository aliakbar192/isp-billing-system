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
exports.CustomerSchema = exports.Customer = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const customer_interface_1 = require("../../common/interfaces/customer.interface");
let Customer = class Customer {
    name;
    phoneNumber;
    package;
    monthlyAmount;
    discount;
    address;
    status;
    remainingBill;
};
exports.Customer = Customer;
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100,
    }),
    __metadata("design:type", String)
], Customer.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        unique: true,
        trim: true,
        match: /^[0-9+\-\s()]+$/,
    }),
    __metadata("design:type", String)
], Customer.prototype, "phoneNumber", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100,
    }),
    __metadata("design:type", String)
], Customer.prototype, "package", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        min: 0,
        type: Number,
    }),
    __metadata("design:type", Number)
], Customer.prototype, "monthlyAmount", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        min: 0,
        type: Number,
        default: 0,
    }),
    __metadata("design:type", Number)
], Customer.prototype, "discount", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        trim: true,
        minlength: 10,
        maxlength: 500,
    }),
    __metadata("design:type", String)
], Customer.prototype, "address", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        enum: customer_interface_1.CustomerStatus,
        default: customer_interface_1.CustomerStatus.ACTIVE,
    }),
    __metadata("design:type", String)
], Customer.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        type: Number,
        default: 0,
    }),
    __metadata("design:type", Number)
], Customer.prototype, "remainingBill", void 0);
exports.Customer = Customer = __decorate([
    (0, mongoose_1.Schema)({
        timestamps: true,
        collection: 'customers',
    })
], Customer);
exports.CustomerSchema = mongoose_1.SchemaFactory.createForClass(Customer);
exports.CustomerSchema.index({ phoneNumber: 1 });
exports.CustomerSchema.index({ status: 1 });
exports.CustomerSchema.index({ remainingBill: 1 });
exports.CustomerSchema.index({ status: 1, remainingBill: 1 });
//# sourceMappingURL=customer.schema.js.map