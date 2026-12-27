import { Router } from 'express';
import {
  register,
  login,
  googleAuth,
  verifyEmail,
  resendOTP,
  refreshToken,
  logout,
  getMe,
  sendPhoneOTP,
  verifyPhoneOTP,
  sendEmailOTP,
  verifyEmailOTP,
  devLogin
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import rateLimit from 'express-rate-limit';

// Initialize the express Router for auth endpoints
const router = Router();

// Strict rate limiter for authentication routes to prevent brute-force attacks
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes window
  max: 100, // Limit each IP to 100 requests per windowMs for testing
  message: { success: false, message: 'Too many auth attempts, please try again later.' },
});

// Auth Routes

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', authLimiter, register);

// @route   POST /api/auth/login
// @desc    Login user and get tokens
// @access  Public
router.post('/login', authLimiter, login);

// @route   POST /api/auth/send-phone-otp
// @desc    Send OTP to phone number for customer
router.post('/send-phone-otp', authLimiter, sendPhoneOTP);

// @route   POST /api/auth/verify-phone-otp
// @desc    Verify phone OTP for customer
router.post('/verify-phone-otp', authLimiter, verifyPhoneOTP);

// @route   POST /api/auth/send-email-otp
// @desc    Send OTP to email for admin / inventory manager
router.post('/send-email-otp', authLimiter, sendEmailOTP);

// @route   POST /api/auth/verify-email-otp
// @desc    Verify email OTP for admin / inventory manager
router.post('/verify-email-otp', authLimiter, verifyEmailOTP);

// DEV ONLY: phone quick login without OTP (needs DEV_LOGIN=true; remove once OTP delivery works)
router.post('/dev-login', authLimiter, devLogin);


// @route   POST /api/auth/google
// @desc    Authenticate with Google
// @access  Public
router.post('/google', authLimiter, googleAuth);

// @route   POST /api/auth/verify-email
// @desc    Verify user email using OTP
// @access  Private
router.post('/verify-email', protect, verifyEmail);

// @route   POST /api/auth/resend-otp
// @desc    Resend the OTP for email verification
// @access  Private
router.post('/resend-otp', protect, resendOTP);

// @route   POST /api/auth/refresh-token
// @desc    Refresh access token
// @access  Public (Requires valid refresh token in body or cookie)
router.post('/refresh-token', refreshToken);

// @route   POST /api/auth/logout
// @desc    Logout user and clear cookies/tokens
// @access  Private
router.post('/logout', protect, logout);

// @route   GET /api/auth/me
// @desc    Get current user profile details
// @access  Private
router.get('/me', protect, getMe);

export default router;
