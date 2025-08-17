export declare enum TransactionType {
    PAYMENT = "payment",
    EXTRA_CHARGE = "extraCharge",
    MONTHLY_BILL = "monthlyBill",
    ADJUSTMENT = "adjustment"
}
export declare enum TransactionStatus {
    PENDING = "pending",
    APPROVED = "approved",
    REJECTED = "rejected",
    CANCELLED = "cancelled"
}
export interface ITransaction {
    _id: string;
    customerId: string;
    type: TransactionType;
    amount: number;
    status: TransactionStatus;
    createdBy: string;
    createdAt: Date;
    approvedBy?: string;
    approvedAt?: Date;
    rejectionReason?: string;
    description?: string;
    referenceNumber?: string;
    paymentMethod?: string;
    notes?: string;
}
export interface ITransactionResponse {
    _id: string;
    customerId: string;
    customerName: string;
    type: TransactionType;
    amount: number;
    status: TransactionStatus;
    createdBy: string;
    creatorName: string;
    createdAt: Date;
    approvedBy?: string;
    approverName?: string;
    approvedAt?: Date;
    rejectionReason?: string;
    description?: string;
    referenceNumber?: string;
    paymentMethod?: string;
    notes?: string;
}
export interface ITransactionCreate {
    customerId: string;
    type: TransactionType;
    amount: number;
    description?: string;
    referenceNumber?: string;
    paymentMethod?: string;
    notes?: string;
}
export interface ITransactionUpdate {
    type?: TransactionType;
    amount?: number;
    description?: string;
    referenceNumber?: string;
    paymentMethod?: string;
    notes?: string;
}
export interface ITransactionApproval {
    rejectionReason?: string;
    notes?: string;
}
export interface ITransactionSummary {
    totalTransactions: number;
    totalPayments: number;
    totalCharges: number;
    totalAmountCollected: number;
    totalChargesAmount: number;
    pendingTransactions: number;
    approvedTransactions: number;
    rejectedTransactions: number;
}
