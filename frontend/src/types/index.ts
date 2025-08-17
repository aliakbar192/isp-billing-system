export enum UserRole {
  SUPER_ADMIN = "SuperAdmin",
  ADMIN = "Admin",
}

export enum CustomerStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  SUSPENDED = "suspended",
}

export enum TransactionType {
  PAYMENT = "payment",
  EXTRA_CHARGE = "extraCharge",
  MONTHLY_BILL = "monthlyBill",
  ADJUSTMENT = "adjustment",
}

export enum TransactionStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
  CANCELLED = "cancelled",
}

export interface User {
  id: string;
  username: string;
  role: UserRole;
  isActive: boolean;
  fullName?: string;
  email?: string;
  lastLoginAt?: string;
  createdAt: string;
}

export interface Customer {
  _id: string;
  name: string;
  phoneNumber: string;
  package: string;
  monthlyAmount: number; // Amount in PKR
  discount: number; // Discount in PKR
  address: string;
  status: CustomerStatus;
  remainingBill: number; // Amount in PKR
  lastBillingDate?: string;
  nextBillingDate?: string;
  notes?: string;
  emergencyContact?: string;
  email?: string;
  createdAt: string;
}

export interface Transaction {
  _id: string;
  customerId: string;
  customerName: string;
  type: TransactionType;
  amount: number; // Amount in PKR
  status: TransactionStatus;
  createdBy: string;
  creatorName: string;
  createdAt: string;
  approvedBy?: string;
  approverName?: string;
  approvedAt?: string;
  rejectionReason?: string;
  description?: string;
  referenceNumber?: string;
  paymentMethod?: string;
  notes?: string;
  transactionDate?: string;
}

export interface BillingSummary {
  customers: {
    total: number;
    active: number;
    inactive: number;
    suspended: number;
    totalRevenue: number;
    totalOutstanding: number;
  };
  totalCustomers: number; // ✅ add this
  totalDiscounts: number;
  totalRemainingBills: number;
  transactions: {
    totalTransactions: number;
    totalPayments: number;
    totalCharges: number;
    totalAmountCollected: number;
    totalChargesAmount: number;
    pendingTransactions: number;
    approvedTransactions: number;
    rejectedTransactions: number;
  };
  totalMonthlyRevenue: number;
  totalOutstanding: number;
  totalCollected: number;
  totalCharges: number;
  netRevenue: number;
}

export interface DailyReport {
  date: string;
  totalTransactions: number;
  totalPayments: number;
  totalCharges: number;
  totalAmountCollected: number;
  totalChargesAmount: number;
  transactions: Transaction[];
  breakdown: {
    byPaymentMethod: Record<string, any>;
    byCustomer: Record<string, any>;
    byType: Record<string, any>;
  };
}

export interface MonthlyReport {
  year: number;
  month: number;
  totalTransactions: number;
  totalPayments: number;
  totalCharges: number;
  totalMonthlyBills: number;
  totalAmountCollected: number;
  totalChargesAmount: number;
  totalMonthlyBillsAmount: number;
  transactions: Transaction[];
  breakdown: {
    byPaymentMethod: Record<string, any>;
    byCustomer: Record<string, any>;
    byType: Record<string, any>;
    byWeek: Record<string, any>;
  };
}

export interface CustomerBreakdown {
  customer: Customer;
  totalPaid: number;
  totalCharged: number;
  remainingBill: number;
  transactionCount: number;
  lastTransaction?: string;
}

export interface CustomerReport {
  customer: Customer;
  totalPaid: number;
  totalCharged: number;
  totalMonthlyBills: number;
  remainingBill: number;
  transactions: Transaction[];
  summary: {
    paymentCount: number;
    chargeCount: number;
    monthlyBillCount: number;
    netBalance: number;
  };
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: {
    id: string;
    username: string;
    role: UserRole;
  };
}

export interface CreateCustomerData {
  name: string;
  phoneNumber: string;
  package: string;
  monthlyAmount: number;
  discount?: number;
  address: string;
  status?: CustomerStatus;
  notes?: string;
  emergencyContact?: string;
  email?: string;
}

export interface CreateTransactionData {
  customerId: string;
  type: TransactionType;
  amount: number;
  description?: string;
  referenceNumber?: string;
  paymentMethod?: string;
  notes?: string;
  transactionDate?: string;
}

export interface ApproveTransactionData {
  rejectionReason?: string;
  notes?: string;
}

export interface PaginationData {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationData;
}

export interface SearchFilters {
  search?: string;
  status?: CustomerStatus | TransactionStatus;
  type?: TransactionType;
  customerId?: string;
  startDate?: string;
  endDate?: string;
  package?: string;
}

export interface PaymentMethod {
  value: string;
  label: string;
}

export const PAYMENT_METHODS: PaymentMethod[] = [
  { value: "cash", label: "Cash" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "online_payment", label: "Online Payment" },
  { value: "check", label: "Check" },
  { value: "other", label: "Other" },
];
