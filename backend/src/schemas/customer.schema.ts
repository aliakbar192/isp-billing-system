import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { CustomerStatus } from '../common/interfaces/customer.interface';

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
    validate: {
      validator: function(v: number) {
        return v >= 0;
      },
      message: 'Monthly amount must be non-negative'
    }
  })
  monthlyAmount: number; // Amount in PKR

  @Prop({
    required: true,
    min: 0,
    type: Number,
    default: 0,
    validate: {
      validator: function(v: number) {
        return v >= 0;
      },
      message: 'Discount must be non-negative'
    }
  })
  discount: number; // Discount in PKR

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
    validate: {
      validator: function(v: number) {
        return v >= 0;
      },
      message: 'Remaining bill must be non-negative'
    }
  })
  remainingBill: number; // Amount in PKR

  @Prop({
    type: Date,
  })
  lastBillingDate?: Date;

  @Prop({
    type: Date,
  })
  nextBillingDate?: Date;

  @Prop({
    type: String,
    trim: true,
    maxlength: 200,
  })
  notes?: string;

  @Prop({
    type: String,
    trim: true,
    maxlength: 100,
  })
  emergencyContact?: string;

  @Prop({
    type: String,
    trim: true,
    maxlength: 100,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  })
  email?: string;
}

export const CustomerSchema = SchemaFactory.createForClass(Customer);

// Indexes
CustomerSchema.index({ phoneNumber: 1 });
CustomerSchema.index({ status: 1 });
CustomerSchema.index({ remainingBill: 1 });
CustomerSchema.index({ status: 1, remainingBill: 1 });
CustomerSchema.index({ package: 1 });
CustomerSchema.index({ email: 1 }, { sparse: true });
CustomerSchema.index({ createdAt: 1 });
CustomerSchema.index({ nextBillingDate: 1 });

// Virtual for net monthly amount
CustomerSchema.virtual('netMonthlyAmount').get(function() {
  return this.monthlyAmount - this.discount;
});

// Ensure virtual fields are serialized
CustomerSchema.set('toJSON', { virtuals: true });
CustomerSchema.set('toObject', { virtuals: true });

// Pre-save middleware
CustomerSchema.pre('save', function(next) {
  if (this.isModified('phoneNumber')) {
    this.phoneNumber = this.phoneNumber.replace(/\s+/g, '');
  }
  
  if (this.isModified('monthlyAmount') || this.isModified('discount')) {
    if (this.discount > this.monthlyAmount) {
      this.discount = this.monthlyAmount;
    }
  }
  
  next();
});