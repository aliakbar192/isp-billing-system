import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Transaction, TransactionDocument } from '../schemas/transaction.schema';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { ApproveTransactionDto } from './dto/approve-transaction.dto';
import { TransactionSearchDto } from '../common/dto/search.dto';
import { PaginationDto, PaginatedResponseDto } from '../common/dto/pagination.dto';
import { PaginationService } from '../common/services/pagination.service';
import { 
  ITransaction, 
  ITransactionResponse, 
  ITransactionCreate,
  ITransactionApproval,
  ITransactionSummary,
  TransactionStatus, 
  TransactionType 
} from '../common/interfaces/transaction.interface';
import { CustomersService } from '../customers/customers.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectModel(Transaction.name) private transactionModel: Model<TransactionDocument>,
    private customersService: CustomersService,
    private usersService: UsersService,
    private paginationService: PaginationService,
  ) {}

  async create(createTransactionDto: CreateTransactionDto, createdBy: string): Promise<ITransactionResponse> {
    const { customerId, type, amount, referenceNumber } = createTransactionDto;

    // Verify customer exists
    await this.customersService.findOne(customerId);

    // Check if reference number is unique (if provided)
    if (referenceNumber) {
      const existingTransaction = await this.transactionModel.findOne({ referenceNumber }).exec();
      if (existingTransaction) {
        throw new ConflictException('Reference number already exists');
      }
    }

    // Generate unique reference number if not provided
    const finalReferenceNumber = referenceNumber || await this.generateReferenceNumber();

    const transaction = new this.transactionModel({
      customerId: new Types.ObjectId(customerId),
      type,
      amount,
      description: createTransactionDto.description,
      referenceNumber: finalReferenceNumber,
      paymentMethod: createTransactionDto.paymentMethod,
      notes: createTransactionDto.notes,
      transactionDate: createTransactionDto.transactionDate ? new Date(createTransactionDto.transactionDate) : new Date(),
      createdBy: new Types.ObjectId(createdBy),
      status: TransactionStatus.PENDING,
    });

    const savedTransaction = await transaction.save();
    return this.enrichTransaction(savedTransaction);
  }

  async findAll(
    searchDto: TransactionSearchDto = {},
    paginationDto: PaginationDto = {},
  ): Promise<PaginatedResponseDto<ITransactionResponse>> {
    const { skip, limit } = this.paginationService.getSkipLimit(paginationDto);
    const sortOptions = this.paginationService.getSortOptions(paginationDto);

    // Build search query
    const query: any = {};
    
    if (searchDto.search) {
      query.$or = [
        { description: { $regex: searchDto.search, $options: 'i' } },
        { referenceNumber: { $regex: searchDto.search, $options: 'i' } },
        { notes: { $regex: searchDto.search, $options: 'i' } },
      ];
    }

    if (searchDto.type) {
      query.type = searchDto.type;
    }

    if (searchDto.status) {
      query.status = searchDto.status;
    }

    if (searchDto.customerId) {
      query.customerId = new Types.ObjectId(searchDto.customerId);
    }

    if (searchDto.startDate || searchDto.endDate) {
      query.createdAt = {};
      if (searchDto.startDate) {
        query.createdAt.$gte = new Date(searchDto.startDate);
      }
      if (searchDto.endDate) {
        query.createdAt.$lte = new Date(searchDto.endDate);
      }
    }

    const [transactions, total] = await Promise.all([
      this.transactionModel
        .find(query)
        .populate('customerId', 'name phoneNumber')
        .populate('createdBy', 'username')
        .populate('approvedBy', 'username')
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.transactionModel.countDocuments(query).exec(),
    ]);

    const enrichedTransactions = await Promise.all(
      transactions.map(transaction => this.enrichTransaction(transaction))
    );
    
    return this.paginationService.createPaginatedResponse(
      enrichedTransactions,
      total,
      paginationDto,
    );
  }

  async findPending(): Promise<ITransactionResponse[]> {
    const transactions = await this.transactionModel
      .find({ status: TransactionStatus.PENDING })
      .populate('customerId', 'name phoneNumber')
      .populate('createdBy', 'username')
      .sort({ createdAt: -1 })
      .exec();
    
    return Promise.all(transactions.map(transaction => this.enrichTransaction(transaction)));
  }

  async findOne(id: string): Promise<ITransactionResponse> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid transaction ID format');
    }

    const transaction = await this.transactionModel
      .findById(id)
      .populate('customerId', 'name phoneNumber')
      .populate('createdBy', 'username')
      .populate('approvedBy', 'username')
      .exec();

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return this.enrichTransaction(transaction);
  }

  async approve(id: string, approvedBy: string, approvalData?: ApproveTransactionDto): Promise<ITransactionResponse> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid transaction ID format');
    }

    const transaction = await this.transactionModel.findById(id).exec();
    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    if (transaction.status !== TransactionStatus.PENDING) {
      throw new BadRequestException('Transaction is not pending');
    }

    transaction.status = TransactionStatus.APPROVED;
    transaction.approvedBy = new Types.ObjectId(approvedBy);
    transaction.approvedAt = new Date();
    transaction.notes = approvalData?.notes || transaction.notes;

    const savedTransaction = await transaction.save();

    // Update customer balance
    await this.updateCustomerBalance(transaction);

    return this.enrichTransaction(savedTransaction);
  }

  async reject(id: string, approvedBy: string, approvalData: ApproveTransactionDto): Promise<ITransactionResponse> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid transaction ID format');
    }

    const { rejectionReason } = approvalData;
    if (!rejectionReason || rejectionReason.trim().length < 5) {
      throw new BadRequestException('Rejection reason is required and must be at least 5 characters long');
    }

    const transaction = await this.transactionModel.findById(id).exec();
    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    if (transaction.status !== TransactionStatus.PENDING) {
      throw new BadRequestException('Transaction is not pending');
    }

    transaction.status = TransactionStatus.REJECTED;
    transaction.approvedBy = new Types.ObjectId(approvedBy);
    transaction.approvedAt = new Date();
    transaction.rejectionReason = rejectionReason.trim();
    transaction.notes = approvalData.notes || transaction.notes;

    const savedTransaction = await transaction.save();
    return this.enrichTransaction(savedTransaction);
  }

  async cancel(id: string, cancelledBy: string, reason?: string): Promise<ITransactionResponse> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid transaction ID format');
    }

    const transaction = await this.transactionModel.findById(id).exec();
    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    if (transaction.status !== TransactionStatus.PENDING) {
      throw new BadRequestException('Only pending transactions can be cancelled');
    }

    transaction.status = TransactionStatus.CANCELLED;
    transaction.approvedBy = new Types.ObjectId(cancelledBy);
    transaction.approvedAt = new Date();
    transaction.rejectionReason = reason || 'Cancelled by user';

    const savedTransaction = await transaction.save();
    return this.enrichTransaction(savedTransaction);
  }

  async findByCustomer(customerId: string): Promise<ITransactionResponse[]> {
    if (!Types.ObjectId.isValid(customerId)) {
      throw new BadRequestException('Invalid customer ID format');
    }

    const transactions = await this.transactionModel
      .find({ customerId: new Types.ObjectId(customerId) })
      .populate('customerId', 'name phoneNumber')
      .populate('createdBy', 'username')
      .populate('approvedBy', 'username')
      .sort({ createdAt: -1 })
      .exec();
    
    return Promise.all(transactions.map(transaction => this.enrichTransaction(transaction)));
  }

  async getTransactionSummary(): Promise<ITransactionSummary> {
    const summary = await this.transactionModel.aggregate([
      {
        $group: {
          _id: null,
          totalTransactions: { $sum: 1 },
          totalPayments: { 
            $sum: { 
              $cond: [
                { $and: [
                  { $eq: ['$type', TransactionType.PAYMENT] },
                  { $eq: ['$status', TransactionStatus.APPROVED] }
                ]}, 
                '$amount', 
                0 
              ] 
            }
          },
          totalCharges: { 
            $sum: { 
              $cond: [
                { $and: [
                  { $eq: ['$type', TransactionType.EXTRA_CHARGE] },
                  { $eq: ['$status', TransactionStatus.APPROVED] }
                ]}, 
                '$amount', 
                0 
              ] 
            }
          },
          pendingTransactions: { 
            $sum: { $cond: [{ $eq: ['$status', TransactionStatus.PENDING] }, 1, 0] } 
          },
          approvedTransactions: { 
            $sum: { $cond: [{ $eq: ['$status', TransactionStatus.APPROVED] }, 1, 0] } 
          },
          rejectedTransactions: { 
            $sum: { $cond: [{ $eq: ['$status', TransactionStatus.REJECTED] }, 1, 0] } 
          },
        }
      }
    ]);

    return summary[0] || {
      totalTransactions: 0,
      totalPayments: 0,
      totalCharges: 0,
      totalAmountCollected: 0,
      totalChargesAmount: 0,
      pendingTransactions: 0,
      approvedTransactions: 0,
      rejectedTransactions: 0,
    };
  }

  async getDailyTransactions(date: string): Promise<ITransactionResponse[]> {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    const transactions = await this.transactionModel
      .find({
        createdAt: { $gte: startDate, $lte: endDate },
        status: TransactionStatus.APPROVED,
      })
      .populate('customerId', 'name phoneNumber')
      .populate('createdBy', 'username')
      .populate('approvedBy', 'username')
      .sort({ createdAt: -1 })
      .exec();

    return Promise.all(transactions.map(transaction => this.enrichTransaction(transaction)));
  }

  async getMonthlyTransactions(year: number, month: number): Promise<ITransactionResponse[]> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const transactions = await this.transactionModel
      .find({
        createdAt: { $gte: startDate, $lte: endDate },
        status: TransactionStatus.APPROVED,
      })
      .populate('customerId', 'name phoneNumber')
      .populate('createdBy', 'username')
      .populate('approvedBy', 'username')
      .sort({ createdAt: -1 })
      .exec();

    return Promise.all(transactions.map(transaction => this.enrichTransaction(transaction)));
  }

  private async updateCustomerBalance(transaction: TransactionDocument): Promise<void> {
    const customerId = transaction.customerId.toString();
    
    if (transaction.type === TransactionType.PAYMENT) {
      // Reduce remaining bill for payments
      await this.customersService.updateRemainingBill(customerId, -transaction.amount);
    } else if (transaction.type === TransactionType.EXTRA_CHARGE) {
      // Increase remaining bill for extra charges
      await this.customersService.updateRemainingBill(customerId, transaction.amount);
    }
    // Note: MONTHLY_BILL transactions are handled by the billing service
  }

  private async enrichTransaction(transaction: TransactionDocument): Promise<ITransactionResponse> {
    const customer = await this.customersService.findOne(transaction.customerId.toString());
    const creator = await this.usersService.findById(transaction.createdBy.toString());
    const approver = transaction.approvedBy ? await this.usersService.findById(transaction.approvedBy.toString()) : null;

    const transactionObj = transaction.toObject();

    return {
      _id: transactionObj._id.toString(),
      customerId: transactionObj.customerId.toString(),
      customerName: customer.name,
      type: transactionObj.type,
      amount: transactionObj.amount,
      status: transactionObj.status,
      createdBy: transactionObj.createdBy.toString(),
      creatorName: creator?.username || 'Unknown',
      createdAt: transactionObj.createdAt,
      approvedBy: transactionObj.approvedBy?.toString(),
      approverName: approver?.username,
      approvedAt: transactionObj.approvedAt,
      rejectionReason: transactionObj.rejectionReason,
      description: transactionObj.description,
      referenceNumber: transactionObj.referenceNumber,
      paymentMethod: transactionObj.paymentMethod,
      notes: transactionObj.notes,
    };
  }

  private async generateReferenceNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    // Get count of transactions for today
    const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const endOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
    
    const todayCount = await this.transactionModel.countDocuments({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    });

    const sequence = String(todayCount + 1).padStart(4, '0');
    return `TXN${year}${month}${day}${sequence}`;
  }
}