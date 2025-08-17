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
exports.ReportsController = void 0;
const common_1 = require("@nestjs/common");
const reports_service_1 = require("./reports.service");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const user_interface_1 = require("../common/interfaces/user.interface");
let ReportsController = class ReportsController {
    reportsService;
    constructor(reportsService) {
        this.reportsService = reportsService;
    }
    getDailyCollectionReport(date) {
        return this.reportsService.getDailyCollectionReport(date);
    }
    getMonthlyCollectionReport(year, month) {
        return this.reportsService.getMonthlyCollectionReport(year, month);
    }
    getCustomerReport(customerId) {
        return this.reportsService.getCustomerReport(customerId);
    }
    async exportReport(res, type, date, year, month, customerId) {
        const params = {};
        if (date)
            params.date = date;
        if (year)
            params.year = year;
        if (month)
            params.month = month;
        if (customerId)
            params.customerId = customerId;
        const csvData = await this.reportsService.exportReport(type, params);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=${type}_report_${new Date().toISOString().split('T')[0]}.csv`);
        res.send(csvData);
    }
    async getReportsSummary() {
        const today = new Date().toISOString().split('T')[0];
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth() + 1;
        const [dailyReport, monthlyReport] = await Promise.all([
            this.reportsService.getDailyCollectionReport(today),
            this.reportsService.getMonthlyCollectionReport(currentYear, currentMonth),
        ]);
        return {
            daily: dailyReport,
            monthly: monthlyReport,
            generatedAt: new Date(),
        };
    }
};
exports.ReportsController = ReportsController;
__decorate([
    (0, common_1.Get)('daily-collection'),
    (0, roles_decorator_1.Roles)(user_interface_1.UserRole.SUPER_ADMIN, user_interface_1.UserRole.ADMIN),
    __param(0, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getDailyCollectionReport", null);
__decorate([
    (0, common_1.Get)('monthly-collection'),
    (0, roles_decorator_1.Roles)(user_interface_1.UserRole.SUPER_ADMIN, user_interface_1.UserRole.ADMIN),
    __param(0, (0, common_1.Query)('year', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('month', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getMonthlyCollectionReport", null);
__decorate([
    (0, common_1.Get)('customer'),
    (0, roles_decorator_1.Roles)(user_interface_1.UserRole.SUPER_ADMIN, user_interface_1.UserRole.ADMIN),
    __param(0, (0, common_1.Query)('customerId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getCustomerReport", null);
__decorate([
    (0, common_1.Get)('export'),
    (0, roles_decorator_1.Roles)(user_interface_1.UserRole.SUPER_ADMIN, user_interface_1.UserRole.ADMIN),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Res)({ passthrough: true })),
    __param(1, (0, common_1.Query)('type')),
    __param(2, (0, common_1.Query)('date')),
    __param(3, (0, common_1.Query)('year')),
    __param(4, (0, common_1.Query)('month')),
    __param(5, (0, common_1.Query)('customerId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "exportReport", null);
__decorate([
    (0, common_1.Get)('summary'),
    (0, roles_decorator_1.Roles)(user_interface_1.UserRole.SUPER_ADMIN, user_interface_1.UserRole.ADMIN),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getReportsSummary", null);
exports.ReportsController = ReportsController = __decorate([
    (0, common_1.Controller)('reports'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [reports_service_1.ReportsService])
], ReportsController);
//# sourceMappingURL=reports.controller.js.map