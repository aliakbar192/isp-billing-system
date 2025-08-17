# ISP Billing Management System - Backend

A robust NestJS backend for managing ISP billing operations with role-based access control, automated billing, and comprehensive reporting.

## 🚀 Features

- **Authentication & Authorization**: JWT-based authentication with access/refresh tokens
- **Role-Based Access Control**: SuperAdmin and Admin roles with specific permissions
- **Customer Management**: Full CRUD operations for customer accounts
- **Automated Billing**: Monthly bill generation on the 1st of every month
- **Transaction Management**: Payment and extra charge handling with approval workflow
- **Comprehensive Reporting**: Daily/monthly collection reports with CSV export
- **Audit Trail**: Complete transaction history and user activity logging
- **Security**: Helmet, rate limiting, and input validation

## 🛠️ Tech Stack

- **Framework**: NestJS 10.x
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT + Passport.js
- **Validation**: class-validator + class-transformer
- **Security**: Helmet, bcryptjs
- **Scheduling**: @nestjs/schedule for cron jobs
- **Rate Limiting**: @nestjs/throttler

## 📋 Prerequisites

- Node.js 16+ 
- MongoDB 4.4+
- npm or yarn

## 🚀 Quick Start

1. **Clone and Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Configuration**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start MongoDB**
   ```bash
   mongod
   ```

4. **Run the Application**
   ```bash
   # Development mode
   npm run start:dev
   
   # Production mode
   npm run build
   npm run start:prod
   ```

## 🔐 Default SuperAdmin

The system automatically creates a SuperAdmin user on startup:
- **Username**: `superadmin`
- **Password**: `superadmin123`

**⚠️ Important**: Change these credentials after first login!

## 📚 API Endpoints

### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh access token

### Users (SuperAdmin Only)
- `POST /api/v1/users` - Create user
- `GET /api/v1/users` - Get all users
- `GET /api/v1/users/:id` - Get user by ID
- `PATCH /api/v1/users/:id` - Update user
- `DELETE /api/v1/users/:id` - Delete user

### Customers
- `POST /api/v1/customers` - Create customer
- `GET /api/v1/customers` - Get all customers
- `GET /api/v1/customers/with-remaining-bills` - Get customers with outstanding bills
- `GET /api/v1/customers/:id` - Get customer by ID
- `PATCH /api/v1/customers/:id` - Update customer
- `DELETE /api/v1/customers/:id` - Delete customer (SuperAdmin only)

### Transactions
- `POST /api/v1/transactions` - Create transaction
- `GET /api/v1/transactions` - Get all transactions
- `GET /api/v1/transactions/pending` - Get pending transactions
- `GET /api/v1/transactions/customer/:customerId` - Get customer transactions
- `GET /api/v1/transactions/:id` - Get transaction by ID
- `POST /api/v1/transactions/:id/approve` - Approve transaction (SuperAdmin only)
- `POST /api/v1/transactions/:id/reject` - Reject transaction (SuperAdmin only)

### Billing
- `GET /api/v1/billing/summary` - Get billing summary
- `GET /api/v1/billing/customer/:customerId/history` - Get customer billing history

### Reports
- `GET /api/v1/reports/daily` - Daily collection report
- `GET /api/v1/reports/monthly` - Monthly collection report
- `GET /api/v1/reports/customer` - Customer breakdown report
- `GET /api/v1/reports/export/:type` - Export report as CSV

## 🔒 Role-Based Access Control

### SuperAdmin
- Full access to all endpoints
- User management
- Transaction approval/rejection
- System configuration

### Admin
- Customer management
- Transaction creation
- Report viewing
- Limited user operations

## ⚡ Automated Features

- **Monthly Billing**: Automatic bill generation on 1st of every month
- **Balance Updates**: Real-time customer balance updates on transaction approval
- **Audit Logging**: Complete transaction history with user tracking

## 🛡️ Security Features

- JWT token-based authentication
- Role-based access control
- Input validation and sanitization
- Rate limiting
- Security headers (Helmet)
- Password hashing with bcrypt

## 📊 Database Models

### User
- username, password, role, isActive, timestamps

### Customer
- name, phoneNumber, package, monthlyAmount, discount, address, status, remainingBill, timestamps

### Transaction
- customerId, type, amount, status, createdBy, approvedBy, approvedAt, rejectionReason, description, timestamps

## 🧪 Development

```bash
# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run e2e tests
npm run test:e2e

# Lint code
npm run lint

# Format code
npm run format
```

## 🚀 Production Deployment

1. Set `NODE_ENV=production`
2. Use strong, unique JWT secrets
3. Configure MongoDB connection string
4. Set up proper logging
5. Use PM2 or similar process manager
6. Configure reverse proxy (nginx)
7. Set up SSL/TLS certificates

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/isp_billing_system` |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_REFRESH_SECRET` | JWT refresh secret | Required |
| `JWT_EXPIRES_IN` | Access token expiry | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | `7d` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `BCRYPT_ROUNDS` | Password hashing rounds | `12` |
| `THROTTLE_TTL` | Rate limit window | `60` |
| `THROTTLE_LIMIT` | Rate limit requests | `100` |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
