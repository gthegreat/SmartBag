import apiClient from './apiClient';

export const checkoutService = {
  processCheckout: async (bagId) => {
    const res = await apiClient.post('/checkout/process', { bagId });
    return res?.data || res;
  },
  getOrders: async () => {
    const res = await apiClient.get('/checkout/orders');
    return res?.data || res;
  },
  getOrderDetails: async (orderId) => {
    const res = await apiClient.get(`/checkout/orders/${orderId}`);
    return res?.data || res;
  }
};
