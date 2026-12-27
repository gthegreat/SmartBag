import apiClient from './apiClient';

export const walletService = {
  getWallet: async () => {
    const res = await apiClient.get('/wallet');
    return res?.data || res;
  },
  topUp: async (amount, paymentMethod = 'mock_gateway') => {
    const res = await apiClient.post('/wallet/topup', { amount, paymentMethod });
    return res?.data || res;
  },
  getTransactions: async () => {
    const res = await apiClient.get('/wallet/transactions');
    return res?.data || res;
  }
};
