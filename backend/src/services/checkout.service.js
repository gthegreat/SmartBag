import { ShoppingSession } from '../models/ShoppingSession.model.js';
import { Product } from '../models/Product.model.js';
import { Order } from '../models/Order.model.js';
import { Invoice } from '../models/Invoice.model.js';
import { User } from '../models/User.model.js';
import * as walletService from './wallet.service.js';
import ApiError from '../utils/ApiError.js';
import { getIO } from '../sockets/index.js';
import { endSession } from './device.service.js';

/**
 * Performs autonomous checkout for an active shopping session.
 */
export const processCheckout = async (userId, bagId) => {
  // 1. Find active shopping session
  const session = await ShoppingSession.findOne({ bagId, user: userId, status: 'active' }).populate('items.product');
  if (!session) {
    throw new ApiError(404, 'No active shopping session of yours found for this bag');
  }

  if (!session.items || session.items.length === 0) {
    throw new ApiError(400, 'Cannot checkout an empty bag');
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const subtotal = session.totalAmount;
  const tax = Number((subtotal * 0.05).toFixed(2)); // 5% tax
  const totalAmount = Number((subtotal + tax).toFixed(2));

  // 2. Deduct wallet balance
  await walletService.deductBalance(
    userId,
    totalAmount,
    `SmartClip Checkout (${session.items.length} items)`
  );

  // 3. Prepare order items
  const orderItems = session.items.map(item => ({
    product: item.product._id,
    name: item.product.name,
    price: item.product.price,
    rfidTag: item.rfidTag,
    quantity: 1
  }));

  // 4. Create Order
  const order = await Order.create({
    user: userId,
    bagId,
    items: orderItems,
    subtotal,
    tax,
    totalAmount,
    paymentStatus: 'paid',
    orderStatus: 'completed'
  });

  // 5. Generate Invoice
  const invoice = await Invoice.create({
    order: order._id,
    user: userId,
    customerName: user.name,
    customerEmail: user.email,
    items: orderItems,
    subtotal,
    tax,
    totalAmount,
    paymentMethod: 'Smart Wallet'
  });

  // Link invoice number to order
  order.invoiceNumber = invoice.invoiceNumber;
  await order.save();

  // 6. Deduct product inventory stock
  for (const item of session.items) {
    await Product.findByIdAndUpdate(item.product._id, {
      $inc: { stock: -1 }
    });
  }

  // 7. Complete the session: frees the bag and logs the shopper off the device
  await endSession(session, 'completed', 'checkout_complete', {
    orderNumber: order.orderNumber,
    totalAmount
  });

  // 8. Broadcast live checkout success via Socket.io
  try {
    const io = getIO();
    io.to(`session:${session._id}`).emit('checkout_success', {
      orderId: order._id,
      orderNumber: order.orderNumber,
      invoiceNumber: invoice.invoiceNumber,
      totalAmount
    });
  } catch (err) {
    console.error('Socket notification error on checkout:', err.message);
  }

  return { order, invoice };
};

/**
 * Gets orders for a user.
 */
export const getUserOrders = async (userId) => {
  return await Order.find({ user: userId }).sort({ createdAt: -1 });
};

/**
 * Gets single order with invoice.
 */
export const getOrderDetails = async (userId, orderId) => {
  const order = await Order.findOne({ _id: orderId, user: userId }).populate('items.product');
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  const invoice = await Invoice.findOne({ order: order._id });
  return { order, invoice };
};
