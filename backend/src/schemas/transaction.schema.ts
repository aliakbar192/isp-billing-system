import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { TransactionType, TransactionStatus } from '../common/interfaces/transaction.interface';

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
    index: true,
  })
  customerId: Types.ObjectId;

  @Prop({
    required: true,
    enum: TransactionType,
    index: true,
  })
  type: TransactionType;

  @Prop({
    required: true,
    min: 0.01,
    type: Number,
    validate: {
      validator: function(v: number) {
        return v > 0;
      },
      message: 'Amount must be greater than 0'
    }
  })
  amount: number; // Amount in PKR

  @Prop({
    required: true,
    enum: TransactionStatus,
    default: TransactionStatus.PENDING,
    index: true,
  })
  status: TransactionStatus;

  @Prop({
    required: true,
    type: Types.ObjectId,
    ref: 'User',
    index: true,
  })
  createdBy: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    index: true,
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

  @Prop({
    type: String,
    maxlength: 100,
    unique: true,
    sparse: true,
  })
  referenceNumber?: string;

  @Prop({
    type: String,
    maxlength: 50,
    enum: ['cash', 'bank_transfer', 'online_payment', 'check', 'other'],
  })
  paymentMethod?: string;

  @Prop({
    type: String,
    maxlength: 1000,
  })
  notes?: string;

  @Prop({
    type: Date,
    index: true,
  })
  transactionDate?: Date;

  @Prop({
    type: Boolean,
    default: false,
  })
  isReconciled?: boolean;

  @Prop({
    type: Date,
  })
  reconciledAt?: Date;
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);

// Indexes
TransactionSchema.index({ customerId: 1 });
TransactionSchema.index({ status: 1 });
TransactionSchema.index({ type: 1 });
TransactionSchema.index({ createdBy: 1 });
TransactionSchema.index({ approvedBy: 1 });
TransactionSchema.index({ status: 1, type: 1 });
TransactionSchema.index({ customerId: 1, status: 1 });
TransactionSchema.index({ createdAt: 1 });
TransactionSchema.index({ transactionDate: 1 });
TransactionSchema.index({ referenceNumber: 1 }, { unique: true, sparse: true });
TransactionSchema.index({ paymentMethod: 1 });

// Compound indexes for better query performance
TransactionSchema.index({ customerId: 1, createdAt: -1 });
TransactionSchema.index({ status: 1, createdAt: -1 });
TransactionSchema.index({ type: 1, createdAt: -1 });

// Pre-save middleware
TransactionSchema.pre('save', function(next) {
  if (this.isNew && !this.transactionDate) {
    this.transactionDate = new Date();
  }
  
  if (this.isModified('status') && this.status === TransactionStatus.APPROVED) {
    this.approvedAt = new Date();
  }
  
  next();
});

// Virtual for formatted amount
TransactionSchema.virtual('formattedAmount').get(function() {
  return `PKR ${this.amount.toLocaleString('en-PK', { minimumFractionDigits: 2 })}`;
});

// Ensure virtual fields are serialized
TransactionSchema.set('toJSON', { virtuals: true });
TransactionSchema.set('toObject', { virtuals: true });