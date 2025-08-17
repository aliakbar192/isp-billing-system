import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { CustomerStatus } from '../../common/interfaces/customer.interface';

export type CustomerDocument = Customer & Document;

@Schema({
  timestamps: true,
  collection: 'customers',
})
export class Customer {
  @Prop({
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100,
  })
  name: string;

  @Prop({
    required: true,
    unique: true,
    trim: true,
    match: /^[0-9+\-\s()]+$/,
  })
  phoneNumber: string;

  @Prop({
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100,
  })
  package: string;

  @Prop({
    required: true,
    min: 0,
    type: Number,
  })
  monthlyAmount: number;

  @Prop({
    required: true,
    min: 0,
    type: Number,
    default: 0,
  })
  discount: number;

  @Prop({
    required: true,
    trim: true,
    minlength: 10,
    maxlength: 500,
  })
  address: string;

  @Prop({
    required: true,
    enum: CustomerStatus,
    default: CustomerStatus.ACTIVE,
  })
  status: CustomerStatus;

  @Prop({
    required: true,
    type: Number,
    default: 0,
  })
  remainingBill: number;
}

export const CustomerSchema = SchemaFactory.createForClass(Customer);

// Index for phone number
CustomerSchema.index({ phoneNumber: 1 });

// Index for status
CustomerSchema.index({ status: 1 });

// Index for remaining bill
CustomerSchema.index({ remainingBill: 1 });

// Compound index for active customers with remaining bills
CustomerSchema.index({ status: 1, remainingBill: 1 });