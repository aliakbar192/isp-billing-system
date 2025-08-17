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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingController = void 0;
const common_1 = require("@nestjs/common");
const billing_service_1 = require("./billing.service");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const user_interface_1 = require("../common/interfaces/user.interface");
let BillingController = class BillingController {
    billingService;
    constructor(billingService) {
        this.billingService = billingService;
    }
    getBillingSummary() {
        return this.billingService.getBillingSummary();
    }
    getCustomerBillingHistory(id) {
        return this.billingService.getCustomerBillingHistory(id);
    }
    getMonthlyBillingReport(year, month) {
        return this.billingService.getMonthlyBillingReport(year, month);
    }
    getDailyCollectionReport(date) {
        return this.billingService.getDailyCollectionReport(date);
    }
    generateMonthlyBills() {
        return this.billingService.generateMonthlyBills();
    }
};
exports.BillingController = BillingController;
__decorate([
    (0, common_1.Get)('summary'),
    (0, roles_decorator_1.Roles)(user_interface_1.UserRole.SUPER_ADMIN, user_interface_1.UserRole.ADMIN),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BillingController.prototype, "getBillingSummary", null);
__decorate([
    (0, common_1.Get)('customer/:id/history'),
    (0, roles_decorator_1.Roles)(user_interface_1.UserRole.SUPER_ADMIN, user_interface_1.UserRole.ADMIN),
    __param(0, (0, common_1.Query)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BillingController.prototype, "getCustomerBillingHistory", null);
__decorate([
    (0, common_1.Get)('monthly-report'),
    (0, roles_decorator_1.Roles)(user_interface_1.UserRole.SUPER_ADMIN, user_interface_1.UserRole.ADMIN),
    __param(0, (0, common_1.Query)('year', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('month', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], BillingController.prototype, "getMonthlyBillingReport", null);
__decorate([
    (0, common_1.Get)('daily-collection'),
    (0, roles_decorator_1.Roles)(user_interface_1.UserRole.SUPER_ADMIN, user_interface_1.UserRole.ADMIN),
    __param(0, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BillingController.prototype, "getDailyCollectionReport", null);
__decorate([
    (0, common_1.Get)('generate-monthly-bills'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, roles_decorator_1.Roles)(user_interface_1.UserRole.SUPER_ADMIN),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BillingController.prototype, "generateMonthlyBills", null);
exports.BillingController = BillingController = __decorate([
    (0, common_1.Controller)('billing'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [billing_service_1.BillingService])
], BillingController);
//# sourceMappingURL=billing.controller.js.map