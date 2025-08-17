import axios, { AxiosInstance, AxiosResponse } from "axios";
import {
  LoginCredentials,
  AuthResponse,
  User,
  Customer,
  Transaction,
  BillingSummary,
  DailyReport,
  MonthlyReport,
  CustomerReport,
  CreateCustomerData,
  CreateTransactionData,
  ApproveTransactionData,
  PaginatedResponse,
  SearchFilters,
  UserRole,
} from "../types";

class ApiService {
  private api: AxiosInstance;
  private refreshTokenTimeout?: NodeJS.Timeout;

  constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || "http://localhost:3000/api/v1",
      timeout: 10000,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem("accessToken");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor to handle token refresh
    this.api.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = localStorage.getItem("refreshToken");
            if (refreshToken) {
              const response = await this.refreshToken(refreshToken);
              localStorage.setItem("accessToken", response.access_token);
              localStorage.setItem("refreshToken", response.refresh_token);

              originalRequest.headers.Authorization = `Bearer ${response.access_token}`;
              return this.api(originalRequest);
            }
          } catch (refreshError) {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("refreshToken");
            window.location.href = "/login";
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await this.api.post("/auth/login", credentials);
    return response.data;
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    const response = await this.api.post("/auth/refresh-token", {
      refreshToken,
    });
    return response.data;
  }

  async logout(): Promise<void> {
    try {
      await this.api.post("/auth/logout");
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
    }
  }

  // User endpoints
  async getUsers(): Promise<User[]> {
    const response = await this.api.get("/users");
    return response.data;
  }

  async getActiveUsers(): Promise<User[]> {
    const response = await this.api.get("/users/active");
    return response.data;
  }

  async getUser(id: string): Promise<User> {
    const response = await this.api.get(`/users/${id}`);
    return response.data;
  }

  async createUser(userData: Partial<User>): Promise<User> {
    const response = await this.api.post("/users", userData);
    return response.data;
  }

  async updateUser(id: string, userData: Partial<User>): Promise<User> {
    const response = await this.api.patch(`/users/${id}`, userData);
    return response.data;
  }

  async deleteUser(id: string): Promise<void> {
    await this.api.delete(`/users/${id}`);
  }

  async toggleUserStatus(id: string): Promise<User> {
    const response = await this.api.post(`/users/${id}/toggle-status`);
    return response.data;
  }

  async changePassword(
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    await this.api.post("/users/change-password", {
      currentPassword,
      newPassword,
    });
  }

  // Customer endpoints
  async getCustomers(
    filters?: SearchFilters,
    page = 1,
    limit = 10
  ): Promise<PaginatedResponse<Customer>> {
    const params = new URLSearchParams();
    if (filters?.search) params.append("search", filters.search);
    if (filters?.status) params.append("status", filters.status);
    if (filters?.package) params.append("package", filters.package);
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);
    params.append("page", page.toString());
    params.append("limit", limit.toString());

    const response = await this.api.get(`/customers?${params.toString()}`);
    return response.data;
  }

  async getActiveCustomers(): Promise<Customer[]> {
    const response = await this.api.get("/customers/active");
    return response.data;
  }

  async getCustomersWithRemainingBills(): Promise<Customer[]> {
    const response = await this.api.get("/customers/with-remaining-bills");
    return response.data;
  }

  async getCustomerStats(): Promise<any> {
    const response = await this.api.get("/customers/stats");
    return response.data;
  }

  async getCustomer(id: string): Promise<Customer> {
    const response = await this.api.get(`/customers/${id}`);
    return response.data;
  }

  async createCustomer(customerData: CreateCustomerData): Promise<Customer> {
    const response = await this.api.post("/customers", customerData);
    return response.data;
  }

  async updateCustomer(
    id: string,
    customerData: Partial<Customer>
  ): Promise<Customer> {
    const response = await this.api.patch(`/customers/${id}`, customerData);
    return response.data;
  }

  async deleteCustomer(id: string): Promise<void> {
    await this.api.delete(`/customers/${id}`);
  }

  async suspendCustomer(id: string): Promise<Customer> {
    const response = await this.api.post(`/customers/${id}/suspend`);
    return response.data;
  }

  async activateCustomer(id: string): Promise<Customer> {
    const response = await this.api.post(`/customers/${id}/activate`);
    return response.data;
  }

  async deactivateCustomer(id: string): Promise<Customer> {
    const response = await this.api.post(`/customers/${id}/deactivate`);
    return response.data;
  }

  // Transaction endpoints
  async getTransactions(
    filters?: SearchFilters,
    page = 1,
    limit = 10
  ): Promise<PaginatedResponse<Transaction>> {
    const params = new URLSearchParams();
    if (filters?.search) params.append("search", filters.search);
    if (filters?.type) params.append("type", filters.type);
    if (filters?.status) params.append("status", filters.status);
    if (filters?.customerId) params.append("customerId", filters.customerId);
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);
    params.append("page", page.toString());
    params.append("limit", limit.toString());

    const response = await this.api.get(`/transactions?${params.toString()}`);
    return response.data;
  }

  async getPendingTransactions(): Promise<Transaction[]> {
    const response = await this.api.get("/transactions/pending");
    return response.data;
  }

  async getTransactionSummary(): Promise<any> {
    const response = await this.api.get("/transactions/summary");
    return response.data;
  }

  async getDailyTransactions(date: string): Promise<Transaction[]> {
    const response = await this.api.get(`/transactions/daily?date=${date}`);
    return response.data;
  }

  async getMonthlyTransactions(
    year: number,
    month: number
  ): Promise<Transaction[]> {
    const response = await this.api.get(
      `/transactions/monthly?year=${year}&month=${month}`
    );
    return response.data;
  }

  async getTransaction(id: string): Promise<Transaction> {
    const response = await this.api.get(`/transactions/${id}`);
    return response.data;
  }

  async getTransactionsByCustomer(customerId: string): Promise<Transaction[]> {
    const response = await this.api.get(`/transactions/customer/${customerId}`);
    return response.data;
  }

  async createTransaction(
    transactionData: CreateTransactionData
  ): Promise<Transaction> {
    const response = await this.api.post("/transactions", transactionData);
    return response.data;
  }

  async approveTransaction(
    id: string,
    approvalData?: ApproveTransactionData
  ): Promise<Transaction> {
    const response = await this.api.post(
      `/transactions/${id}/approve`,
      approvalData || {}
    );
    return response.data;
  }

  async rejectTransaction(
    id: string,
    approvalData: ApproveTransactionData
  ): Promise<Transaction> {
    const response = await this.api.post(
      `/transactions/${id}/reject`,
      approvalData
    );
    return response.data;
  }

  async cancelTransaction(id: string, reason?: string): Promise<Transaction> {
    const response = await this.api.post(`/transactions/${id}/cancel`, {
      reason,
    });
    return response.data;
  }

  async bulkApproveTransactions(
    transactionIds: string[],
    notes?: string
  ): Promise<Transaction[]> {
    const response = await this.api.post("/transactions/bulk-approve", {
      transactionIds,
      notes,
    });
    return response.data;
  }

  async bulkRejectTransactions(
    transactionIds: string[],
    rejectionReason: string,
    notes?: string
  ): Promise<Transaction[]> {
    const response = await this.api.post("/transactions/bulk-reject", {
      transactionIds,
      rejectionReason,
      notes,
    });
    return response.data;
  }

  // Billing endpoints
  async getBillingSummary(): Promise<BillingSummary> {
    const response = await this.api.get("/billing/summary");
    return response.data;
  }

  async getCustomerBillingHistory(customerId: string): Promise<CustomerReport> {
    const response = await this.api.get(
      `/billing/customer/${customerId}/history`
    );
    return response.data;
  }

  async getMonthlyBillingReport(year: number, month: number): Promise<any> {
    const response = await this.api.get(
      `/billing/monthly-report?year=${year}&month=${month}`
    );
    return response.data;
  }

  async getDailyCollectionReport(date: string): Promise<DailyReport> {
    const response = await this.api.get(
      `/billing/daily-collection?date=${date}`
    );
    return response.data;
  }

  async generateMonthlyBills(): Promise<void> {
    await this.api.get("/billing/generate-monthly-bills");
  }

  async getMonthlyCollectionReport(
    year: number,
    month: number
  ): Promise<MonthlyReport> {
    const response = await this.api.get(
      `/reports/monthly-collection?year=${year}&month=${month}`
    );
    return response.data;
  }

  async getCustomerReport(
    customerId?: string
  ): Promise<CustomerReport | CustomerReport[]> {
    const params = customerId ? `?customerId=${customerId}` : "";
    const response = await this.api.get(`/reports/customer${params}`);
    return response.data;
  }

  async getReportsSummary(): Promise<any> {
    const response = await this.api.get("/reports/summary");
    return response.data;
  }

  async exportReport(type: string, params: any): Promise<Blob> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) queryParams.append(key, value.toString());
    });

    const response = await this.api.get(
      `/reports/export?type=${type}&${queryParams.toString()}`,
      {
        responseType: "blob",
      }
    );
    return response.data;
  }

  // Utility methods
  formatCurrency(amount: number): string {
    return `PKR ${amount.toLocaleString("en-PK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  formatDate(date: string | Date): string {
    return new Date(date).toLocaleDateString("en-PK", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  formatDateTime(date: string | Date): string {
    return new Date(date).toLocaleString("en-PK", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
}

export default new ApiService();
