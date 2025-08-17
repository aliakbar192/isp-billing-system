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
exports.CustomersService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const customer_schema_1 = require("../schemas/customer.schema");
const pagination_service_1 = require("../common/services/pagination.service");
const customer_interface_1 = require("../common/interfaces/customer.interface");
let CustomersService = class CustomersService {
    customerModel;
    paginationService;
    constructor(customerModel, paginationService) {
        this.customerModel = customerModel;
        this.paginationService = paginationService;
    }
    async create(createCustomerDto) {
        const { phoneNumber, monthlyAmount, discount = 0 } = createCustomerDto;
        const existingCustomer = await this.customerModel.findOne({ phoneNumber }).exec();
        if (existingCustomer) {
            throw new common_1.ConflictException('Customer with this phone number already exists');
        }
        if (discount > monthlyAmount) {
            throw new common_1.BadRequestException('Discount cannot exceed monthly amount');
        }
        const nextBillingDate = this.getNextBillingDate();
        const customer = new this.customerModel({
            ...createCustomerDto,
            remainingBill: 0,
            status: createCustomerDto.status || customer_interface_1.CustomerStatus.ACTIVE,
            nextBillingDate,
        });
        const savedCustomer = await customer.save();
        return this.sanitizeCustomer(savedCustomer);
    }
    async findAll(searchDto = {}, paginationDto = {}) {
        const { skip, limit } = this.paginationService.getSkipLimit(paginationDto);
        const sortOptions = this.paginationService.getSortOptions(paginationDto);
        const query = {};
        if (searchDto.search) {
            query.$or = [
                { name: { $regex: searchDto.search, $options: 'i' } },
                { phoneNumber: { $regex: searchDto.search, $options: 'i' } },
                { package: { $regex: searchDto.search, $options: 'i' } },
                { address: { $regex: searchDto.search, $options: 'i' } },
            ];
        }
        if (searchDto.status) {
            query.status = searchDto.status;
        }
        if (searchDto.package) {
            query.package = { $regex: searchDto.package, $options: 'i' };
        }
        if (searchDto.startDate || searchDto.endDate) {
            query.createdAt = {};
            if (searchDto.startDate) {
                query.createdAt.$gte = new Date(searchDto.startDate);
            }
            if (searchDto.endDate) {
                query.createdAt.$lte = new Date(searchDto.endDate);
            }
        }
        const [customers, total] = await Promise.all([
            this.customerModel
                .find(query)
                .sort(sortOptions)
                .skip(skip)
                .limit(limit)
                .exec(),
            this.customerModel.countDocuments(query).exec(),
        ]);
        const sanitizedCustomers = customers.map(customer => this.sanitizeCustomer(customer));
        return this.paginationService.createPaginatedResponse(sanitizedCustomers, total, paginationDto);
    }
    async findActive() {
        const customers = await this.customerModel
            .find({ status: customer_interface_1.CustomerStatus.ACTIVE })
            .sort({ name: 1 })
            .exec();
        return customers.map(customer => this.sanitizeCustomer(customer));
    }
    async findOne(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid customer ID format');
        }
        const customer = await this.customerModel.findById(id).exec();
        if (!customer) {
            throw new common_1.NotFoundException('Customer not found');
        }
        return this.sanitizeCustomer(customer);
    }
    async findByPhoneNumber(phoneNumber) {
        const customer = await this.customerModel.findOne({ phoneNumber }).exec();
        return customer ? this.sanitizeCustomer(customer) : null;
    }
    async update(id, updateCustomerDto) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid customer ID format');
        }
        const customer = await this.customerModel.findById(id).exec();
        if (!customer) {
            throw new common_1.NotFoundException('Customer not found');
        }
        const { phoneNumber, monthlyAmount, discount } = updateCustomerDto;
        if (phoneNumber && phoneNumber !== customer.phoneNumber) {
            const existingCustomer = await this.customerModel.findOne({
                phoneNumber,
                _id: { $ne: id }
            }).exec();
            if (existingCustomer) {
                throw new common_1.ConflictException('Phone number already exists');
            }
        }
        if (discount !== undefined && monthlyAmount !== undefined) {
            if (discount > monthlyAmount) {
                throw new common_1.BadRequestException('Discount cannot exceed monthly amount');
            }
        }
        else if (discount !== undefined && customer.monthlyAmount) {
            if (discount > customer.monthlyAmount) {
                throw new common_1.BadRequestException('Discount cannot exceed monthly amount');
            }
        }
        else if (monthlyAmount !== undefined && customer.discount) {
            if (customer.discount > monthlyAmount) {
                throw new common_1.BadRequestException('Discount cannot exceed monthly amount');
            }
        }
        const updatedCustomer = await this.customerModel.findByIdAndUpdate(id, updateCustomerDto, { new: true, runValidators: true }).exec();
        if (!updatedCustomer) {
            throw new common_1.NotFoundException('Customer not found');
        }
        return this.sanitizeCustomer(updatedCustomer);
    }
    async remove(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid customer ID format');
        }
        const result = await this.customerModel.findByIdAndDelete(id).exec();
        if (!result) {
            throw new common_1.NotFoundException('Customer not found');
        }
    }
    async updateRemainingBill(customerId, amount) {
        if (!mongoose_2.Types.ObjectId.isValid(customerId)) {
            throw new common_1.BadRequestException('Invalid customer ID format');
        }
        await this.customerModel.findByIdAndUpdate(customerId, { $inc: { remainingBill: amount } }).exec();
    }
    async generateMonthlyBills() {
        const activeCustomers = await this.customerModel.find({
            status: customer_interface_1.CustomerStatus.ACTIVE
        });
        const today = new Date();
        const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        for (const customer of activeCustomers) {
            if (customer.lastBillingDate) {
                const lastBilling = new Date(customer.lastBillingDate);
                if (lastBilling.getMonth() === today.getMonth() &&
                    lastBilling.getFullYear() === today.getFullYear()) {
                    continue;
                }
            }
            const monthlyBill = customer.monthlyAmount - customer.discount;
            const customerId = customer._id.toString();
            await this.updateRemainingBill(customerId, monthlyBill);
            await this.customerModel.findByIdAndUpdate(customerId, {
                lastBillingDate: firstDayOfMonth,
                nextBillingDate: this.getNextBillingDate(),
            }).exec();
        }
    }
    async getCustomersWithRemainingBills() {
        const customers = await this.customerModel.find({
            status: customer_interface_1.CustomerStatus.ACTIVE,
            remainingBill: { $gt: 0 }
        }).sort({ remainingBill: -1 }).exec();
        return customers.map(customer => this.sanitizeCustomer(customer));
    }
    async getCustomerBillingHistory(customerId) {
        const customer = await this.findOne(customerId);
        return {
            customer,
            totalPaid: 0,
            totalCharged: 0,
            remainingBill: customer.remainingBill,
            transactions: [],
            netBalance: customer.remainingBill,
        };
    }
    async getCustomerStats() {
        const stats = await this.customerModel.aggregate([
            {
                $group: {
                    _id: null,
                    total: { $sum: 1 },
                    active: { $sum: { $cond: [{ $eq: ['$status', customer_interface_1.CustomerStatus.ACTIVE] }, 1, 0] } },
                    inactive: { $sum: { $cond: [{ $eq: ['$status', customer_interface_1.CustomerStatus.INACTIVE] }, 1, 0] } },
                    suspended: { $sum: { $cond: [{ $eq: ['$status', customer_interface_1.CustomerStatus.SUSPENDED] }, 1, 0] } },
                    totalRevenue: { $sum: '$monthlyAmount' },
                    totalOutstanding: { $sum: '$remainingBill' },
                }
            }
        ]);
        return stats[0] || {
            total: 0,
            active: 0,
            inactive: 0,
            suspended: 0,
            totalRevenue: 0,
            totalOutstanding: 0,
        };
    }
    getNextBillingDate() {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth() + 1, 1);
    }
    sanitizeCustomer(customer) {
        const customerObj = customer.toObject();
        return {
            _id: customerObj._id.toString(),
            name: customerObj.name,
            phoneNumber: customerObj.phoneNumber,
            package: customerObj.package,
            monthlyAmount: customerObj.monthlyAmount,
            discount: customerObj.discount,
            address: customerObj.address,
            status: customerObj.status,
            remainingBill: customerObj.remainingBill,
            lastBillingDate: customerObj.lastBillingDate,
            nextBillingDate: customerObj.nextBillingDate,
            createdAt: customerObj.createdAt,
        };
    }
};
exports.CustomersService = CustomersService;
exports.CustomersService = CustomersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(customer_schema_1.Customer.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        pagination_service_1.PaginationService])
], CustomersService);
//# sourceMappingURL=customers.service.js.map