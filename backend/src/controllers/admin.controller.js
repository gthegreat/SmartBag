import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as adminService from '../services/admin.service.js';

export const getAnalytics = asyncHandler(async (req, res) => {
  const analytics = await adminService.getStoreAnalytics();
  res.status(200).json(new ApiResponse(200, analytics, 'Analytics loaded successfully'));
});

export const getLiveSessions = asyncHandler(async (req, res) => {
  const sessions = await adminService.getActiveSessions();
  res.status(200).json(new ApiResponse(200, sessions, 'Live sessions loaded successfully'));
});

export const getSalesSummary = asyncHandler(async (req, res) => {
  const days = Math.min(Math.max(parseInt(req.query.days, 10) || 30, 1), 365);
  const summary = await adminService.getSalesSummary(days);
  res.status(200).json(new ApiResponse(200, summary, 'Sales summary loaded successfully'));
});
