import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as walletService from '../services/wallet.service.js';

export const getWallet = asyncHandler(async (req, res) => {
  const wallet = await walletService.getOrCreateWallet(req.user._id);
  res.status(200).json(new ApiResponse(200, wallet, 'Wallet fetched successfully'));
});

export const topUp = asyncHandler(async (req, res) => {
  const { amount, paymentMethod } = req.body;
  const result = await walletService.topUpWallet(req.user._id, Number(amount), paymentMethod);
  res.status(200).json(new ApiResponse(200, result, 'Wallet topped up successfully'));
});

export const getTransactions = asyncHandler(async (req, res) => {
  const transactions = await walletService.getUserTransactions(req.user._id);
  res.status(200).json(new ApiResponse(200, transactions, 'Transactions fetched successfully'));
});
