/**
 * Auth Controller
 * Handles incoming requests and outbound responses for authentication-related routes.
 * Delegates business logic to auth.service.js.
 */

import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';
import * as authService from '../services/auth.service.js';
import sendEmail, { generateOTPEmailTemplate } from '../utils/emailSender.js';

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = asyncHandler(async (req, res) => {
    // 1. Extract required fields from request body
    const { name, email, password, phone, role } = req.body;

    // 2. Validate required fields
    if (!name || !email || !password) {
        throw new ApiError(400, 'Name, email, and password are required');
    }

    // 3. Delegate to authService for business logic
    const { user, otp, accessToken, refreshToken } = await authService.registerUser({ name, email, password, phone, role });

    // 4. Send OTP email to the user for verification
    const emailSubject = 'Verify your SmartClip account';
    
    await sendEmail({
        to: email,
        subject: emailSubject,
        html: generateOTPEmailTemplate(name, otp)
    });

    // 4b. Set token cookies so user is authenticated for verify-email step
    authService.setTokenCookies(res, accessToken, refreshToken);

    // 5. Send success response
    res.status(201).json(
        new ApiResponse(201, { user, accessToken }, 'Registration successful. Please verify your email.')
    );
});

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = asyncHandler(async (req, res) => {
    // 1. Extract credentials
    const { email, password } = req.body;

    // 2. Validate presence of credentials
    if (!email || !password) {
        throw new ApiError(400, 'Email and password are required');
    }

    // 3. Delegate authentication to service
    const { user, accessToken, refreshToken } = await authService.loginUser(email, password);

    // 4. Set token cookies
    authService.setTokenCookies(res, accessToken, refreshToken);

    // 5. Send success response
    res.status(200).json(
        new ApiResponse(200, { user, accessToken }, 'Login successful')
    );
});

/**
 * @desc    Google Authentication
 * @route   POST /api/auth/google
 * @access  Public
 */
export const googleAuth = asyncHandler(async (req, res) => {
    // 1. Extract Google profile data sent from the client
    const { googleId, email, name, avatar } = req.body;

    // 2. Delegate to service to handle Google auth logic
    const { user, accessToken, refreshToken } = await authService.googleAuthHandler({ googleId, email, name, avatar });

    // 3. Set token cookies
    authService.setTokenCookies(res, accessToken, refreshToken);

    // 4. Send success response
    res.status(200).json(
        new ApiResponse(200, { user, accessToken }, 'Google authentication successful')
    );
});

/**
 * @desc    Verify email using OTP
 * @route   POST /api/auth/verify-email
 * @access  Private
 */
export const verifyEmail = asyncHandler(async (req, res) => {
    // 1. Extract OTP from request body
    const { otp } = req.body;
    
    // 2. Extract userId from authenticated request (set by auth middleware)
    const userId = req.user._id;

    // 3. Delegate verification to service
    const user = await authService.verifyEmailWithOTP(userId, otp);

    // 4. Send success response
    res.status(200).json(
        new ApiResponse(200, { user }, 'Email verified successfully')
    );
});

/**
 * @desc    Resend verification OTP
 * @route   POST /api/auth/resend-otp
 * @access  Private
 */
export const resendOTP = asyncHandler(async (req, res) => {
    // 1. Extract userId from authenticated request
    const userId = req.user._id;

    // 2. Delegate to service to generate new OTP
    const { user, otp, demo } = await authService.resendOTP(userId);

    if (demo) {
        return res.status(200).json(new ApiResponse(200, null, 'Demo mode: use the demo OTP'));
    }

    // 3. Send the new OTP via email
    const emailSubject = 'Resend: Verify your SmartClip account';
    
    await sendEmail({
        to: user.email,
        subject: emailSubject,
        html: generateOTPEmailTemplate(user.name, otp)
    });

    // 4. Send success response
    res.status(200).json(
        new ApiResponse(200, null, 'OTP resent successfully')
    );
});

/**
 * @desc    Refresh access token
 * @route   POST /api/auth/refresh-token
 * @access  Public
 */
export const refreshToken = asyncHandler(async (req, res) => {
    // 1. Get refresh token from cookies or body
    const token = req.cookies.refreshToken || req.body.refreshToken;

    // 2. Validate token presence
    if (!token) {
        throw new ApiError(401, 'Unauthorized request: Refresh token is missing');
    }

    // 3. Delegate to service to refresh tokens
    const { accessToken, refreshToken: newRefreshToken } = await authService.refreshAccessToken(token);

    // 4. Set new token cookies
    authService.setTokenCookies(res, accessToken, newRefreshToken);

    // 5. Send success response with new access token
    res.status(200).json(
        new ApiResponse(200, { accessToken }, 'Access token refreshed successfully')
    );
});

/**
 * @desc    Logout user
 * @route   POST /api/auth/logout
 * @access  Private
 */
export const logout = asyncHandler(async (req, res) => {
    // 1. Delegate to service to handle database updates
    await authService.logoutUser(req.user._id);

    // 2. Clear token cookies
    const options = {
        httpOnly: true,
        secure: true
    };
    res.clearCookie('accessToken', options)
       .clearCookie('refreshToken', options);

    // 3. Send success response
    res.status(200).json(
        new ApiResponse(200, null, 'Logged out successfully')
    );
});

/**
 * @desc    Send Phone OTP for Customer Login
 * @route   POST /api/auth/send-phone-otp
 * @access  Public
 */
export const sendPhoneOTP = asyncHandler(async (req, res) => {
    const { phone, email } = req.body;
    const { phone: cleanPhone, email: userEmail, otp, smsDelivered, emailDelivered, demo } = await authService.sendPhoneOTP(phone, email);

    if (demo) {
        return res.status(200).json(
            new ApiResponse(200, { phone: cleanPhone, email: userEmail, demo: true, demoOtp: authService.getDemoOtp() }, 'Demo mode: use the demo OTP')
        );
    }

    if (!smsDelivered && !emailDelivered) {
        throw new ApiError(502, 'Could not deliver the OTP by SMS or email. Check the SMS/SMTP settings and try again.');
    }

    const channels = [smsDelivered && `SMS to ${cleanPhone}`, emailDelivered && `email ${userEmail}`].filter(Boolean).join(' and ');
    res.status(200).json(
        new ApiResponse(200, { phone: cleanPhone, email: userEmail, smsDelivered, emailDelivered }, `OTP sent via ${channels}`)
    );
});


/**
 * @desc    Verify Phone OTP and Login Customer
 * @route   POST /api/auth/verify-phone-otp
 * @access  Public
 */
export const verifyPhoneOTP = asyncHandler(async (req, res) => {
    const { phone, otp } = req.body;
    const { user, accessToken, refreshToken } = await authService.verifyPhoneOTP(phone, otp);

    authService.setTokenCookies(res, accessToken, refreshToken);

    res.status(200).json(
        new ApiResponse(200, { user, accessToken }, 'Phone OTP verification successful')
    );
});

/**
 * @desc    DEV ONLY quick login by phone (no OTP). 404s unless DEV_LOGIN=true.
 * @route   POST /api/auth/dev-login
 * @access  Public (development)
 */
export const devLogin = asyncHandler(async (req, res) => {
    const { user, accessToken, refreshToken } = await authService.devLoginByPhone(req.body.phone);
    authService.setTokenCookies(res, accessToken, refreshToken);
    res.status(200).json(new ApiResponse(200, { user, accessToken }, 'Development login successful'));
});

/**
 * @desc    Send Email OTP for Admin / Inventory Manager Login
 * @route   POST /api/auth/send-email-otp
 * @access  Public
 */
export const sendEmailOTP = asyncHandler(async (req, res) => {
    const { email, role } = req.body;
    const { email: cleanEmail, role: userRole, otp, demo } = await authService.sendEmailOTP(email, role);

    if (demo) {
        return res.status(200).json(
            new ApiResponse(200, { email: cleanEmail, role: userRole, demo: true, demoOtp: authService.getDemoOtp() }, 'Demo mode: use the demo OTP')
        );
    }

    let previewUrl = null;
    try {
        const mailResult = await sendEmail({
            to: cleanEmail,
            subject: 'SmartClip Management Security ODP Code',
            html: generateOTPEmailTemplate(role === 'admin' ? 'Store Administrator' : 'Inventory Manager', otp)
        });
        previewUrl = mailResult?.previewUrl || null;
    } catch (e) {
        throw new ApiError(502, 'Could not send the OTP email. Check the SMTP settings.');
    }
    if (previewUrl) {
        throw new ApiError(503, 'Email is not configured (SMTP_USER / SMTP_PASS missing), so the OTP was not delivered.');
    }

    res.status(200).json(
        new ApiResponse(200, { email: cleanEmail, role: userRole, previewUrl }, `ODP sent to email ${cleanEmail}`)
    );
});


/**
 * @desc    Verify Email OTP and Login Admin / Inventory Manager
 * @route   POST /api/auth/verify-email-otp
 * @access  Public
 */
export const verifyEmailOTP = asyncHandler(async (req, res) => {
    const { email, otp } = req.body;
    const { user, accessToken, refreshToken } = await authService.verifyEmailOTP(email, otp);

    authService.setTokenCookies(res, accessToken, refreshToken);

    res.status(200).json(
        new ApiResponse(200, { user, accessToken }, 'Email OTP login successful')
    );
});

/**
 * @desc    Get current logged in user (Me)
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = asyncHandler(async (req, res) => {
    // 1. Return the user populated by the auth middleware
    res.status(200).json(
        new ApiResponse(200, req.user, 'Current user details fetched successfully')
    );
});

