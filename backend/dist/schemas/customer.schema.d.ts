import { Document } from 'mongoose';
import { CustomerStatus } from '../common/interfaces/customer.interface';
export type CustomerDocument = Customer & Document;
export declare class Customer {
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
    notes?: string;
    emergencyContact?: string;
    email?: string;
}
export declare const CustomerSchema: import("mongoose").Schema<Customer, import("mongoose").Model<Customer, any, any, any, Document<unknown, any, Customer, any, {}> & Customer & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Customer, Document<unknown, {}, import("mongoose").FlatRecord<Customer>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Customer> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
