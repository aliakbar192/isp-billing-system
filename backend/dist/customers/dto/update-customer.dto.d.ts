import { CustomerStatus } from '../../common/interfaces/customer.interface';
export declare class UpdateCustomerDto {
    name?: string;
    phoneNumber?: string;
    package?: string;
    monthlyAmount?: number;
    discount?: number;
    address?: string;
    status?: CustomerStatus;
    notes?: string;
    emergencyContact?: string;
    email?: string;
}
