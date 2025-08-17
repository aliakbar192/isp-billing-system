import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { ApproveTransactionDto } from './dto/approve-transaction.dto';
import { TransactionSearchDto } from '../common/dto/search.dto';
export declare class TransactionsController {
    private readonly transactionsService;
    constructor(transactionsService: TransactionsService);
    create(createTransactionDto: CreateTransactionDto, req: any): Promise<import("../common/interfaces/transaction.interface").ITransactionResponse>;
    findAll(searchDto: TransactionSearchDto, page: number, limit: number, sortBy?: string, sortOrder?: 'asc' | 'desc'): Promise<import("../common/dto/pagination.dto").PaginatedResponseDto<import("../common/interfaces/transaction.interface").ITransactionResponse>>;
    findPending(): Promise<import("../common/interfaces/transaction.interface").ITransactionResponse[]>;
    getSummary(): Promise<import("../common/interfaces/transaction.interface").ITransactionSummary>;
    getDailyTransactions(date: string): Promise<import("../common/interfaces/transaction.interface").ITransactionResponse[]>;
    getMonthlyTransactions(year: number, month: number): Promise<import("../common/interfaces/transaction.interface").ITransactionResponse[]>;
    findByCustomer(customerId: string): Promise<import("../common/interfaces/transaction.interface").ITransactionResponse[]>;
    searchTransactions(searchDto: TransactionSearchDto): Promise<import("../common/dto/pagination.dto").PaginatedResponseDto<import("../common/interfaces/transaction.interface").ITransactionResponse>>;
    findOne(id: string): Promise<import("../common/interfaces/transaction.interface").ITransactionResponse>;
    approve(id: string, approvalData: ApproveTransactionDto, req: any): Promise<import("../common/interfaces/transaction.interface").ITransactionResponse>;
    reject(id: string, approvalData: ApproveTransactionDto, req: any): Promise<import("../common/interfaces/transaction.interface").ITransactionResponse>;
    cancel(id: string, body: {
        reason?: string;
    }, req: any): Promise<import("../common/interfaces/transaction.interface").ITransactionResponse>;
    bulkApprove(body: {
        transactionIds: string[];
        notes?: string;
    }, req: any): Promise<import("../common/interfaces/transaction.interface").ITransactionResponse[]>;
    bulkReject(body: {
        transactionIds: string[];
        rejectionReason: string;
        notes?: string;
    }, req: any): Promise<import("../common/interfaces/transaction.interface").ITransactionResponse[]>;
}
