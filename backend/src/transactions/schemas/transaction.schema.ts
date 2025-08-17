import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { TransactionType, TransactionStatus } from '../../common/interfaces/transaction.interface';

export type TransactionDocument = Transaction & Document;

@Schema({
  timestamps: true,
  collection: 'transactions',
})
export class Transaction {
  @Prop({
    required: true,
    type: Types.ObjectId,
    ref: 'Customer',
  })
  customerId: Types.ObjectId;

  @Prop({
    required: true,
    enum: TransactionType,
  })
  type: TransactionType;

  @Prop({
    required: true,
    min: 0.01,
    type: Number,
  })
  amount: number;

  @Prop({
    required: true,
    enum: TransactionStatus,
    default: TransactionStatus.PENDING,
  })
  status: TransactionStatus;

  @Prop({
    required: true,
    type: Types.ObjectId,
    ref: 'User',
  })
  createdBy: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
  })
  approvedBy?: Types.ObjectId;

  @Prop({
    type: Date,
  })
  approvedAt?: Date;

  @Prop({
    type: String,
    maxlength: 500,
  })
  rejectionReason?: string;

  @Prop({
    type: String,
    maxlength: 500,
  })
  description?: string;
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);

// Index for customer
TransactionSchema.index({ customerId: 1 });

// Index for status
TransactionSchema.index({ status: 1 });

// Index for type
TransactionSchema.index({ type: 1 });

// Index for created by
TransactionSchema.index({ createdBy: 1 });

// Index for approved by
TransactionSchema.index({ approvedBy: 1 });

// Compound index for pending transactions
TransactionSchema.index({ status: 1, type: 1 });

// Compound index for customer transactions
TransactionSchema.index({ customerId: 1, status: 1 });

// Index for date range queries
TransactionSchema.index({ createdAt: 1 });