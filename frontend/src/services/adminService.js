import apiClient from './apiClient';

export const adminService = {
  getAnalytics: async () => {
    const res = await apiClient.get('/admin/analytics');
    return res?.data || res;
  },
  getSalesSummary: async (days = 30) => {
    const res = await apiClient.get('/admin/sales-summary', { params: { days } });
    return res?.data || res;
  },
  getLiveSessions: async () => {
    const res = await apiClient.get('/admin/sessions');
    return res?.data || res;
  }
};
