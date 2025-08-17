import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { CustomerSearchDto } from '../common/dto/search.dto';
export declare class CustomersController {
    private readonly customersService;
    constructor(customersService: CustomersService);
    create(createCustomerDto: CreateCustomerDto): Promise<import("../common/interfaces/customer.interface").ICustomerResponse>;
    findAll(searchDto: CustomerSearchDto, page: number, limit: number, sortBy?: string, sortOrder?: 'asc' | 'desc'): Promise<import("../common/dto/pagination.dto").PaginatedResponseDto<import("../common/interfaces/customer.interface").ICustomerResponse>>;
    findActive(): Promise<import("../common/interfaces/customer.interface").ICustomerResponse[]>;
    findWithRemainingBills(): Promise<import("../common/interfaces/customer.interface").ICustomerResponse[]>;
    getStats(): Promise<{
        total: number;
        active: number;
        inactive: number;
        suspended: number;
        totalRevenue: number;
        totalOutstanding: number;
    }>;
    searchCustomers(searchDto: CustomerSearchDto): Promise<import("../common/dto/pagination.dto").PaginatedResponseDto<import("../common/interfaces/customer.interface").ICustomerResponse>>;
    findOne(id: string): Promise<import("../common/interfaces/customer.interface").ICustomerResponse>;
    getBillingHistory(id: string): Promise<import("../common/interfaces/customer.interface").ICustomerBillingHistory>;
    update(id: string, updateCustomerDto: UpdateCustomerDto): Promise<import("../common/interfaces/customer.interface").ICustomerResponse>;
    remove(id: string): Promise<void>;
    suspendCustomer(id: string): Promise<import("../common/interfaces/customer.interface").ICustomerResponse>;
    activateCustomer(id: string): Promise<import("../common/interfaces/customer.interface").ICustomerResponse>;
    deactivateCustomer(id: string): Promise<import("../common/interfaces/customer.interface").ICustomerResponse>;
}
