import apiClient from './apiClient.js';

/**
 * Registers a new user.
 * @param {Object} data - The user registration data (e.g., name, email, password, role).
 * @returns {Promise<Object>} The API response.
 */
export const registerUser = (data) => apiClient.post('/auth/register', data);

/**
 * Logs in an existing user.
 * @param {Object} data - The user login data (e.g., email, password).
 * @returns {Promise<Object>} The API response.
 */
export const loginUser = (data) => apiClient.post('/auth/login', data);

/**
 * Logs in a user using Google authentication.
 * @param {Object} data - The Google authentication data.
 * @returns {Promise<Object>} The API response.
 */
export const googleAuthLogin = (data) => apiClient.post('/auth/google', data);

/**
 * Verifies a user's email address using an OTP.
 * @param {string} otp - The One-Time Password sent to the user's email.
 * @returns {Promise<Object>} The API response.
 */
export const verifyEmail = (otp) => apiClient.post('/auth/verify-email', { otp });

/**
 * Resends the email verification OTP.
 * @returns {Promise<Object>} The API response.
 */
export const resendOTP = () => apiClient.post('/auth/resend-otp');

/**
 * Refreshes the authentication token.
 * @returns {Promise<Object>} The API response.
 */
export const refreshToken = () => apiClient.post('/auth/refresh-token');

/**
 * Logs out the current user.
 * @returns {Promise<Object>} The API response.
 */
export const logoutUser = () => apiClient.post('/auth/logout');

/**
 * Sends OTP to a customer's phone number.
 */
export const sendPhoneOTP = (phone, email) => apiClient.post('/auth/send-phone-otp', { phone, email });


/**
 * Verifies Phone OTP for customer login.
 */
export const verifyPhoneOTP = (phone, otp) => apiClient.post('/auth/verify-phone-otp', { phone, otp });

/**
 * Sends OTP to email for admin / inventory manager.
 */
/** DEV ONLY quick login (backend needs DEV_LOGIN=true). */
export const devLogin = (phone) => apiClient.post('/auth/dev-login', { phone });

export const sendEmailOTP = (email, role) => apiClient.post('/auth/send-email-otp', { email, role });

/**
 * Verifies Email OTP for admin / inventory manager login.
 */
export const verifyEmailOTP = (email, otp) => apiClient.post('/auth/verify-email-otp', { email, otp });

/**
 * Gets the current authenticated user's profile information.
 * @returns {Promise<Object>} The API response.
 */
export const getMe = () => apiClient.get('/auth/me');

