import { IsString, IsNotEmpty, IsNumber, IsOptional, Min, MinLength, MaxLength, IsMongoId, IsEnum, IsIn } from 'class-validator';
import { Transform } from 'class-transformer';
import { TransactionType } from '../../common/interfaces/transaction.interface';

const PAYMENT_METHODS = ['cash', 'bank_transfer', 'online_payment', 'check', 'other'];

export class CreateTransactionDto {
  @IsString()
  @IsNotEmpty({ message: 'Customer ID is required' })
  @IsMongoId({ message: 'Invalid customer ID format' })
  customerId: string;

  @IsEnum(TransactionType, { message: 'Invalid transaction type' })
  @IsNotEmpty({ message: 'Transaction type is required' })
  type: TransactionType;

  @IsNumber({}, { message: 'Amount must be a valid number' })
  @Min(0.01, { message: 'Amount must be greater than 0' })
  @Transform(({ value }) => parseFloat(value))
  amount: number; // Amount in PKR

  @IsString()
  @IsOptional()
  @MinLength(5, { message: 'Description must be at least 5 characters long' })
  @MaxLength(500, { message: 'Description cannot exceed 500 characters' })
  @Transform(({ value }) => value?.trim())
  description?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100, { message: 'Reference number cannot exceed 100 characters' })
  @Transform(({ value }) => value?.trim())
  referenceNumber?: string;

  @IsString()
  @IsOptional()
  @IsIn(PAYMENT_METHODS, { message: 'Invalid payment method' })
  @Transform(({ value }) => value?.toLowerCase())
  paymentMethod?: string;

  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Notes cannot exceed 1000 characters' })
  @Transform(({ value }) => value?.trim())
  notes?: string;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => value?.trim())
  transactionDate?: string;
}