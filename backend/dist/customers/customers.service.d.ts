import { Model } from 'mongoose';
import { CustomerDocument } from '../schemas/customer.schema';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { CustomerSearchDto } from '../common/dto/search.dto';
import { PaginationDto, PaginatedResponseDto } from '../common/dto/pagination.dto';
import { PaginationService } from '../common/services/pagination.service';
import { ICustomerResponse, ICustomerBillingHistory } from '../common/interfaces/customer.interface';
export declare class CustomersService {
    private customerModel;
    private paginationService;
    constructor(customerModel: Model<CustomerDocument>, paginationService: PaginationService);
    create(createCustomerDto: CreateCustomerDto): Promise<ICustomerResponse>;
    findAll(searchDto?: CustomerSearchDto, paginationDto?: PaginationDto): Promise<PaginatedResponseDto<ICustomerResponse>>;
    findActive(): Promise<ICustomerResponse[]>;
    findOne(id: string): Promise<ICustomerResponse>;
    findByPhoneNumber(phoneNumber: string): Promise<ICustomerResponse | null>;
    update(id: string, updateCustomerDto: UpdateCustomerDto): Promise<ICustomerResponse>;
    remove(id: string): Promise<void>;
    updateRemainingBill(customerId: string, amount: number): Promise<void>;
    generateMonthlyBills(): Promise<void>;
    getCustomersWithRemainingBills(): Promise<ICustomerResponse[]>;
    getCustomerBillingHistory(customerId: string): Promise<ICustomerBillingHistory>;
    getCustomerStats(): Promise<{
        total: number;
        active: number;
        inactive: number;
        suspended: number;
        totalRevenue: number;
        totalOutstanding: number;
    }>;
    private getNextBillingDate;
    private sanitizeCustomer;
}
