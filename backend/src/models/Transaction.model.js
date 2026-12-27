import mongoose, { Schema } from 'mongoose';

const transactionSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    wallet: {
      type: Schema.Types.ObjectId,
      ref: 'Wallet',
      required: true
    },
    type: {
      type: String,
      enum: ['topup', 'purchase', 'refund'],
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    paymentMethod: {
      type: String,
      enum: ['card', 'upi', 'netbanking', 'wallet_internal', 'mock_gateway'],
      default: 'mock_gateway'
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'completed'
    },
    description: {
      type: String,
      default: ''
    },
    referenceId: {
      type: String,
      default: () => 'TXN-' + Math.floor(100000000 + Math.random() * 900000000)
    }
  },
  {
    timestamps: true
  }
);

export const Transaction = mongoose.model('Transaction', transactionSchema);
