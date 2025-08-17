import { Document, Types } from 'mongoose';
import { TransactionType, TransactionStatus } from '../common/interfaces/transaction.interface';
export type TransactionDocument = Transaction & Document;
export declare class Transaction {
    customerId: Types.ObjectId;
    type: TransactionType;
    amount: number;
    status: TransactionStatus;
    createdBy: Types.ObjectId;
    approvedBy?: Types.ObjectId;
    approvedAt?: Date;
    rejectionReason?: string;
    description?: string;
    referenceNumber?: string;
    paymentMethod?: string;
    notes?: string;
    transactionDate?: Date;
    isReconciled?: boolean;
    reconciledAt?: Date;
}
export declare const TransactionSchema: import("mongoose").Schema<Transaction, import("mongoose").Model<Transaction, any, any, any, Document<unknown, any, Transaction, any, {}> & Transaction & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Transaction, Document<unknown, {}, import("mongoose").FlatRecord<Transaction>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Transaction> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
