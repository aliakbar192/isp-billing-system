import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Customer, CustomerDocument } from '../schemas/customer.schema';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { CustomerSearchDto } from '../common/dto/search.dto';
import { PaginationDto, PaginatedResponseDto } from '../common/dto/pagination.dto';
import { PaginationService } from '../common/services/pagination.service';
import { 
  ICustomer, 
  ICustomerResponse, 
  ICustomerCreate, 
  ICustomerUpdate,
  ICustomerBillingHistory,
  CustomerStatus 
} from '../common/interfaces/customer.interface';

@Injectable()
export class CustomersService {
  constructor(
    @InjectModel(Customer.name) private customerModel: Model<CustomerDocument>,
    private paginationService: PaginationService,
  ) {}

  async create(createCustomerDto: CreateCustomerDto): Promise<ICustomerResponse> {
    const { phoneNumber, monthlyAmount, discount = 0 } = createCustomerDto;

    // Check if customer with same phone number already exists
    const existingCustomer = await this.customerModel.findOne({ phoneNumber }).exec();
    if (existingCustomer) {
      throw new ConflictException('Customer with this phone number already exists');
    }

    // Validate discount doesn't exceed monthly amount
    if (discount > monthlyAmount) {
      throw new BadRequestException('Discount cannot exceed monthly amount');
    }

    // Set next billing date to 1st of next month
    const nextBillingDate = this.getNextBillingDate();

    const customer = new this.customerModel({
      ...createCustomerDto,
      remainingBill: 0,
      status: createCustomerDto.status || CustomerStatus.ACTIVE,
      nextBillingDate,
    });

    const savedCustomer = await customer.save();
    return this.sanitizeCustomer(savedCustomer);
  }

  async findAll(
    searchDto: CustomerSearchDto = {},
    paginationDto: PaginationDto = {},
  ): Promise<PaginatedResponseDto<ICustomerResponse>> {
    const { skip, limit } = this.paginationService.getSkipLimit(paginationDto);
    const sortOptions = this.paginationService.getSortOptions(paginationDto);

    // Build search query
    const query: any = {};
    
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
    
    return this.paginationService.createPaginatedResponse(
      sanitizedCustomers,
      total,
      paginationDto,
    );
  }

  async findActive(): Promise<ICustomerResponse[]> {
    const customers = await this.customerModel
      .find({ status: CustomerStatus.ACTIVE })
      .sort({ name: 1 })
      .exec();
    
    return customers.map(customer => this.sanitizeCustomer(customer));
  }

  async findOne(id: string): Promise<ICustomerResponse> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid customer ID format');
    }

    const customer = await this.customerModel.findById(id).exec();
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
    
    return this.sanitizeCustomer(customer);
  }

  async findByPhoneNumber(phoneNumber: string): Promise<ICustomerResponse | null> {
    const customer = await this.customerModel.findOne({ phoneNumber }).exec();
    return customer ? this.sanitizeCustomer(customer) : null;
  }

  async update(id: string, updateCustomerDto: UpdateCustomerDto): Promise<ICustomerResponse> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid customer ID format');
    }

    const customer = await this.customerModel.findById(id).exec();
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    const { phoneNumber, monthlyAmount, discount } = updateCustomerDto;

    // Check if phone number is being updated and if it conflicts with existing customer
    if (phoneNumber && phoneNumber !== customer.phoneNumber) {
      const existingCustomer = await this.customerModel.findOne({ 
        phoneNumber,
        _id: { $ne: id }
      }).exec();
      
      if (existingCustomer) {
        throw new ConflictException('Phone number already exists');
      }
    }

    // Validate discount doesn't exceed monthly amount
    if (discount !== undefined && monthlyAmount !== undefined) {
      if (discount > monthlyAmount) {
        throw new BadRequestException('Discount cannot exceed monthly amount');
      }
    } else if (discount !== undefined && customer.monthlyAmount) {
      if (discount > customer.monthlyAmount) {
        throw new BadRequestException('Discount cannot exceed monthly amount');
      }
    } else if (monthlyAmount !== undefined && customer.discount) {
      if (customer.discount > monthlyAmount) {
        throw new BadRequestException('Discount cannot exceed monthly amount');
      }
    }

    const updatedCustomer = await this.customerModel.findByIdAndUpdate(
      id,
      updateCustomerDto,
      { new: true, runValidators: true }
    ).exec();

    if (!updatedCustomer) {
      throw new NotFoundException('Customer not found');
    }

    return this.sanitizeCustomer(updatedCustomer);
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid customer ID format');
    }

    const result = await this.customerModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Customer not found');
    }
  }

  async updateRemainingBill(customerId: string, amount: number): Promise<void> {
    if (!Types.ObjectId.isValid(customerId)) {
      throw new BadRequestException('Invalid customer ID format');
    }

    await this.customerModel.findByIdAndUpdate(
      customerId,
      { $inc: { remainingBill: amount } }
    ).exec();
  }

  async generateMonthlyBills(): Promise<void> {
    const activeCustomers = await this.customerModel.find({ 
      status: CustomerStatus.ACTIVE 
    });

    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    for (const customer of activeCustomers) {
      // Check if billing is already done for this month
      if (customer.lastBillingDate) {
        const lastBilling = new Date(customer.lastBillingDate);
        if (lastBilling.getMonth() === today.getMonth() && 
            lastBilling.getFullYear() === today.getFullYear()) {
          continue; // Skip if already billed this month
        }
      }

      const monthlyBill = customer.monthlyAmount - customer.discount;
      const customerId = (customer._id as any).toString();
      
      await this.updateRemainingBill(customerId, monthlyBill);
      
      // Update billing dates
      await this.customerModel.findByIdAndUpdate(customerId, {
        lastBillingDate: firstDayOfMonth,
        nextBillingDate: this.getNextBillingDate(),
      }).exec();
    }
  }

  async getCustomersWithRemainingBills(): Promise<ICustomerResponse[]> {
    const customers = await this.customerModel.find({ 
      status: CustomerStatus.ACTIVE,
      remainingBill: { $gt: 0 }
    }).sort({ remainingBill: -1 }).exec();
    
    return customers.map(customer => this.sanitizeCustomer(customer));
  }

  async getCustomerBillingHistory(customerId: string): Promise<ICustomerBillingHistory> {
    const customer = await this.findOne(customerId);
    
    // This would typically fetch from transactions service
    // For now, returning basic structure
    return {
      customer,
      totalPaid: 0,
      totalCharged: 0,
      remainingBill: customer.remainingBill,
      transactions: [],
      netBalance: customer.remainingBill,
    };
  }

  async getCustomerStats(): Promise<{
    total: number;
    active: number;
    inactive: number;
    suspended: number;
    totalRevenue: number;
    totalOutstanding: number;
  }> {
    const stats = await this.customerModel.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: { $sum: { $cond: [{ $eq: ['$status', CustomerStatus.ACTIVE] }, 1, 0] } },
          inactive: { $sum: { $cond: [{ $eq: ['$status', CustomerStatus.INACTIVE] }, 1, 0] } },
          suspended: { $sum: { $cond: [{ $eq: ['$status', CustomerStatus.SUSPENDED] }, 1, 0] } },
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

  private getNextBillingDate(): Date {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 1);
  }

  private sanitizeCustomer(customer: CustomerDocument): ICustomerResponse {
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
}