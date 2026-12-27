import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as checkoutService from '../services/checkout.service.js';

export const checkout = asyncHandler(async (req, res) => {
  const { bagId } = req.body;
  if (!bagId) {
    return res.status(400).json(new ApiResponse(400, null, 'bagId is required for checkout'));
  }

  const result = await checkoutService.processCheckout(req.user._id, bagId);
  res.status(200).json(new ApiResponse(200, result, 'Checkout completed successfully!'));
});

export const getOrders = asyncHandler(async (req, res) => {
  const orders = await checkoutService.getUserOrders(req.user._id);
  res.status(200).json(new ApiResponse(200, orders, 'Orders fetched successfully'));
});

export const getOrder = asyncHandler(async (req, res) => {
  const result = await checkoutService.getOrderDetails(req.user._id, req.params.id);
  res.status(200).json(new ApiResponse(200, result, 'Order details fetched successfully'));
});
