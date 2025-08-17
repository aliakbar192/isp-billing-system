import { CustomerStatus } from '../interfaces/customer.interface';
import { TransactionType, TransactionStatus } from '../interfaces/transaction.interface';
export declare class CustomerSearchDto {
    search?: string;
    status?: CustomerStatus;
    package?: string;
    startDate?: string;
    endDate?: string;
}
export declare class TransactionSearchDto {
    search?: string;
    type?: TransactionType;
    status?: TransactionStatus;
    customerId?: string;
    startDate?: string;
    endDate?: string;
}
