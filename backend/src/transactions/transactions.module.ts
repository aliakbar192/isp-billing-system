import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TransactionsService } from './transactions.service';
import { TransactionsController } from './transactions.controller';
import { Transaction, TransactionSchema } from '../schemas/transaction.schema';
import { CustomersModule } from '../customers/customers.module';
import { UsersModule } from '../users/users.module';
import { PaginationService } from '../common/services/pagination.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Transaction.name, schema: TransactionSchema }]),
    CustomersModule,
    UsersModule,
  ],
  controllers: [TransactionsController],
  providers: [TransactionsService, PaginationService],
  exports: [TransactionsService],
})
export class TransactionsModule {}