import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  UseGuards, 
  Request, 
  Query,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  DefaultValuePipe
} from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { ApproveTransactionDto } from './dto/approve-transaction.dto';
import { TransactionSearchDto } from '../common/dto/search.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/interfaces/user.interface';

@Controller('transactions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  create(@Body() createTransactionDto: CreateTransactionDto, @Request() req) {
    return this.transactionsService.create(createTransactionDto, req.user._id);
  }

  @Get()
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  findAll(
    @Query() searchDto: TransactionSearchDto,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    const paginationDto: PaginationDto = { page, limit, sortBy, sortOrder };
    return this.transactionsService.findAll(searchDto, paginationDto);
  }

  @Get('pending')
  @Roles(UserRole.SUPER_ADMIN)
  findPending() {
    return this.transactionsService.findPending();
  }

  @Get('summary')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  getSummary() {
    return this.transactionsService.getTransactionSummary();
  }

  @Get('daily')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  getDailyTransactions(@Query('date') date: string) {
    return this.transactionsService.getDailyTransactions(date);
  }

  @Get('monthly')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  getMonthlyTransactions(
    @Query('year', ParseIntPipe) year: number,
    @Query('month', ParseIntPipe) month: number,
  ) {
    return this.transactionsService.getMonthlyTransactions(year, month);
  }

  @Get('customer/:customerId')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  findByCustomer(@Param('customerId') customerId: string) {
    return this.transactionsService.findByCustomer(customerId);
  }

  @Get('search')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  searchTransactions(@Query() searchDto: TransactionSearchDto) {
    return this.transactionsService.findAll(searchDto);
  }

  @Get(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  findOne(@Param('id') id: string) {
    return this.transactionsService.findOne(id);
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.SUPER_ADMIN)
  approve(
    @Param('id') id: string, 
    @Body() approvalData: ApproveTransactionDto,
    @Request() req
  ) {
    return this.transactionsService.approve(id, req.user._id, approvalData);
  }

  @Post(':id/reject')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.SUPER_ADMIN)
  reject(
    @Param('id') id: string, 
    @Body() approvalData: ApproveTransactionDto, 
    @Request() req
  ) {
    return this.transactionsService.reject(id, req.user._id, approvalData);
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  cancel(
    @Param('id') id: string, 
    @Body() body: { reason?: string },
    @Request() req
  ) {
    return this.transactionsService.cancel(id, req.user._id, body.reason);
  }

  @Post('bulk-approve')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.SUPER_ADMIN)
  bulkApprove(
    @Body() body: { transactionIds: string[]; notes?: string },
    @Request() req
  ) {
    const { transactionIds, notes } = body;
    const approvalData = { notes };
    
    return Promise.all(
      transactionIds.map(id => 
        this.transactionsService.approve(id, req.user._id, approvalData)
      )
    );
  }

  @Post('bulk-reject')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.SUPER_ADMIN)
  bulkReject(
    @Body() body: { transactionIds: string[]; rejectionReason: string; notes?: string },
    @Request() req
  ) {
    const { transactionIds, rejectionReason, notes } = body;
    const approvalData = { rejectionReason, notes };
    
    return Promise.all(
      transactionIds.map(id => 
        this.transactionsService.reject(id, req.user._id, approvalData)
      )
    );
  }
}