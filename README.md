# 🚀 ISP Billing Management System

A complete, production-ready ISP billing management system built with **NestJS** (Backend) and **React** (Frontend), featuring role-based access control, automated billing, and comprehensive reporting.

## ✨ Features

### 🔐 Authentication & Authorization
- **JWT-based authentication** with access & refresh tokens
- **Role-based access control**: SuperAdmin & Admin roles
- **Secure password hashing** with bcrypt
- **Automatic token refresh** and session management

### 👥 Customer Management
- **Full CRUD operations** for customer accounts
- **Package management** with monthly amounts and discounts
- **Customer status tracking** (active/inactive)
- **Address and contact information** management

### 💰 Automated Billing System
- **Monthly bill generation** on the 1st of every month
- **Automatic balance updates** based on package and discounts
- **Real-time remaining bill tracking**
- **Payment and extra charge handling**

### 📊 Transaction Management
- **Payment recording** with approval workflow
- **Extra charge management** (late fees, etc.)
- **SuperAdmin approval system** for all transactions
- **Complete audit trail** with user tracking

### 📈 Comprehensive Reporting
- **Daily collection reports** with payment summaries
- **Monthly billing reports** with revenue analysis
- **Customer breakdown reports** with payment history
- **CSV export functionality** for all reports

### 🎨 Modern, Responsive UI
- **Ant Design components** for enterprise-grade UI
- **TailwindCSS** for custom styling and responsiveness
- **Mobile-first design** with responsive tables and forms
- **Dark/light theme support**

## 🛠️ Tech Stack

### Backend (NestJS)
- **Framework**: NestJS 10.x
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT + Passport.js
- **Validation**: class-validator + class-transformer
- **Security**: Helmet, bcryptjs, rate limiting
- **Scheduling**: @nestjs/schedule for cron jobs
- **API Documentation**: Swagger/OpenAPI

### Frontend (React)
- **Framework**: React 18.x with TypeScript
- **UI Library**: Ant Design 5.x
- **Styling**: TailwindCSS 3.x
- **Routing**: React Router DOM 6.x
- **State Management**: React Context API
- **HTTP Client**: Axios with interceptors
- **Build Tool**: Create React App

### Database
- **MongoDB**: NoSQL database for scalability
- **Mongoose**: ODM for MongoDB with TypeScript support
- **Indexing**: Optimized queries with proper indexes
- **Data Validation**: Schema-based validation

## 🚀 Quick Start

### Prerequisites
- **Node.js** 16+ 
- **MongoDB** 4.4+
- **npm** or **yarn**

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd isp-billing-system-complete
```

### 2. Start Backend
```bash
cd backend
chmod +x ../start-backend.sh
../start-backend.sh
```

### 3. Start Frontend (New Terminal)
```bash
cd frontend
chmod +x ../start-frontend.sh
../start-frontend.sh
```

### 4. Access the Application
- **Backend API**: http://localhost:3000
- **Frontend App**: http://localhost:3001
- **Default SuperAdmin**: `superadmin` / `superadmin123`

## 📱 Screenshots

### Login Page
![Login Page](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Customer Management
![Customer Management](screenshots/customers.png)

### Transaction Approval
![Transaction Approval](screenshots/transactions.png)

## 🔧 Configuration

### Backend Environment Variables
```env
# Database
MONGODB_URI=mongodb://localhost:27017/isp_billing_system

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_REFRESH_SECRET=your-super-secret-refresh-key-here
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Application
PORT=3000
NODE_ENV=development

# Security
BCRYPT_ROUNDS=12
THROTTLE_TTL=60
THROTTLE_LIMIT=100
```

### Frontend Environment Variables
```env
REACT_APP_API_URL=http://localhost:3000/api/v1
```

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
- **Full access** to all endpoints
- **User management** (create, read, update, delete)
- **Transaction approval/rejection**
- **System configuration** and settings
- **All reporting** and analytics

### Admin
- **Customer management** (create, read, update)
- **Transaction creation** (payments, extra charges)
- **Report viewing** and basic analytics
- **Limited user operations**

## ⚡ Automated Features

### Monthly Billing
- **Automatic bill generation** on 1st of every month
- **Balance calculations** based on package and discounts
- **Customer status validation** (only active customers)
- **Error handling** and logging

### Transaction Processing
- **Real-time balance updates** on approval
- **Payment vs. extra charge** handling
- **Approval workflow** with audit trail
- **Automatic customer balance** adjustments

## 🛡️ Security Features

### Authentication & Authorization
- **JWT token-based** authentication
- **Role-based access control** (RBAC)
- **Secure password hashing** with bcrypt
- **Token refresh** mechanism

### API Security
- **Input validation** and sanitization
- **Rate limiting** to prevent abuse
- **Security headers** with Helmet
- **CORS configuration** for frontend access

### Data Protection
- **MongoDB injection** prevention
- **Type-safe** database operations
- **Audit logging** for all actions
- **Secure environment** variable handling

## 📊 Database Models

### User Schema
```typescript
{
  username: string;        // Unique username
  password: string;        // Hashed password
  role: UserRole;          // SuperAdmin or Admin
  isActive: boolean;       // Account status
  createdAt: Date;         // Account creation date
  updatedAt: Date;         // Last update date
}
```

### Customer Schema
```typescript
{
  name: string;            // Customer full name
  phoneNumber: string;     // Unique phone number
  package: string;         // Internet package name
  monthlyAmount: number;   // Monthly package cost
  discount: number;        // Applied discount amount
  address: string;         // Customer address
  status: CustomerStatus;  // Active or Inactive
  remainingBill: number;   // Outstanding balance
  createdAt: Date;         // Customer creation date
  updatedAt: Date;         // Last update date
}
```

### Transaction Schema
```typescript
{
  customerId: ObjectId;    // Reference to customer
  type: TransactionType;   // Payment or ExtraCharge
  amount: number;          // Transaction amount
  status: TransactionStatus; // Pending, Approved, Rejected
  createdBy: ObjectId;     // Admin who created
  approvedBy?: ObjectId;   // SuperAdmin who approved
  approvedAt?: Date;       // Approval timestamp
  rejectionReason?: string; // Reason if rejected
  description?: string;    // Transaction description
  createdAt: Date;         // Creation timestamp
  updatedAt: Date;         // Last update timestamp
}
```

## 🧪 Development

### Backend Development
```bash
cd backend

# Install dependencies
npm install

# Run in development mode
npm run start:dev

# Run tests
npm run test

# Build for production
npm run build
```

### Frontend Development
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

### Database Setup
```bash
# Start MongoDB
mongod

# Create database
mongo
use isp_billing_system
```

## 🚀 Production Deployment

### Backend Deployment
1. **Environment Configuration**
   ```bash
   NODE_ENV=production
   MONGODB_URI=your-production-mongodb-uri
   JWT_SECRET=your-production-jwt-secret
   JWT_REFRESH_SECRET=your-production-refresh-secret
   ```

2. **Process Management**
   ```bash
   npm install -g pm2
   pm2 start dist/main.js --name "isp-billing-backend"
   pm2 startup
   pm2 save
   ```

3. **Reverse Proxy (Nginx)**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

### Frontend Deployment
1. **Build the Application**
   ```bash
   npm run build
   ```

2. **Deploy to Web Server**
   - Upload `build/` folder to your web server
   - Configure Nginx/Apache to serve static files
   - Set up SSL/TLS certificates

3. **Environment Configuration**
   ```bash
   REACT_APP_API_URL=https://your-api-domain.com/api/v1
   ```

## 📈 Performance Optimization

### Backend Optimization
- **Database indexing** for frequently queried fields
- **Connection pooling** for MongoDB
- **Rate limiting** to prevent API abuse
- **Response caching** for static data
- **Compression** middleware for responses

### Frontend Optimization
- **Code splitting** with React.lazy()
- **Bundle optimization** with webpack
- **Image optimization** and lazy loading
- **Service worker** for offline support
- **CDN integration** for static assets

## 🔍 Monitoring & Logging

### Application Monitoring
- **Health check endpoints** for load balancers
- **Performance metrics** collection
- **Error tracking** and alerting
- **User activity** monitoring

### Logging Strategy
- **Structured logging** with timestamps
- **Log levels** (error, warn, info, debug)
- **Log rotation** and archival
- **Centralized logging** for production

## 🧪 Testing Strategy

### Backend Testing
- **Unit tests** for services and utilities
- **Integration tests** for API endpoints
- **E2E tests** for complete workflows
- **Database testing** with test containers

### Frontend Testing
- **Component testing** with React Testing Library
- **Integration tests** for user workflows
- **E2E tests** with Cypress or Playwright
- **Accessibility testing** for inclusive design

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'Add amazing feature'`)
4. **Push to the branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

### Development Guidelines
- **Follow TypeScript** best practices
- **Write comprehensive tests** for new features
- **Update documentation** for API changes
- **Follow the existing code style** and patterns
- **Add proper error handling** and validation

## 📝 Changelog

### Version 1.0.0 (Current)
- ✅ Complete authentication system
- ✅ Customer management
- ✅ Automated billing system
- ✅ Transaction management
- ✅ Comprehensive reporting
- ✅ Responsive UI design
- ✅ Role-based access control
- ✅ Security features

### Planned Features
- 🔄 Real-time notifications
- 🔄 Advanced analytics dashboard
- 🔄 Multi-tenant support
- 🔄 API rate limiting dashboard
- 🔄 Advanced search and filtering
- 🔄 Bulk operations
- 🔄 Email notifications
- 🔄 SMS integration

## 🐛 Troubleshooting

### Common Issues

#### Backend Won't Start
```bash
# Check MongoDB connection
mongod --version
mongo --eval "db.serverStatus()"

# Check environment variables
echo $MONGODB_URI
echo $JWT_SECRET

# Check port availability
netstat -tulpn | grep :3000
```

#### Frontend Build Errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check Node.js version
node --version  # Should be 16+

# Clear build cache
npm run build -- --reset-cache
```

#### Database Connection Issues
```bash
# Check MongoDB status
sudo systemctl status mongod

# Restart MongoDB
sudo systemctl restart mongod

# Check MongoDB logs
sudo tail -f /var/log/mongodb/mongod.log
```

### Performance Issues
- **Check database indexes** for slow queries
- **Monitor memory usage** in production
- **Enable query logging** for optimization
- **Use database profiling** for slow operations

## 📞 Support

### Getting Help
- **Documentation**: Check this README first
- **Issues**: Create GitHub issues for bugs
- **Discussions**: Use GitHub discussions for questions
- **Email**: Contact the development team

### Community
- **Contributors**: List of project contributors
- **Code of Conduct**: Community guidelines
- **Contributing Guide**: How to contribute
- **Development Setup**: Local development guide

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **NestJS team** for the amazing framework
- **Ant Design team** for the UI components
- **TailwindCSS team** for the utility-first CSS
- **MongoDB team** for the database
- **All contributors** who helped build this system

---

**Made with ❤️ for ISP Management**

*Built with modern technologies for scalable, maintainable code.*