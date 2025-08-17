export declare enum CustomerStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    SUSPENDED = "suspended"
}
export interface ICustomer {
    _id: string;
    name: string;
    phoneNumber: string;
    package: string;
    monthlyAmount: number;
    discount: number;
    address: string;
    status: CustomerStatus;
    remainingBill: number;
    lastBillingDate?: Date;
    nextBillingDate?: Date;
    createdAt: Date;
    updatedAt: Date;
}
export interface ICustomerResponse {
    _id: string;
    name: string;
    phoneNumber: string;
    package: string;
    monthlyAmount: number;
    discount: number;
    address: string;
    status: CustomerStatus;
    remainingBill: number;
    lastBillingDate?: Date;
    nextBillingDate?: Date;
    createdAt: Date;
}
export interface ICustomerCreate {
    name: string;
    phoneNumber: string;
    package: string;
    monthlyAmount: number;
    discount?: number;
    address: string;
    status?: CustomerStatus;
}
export interface ICustomerUpdate {
    name?: string;
    phoneNumber?: string;
    package?: string;
    monthlyAmount?: number;
    discount?: number;
    address?: string;
    status?: CustomerStatus;
}
export interface ICustomerBillingHistory {
    customer: ICustomerResponse;
    totalPaid: number;
    totalCharged: number;
    remainingBill: number;
    transactions: any[];
    netBalance: number;
}
