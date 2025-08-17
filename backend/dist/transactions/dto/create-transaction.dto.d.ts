import { TransactionType } from '../../common/interfaces/transaction.interface';
export declare class CreateTransactionDto {
    customerId: string;
    type: TransactionType;
    amount: number;
    description?: string;
    referenceNumber?: string;
    paymentMethod?: string;
    notes?: string;
    transactionDate?: string;
}
