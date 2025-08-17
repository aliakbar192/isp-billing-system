"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionSchema = exports.Transaction = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const transaction_interface_1 = require("../common/interfaces/transaction.interface");
let Transaction = class Transaction {
    customerId;
    type;
    amount;
    status;
    createdBy;
    approvedBy;
    approvedAt;
    rejectionReason;
    description;
    referenceNumber;
    paymentMethod;
    notes;
    transactionDate;
    isReconciled;
    reconciledAt;
};
exports.Transaction = Transaction;
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        type: mongoose_2.Types.ObjectId,
        ref: 'Customer',
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Transaction.prototype, "customerId", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        enum: transaction_interface_1.TransactionType,
        index: true,
    }),
    __metadata("design:type", String)
], Transaction.prototype, "type", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        min: 0.01,
        type: Number,
        validate: {
            validator: function (v) {
                return v > 0;
            },
            message: 'Amount must be greater than 0'
        }
    }),
    __metadata("design:type", Number)
], Transaction.prototype, "amount", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        enum: transaction_interface_1.TransactionStatus,
        default: transaction_interface_1.TransactionStatus.PENDING,
        index: true,
    }),
    __metadata("design:type", String)
], Transaction.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        type: mongoose_2.Types.ObjectId,
        ref: 'User',
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Transaction.prototype, "createdBy", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Types.ObjectId,
        ref: 'User',
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Transaction.prototype, "approvedBy", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: Date,
    }),
    __metadata("design:type", Date)
], Transaction.prototype, "approvedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        maxlength: 500,
    }),
    __metadata("design:type", String)
], Transaction.prototype, "rejectionReason", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        maxlength: 500,
    }),
    __metadata("design:type", String)
], Transaction.prototype, "description", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        maxlength: 100,
        unique: true,
        sparse: true,
    }),
    __metadata("design:type", String)
], Transaction.prototype, "referenceNumber", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        maxlength: 50,
        enum: ['cash', 'bank_transfer', 'online_payment', 'check', 'other'],
    }),
    __metadata("design:type", String)
], Transaction.prototype, "paymentMethod", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        maxlength: 1000,
    }),
    __metadata("design:type", String)
], Transaction.prototype, "notes", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: Date,
        index: true,
    }),
    __metadata("design:type", Date)
], Transaction.prototype, "transactionDate", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: Boolean,
        default: false,
    }),
    __metadata("design:type", Boolean)
], Transaction.prototype, "isReconciled", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: Date,
    }),
    __metadata("design:type", Date)
], Transaction.prototype, "reconciledAt", void 0);
exports.Transaction = Transaction = __decorate([
    (0, mongoose_1.Schema)({
        timestamps: true,
        collection: 'transactions',
    })
], Transaction);
exports.TransactionSchema = mongoose_1.SchemaFactory.createForClass(Transaction);
exports.TransactionSchema.index({ customerId: 1 });
exports.TransactionSchema.index({ status: 1 });
exports.TransactionSchema.index({ type: 1 });
exports.TransactionSchema.index({ createdBy: 1 });
exports.TransactionSchema.index({ approvedBy: 1 });
exports.TransactionSchema.index({ status: 1, type: 1 });
exports.TransactionSchema.index({ customerId: 1, status: 1 });
exports.TransactionSchema.index({ createdAt: 1 });
exports.TransactionSchema.index({ transactionDate: 1 });
exports.TransactionSchema.index({ referenceNumber: 1 }, { unique: true, sparse: true });
exports.TransactionSchema.index({ paymentMethod: 1 });
exports.TransactionSchema.index({ customerId: 1, createdAt: -1 });
exports.TransactionSchema.index({ status: 1, createdAt: -1 });
exports.TransactionSchema.index({ type: 1, createdAt: -1 });
exports.TransactionSchema.pre('save', function (next) {
    if (this.isNew && !this.transactionDate) {
        this.transactionDate = new Date();
    }
    if (this.isModified('status') && this.status === transaction_interface_1.TransactionStatus.APPROVED) {
        this.approvedAt = new Date();
    }
    next();
});
exports.TransactionSchema.virtual('formattedAmount').get(function () {
    return `PKR ${this.amount.toLocaleString('en-PK', { minimumFractionDigits: 2 })}`;
});
exports.TransactionSchema.set('toJSON', { virtuals: true });
exports.TransactionSchema.set('toObject', { virtuals: true });
//# sourceMappingURL=transaction.schema.js.map