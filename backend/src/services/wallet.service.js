import { Wallet } from '../models/Wallet.model.js';
import { Transaction } from '../models/Transaction.model.js';
import ApiError from '../utils/ApiError.js';

/**
 * Gets user's wallet. Creates one with default starting balance if it doesn't exist yet.
 */
export const getOrCreateWallet = async (userId) => {
  let wallet = await Wallet.findOne({ user: userId });
  if (!wallet) {
    wallet = await Wallet.create({ user: userId, balance: 10000.00, currency: 'INR' });
    // Record initial starting bonus transaction
    await Transaction.create({
      user: userId,
      wallet: wallet._id,
      type: 'topup',
      amount: 10000.00,
      paymentMethod: 'mock_gateway',
      description: 'Welcome Bonus Credit (INR)'
    });
  }
  return wallet;
};

/**
 * Tops up funds into user wallet.
 */
export const topUpWallet = async (userId, amount, paymentMethod = 'mock_gateway') => {
  if (!amount || amount <= 0) {
    throw new ApiError(400, 'Top-up amount must be greater than zero');
  }

  const wallet = await getOrCreateWallet(userId);

  wallet.balance += amount;
  await wallet.save();

  const transaction = await Transaction.create({
    user: userId,
    wallet: wallet._id,
    type: 'topup',
    amount,
    paymentMethod,
    status: 'completed',
    description: `Wallet Top-Up via ${paymentMethod}`
  });

  return { wallet, transaction };
};

/**
 * Gets transaction ledger for a user.
 */
export const getUserTransactions = async (userId) => {
  return await Transaction.find({ user: userId }).sort({ createdAt: -1 });
};

/**
 * Deducts balance for purchases.
 */
export const deductBalance = async (userId, amount, description = 'Smart Bag Purchase') => {
  const wallet = await getOrCreateWallet(userId);

  if (wallet.balance < amount) {
    throw new ApiError(400, `Insufficient wallet balance. Total: $${amount.toFixed(2)}, Available: $${wallet.balance.toFixed(2)}`);
  }

  wallet.balance -= amount;
  await wallet.save();

  const transaction = await Transaction.create({
    user: userId,
    wallet: wallet._id,
    type: 'purchase',
    amount,
    paymentMethod: 'wallet_internal',
    status: 'completed',
    description
  });

  return { wallet, transaction };
};
