import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  registerUser,
  loginUser,
  googleAuthLogin,
  verifyEmail,
  resendOTP,
  logoutUser,
  getMe,
  verifyPhoneOTP,
  verifyEmailOTP,
  devLogin
} from '../services/authService.js';


// Create the AuthContext
export const AuthContext = createContext(null);

/**
 * AuthProvider component that wraps the application to provide authentication state and actions.
 * Manages user state, authentication status, and initial loading state.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Refreshes user data and checks auth status by calling getMe().
   * Updates user and isAuthenticated state accordingly.
   */
  const refreshUser = useCallback(async () => {
    try {
      const response = await getMe();
      // Backend ApiResponse wraps data in a 'data' property
      const userData = response?.data || response?.user || response;
      setUser(userData); 
      setIsAuthenticated(true);
    } catch (error) {
      setUser(null);
      setIsAuthenticated(false);
    }
  }, []);

  // Initial check on mount to see if user is already logged in (cookie-based session persistence)
  useEffect(() => {
    const checkAuth = async () => {
      await refreshUser();
      setIsLoading(false);
    };
    checkAuth();
  }, [refreshUser]);

  /**
   * Logs in a user.
   * @param {string} email - User's email.
   * @param {string} password - User's password.
   * @returns {Promise<Object>} The response from the login API call.
   */
  const login = async (email, password) => {
    try {
      const response = await loginUser({ email, password });
      setUser(response?.user || response);
      setIsAuthenticated(true);
      toast.success('Logged in successfully!');
      return response;
    } catch (error) {
      toast.error(error.message || 'Login failed');
      throw error;
    }
  };

  /**
   * Registers a new user.
   * @param {Object} data - Registration data.
   * @returns {Promise<Object>} The response from the register API call.
   */
  const register = async (data) => {
    try {
      const response = await registerUser(data);
      toast.success('Registration successful! Please verify your email.');
      return response;
    } catch (error) {
      toast.error(error.message || 'Registration failed');
      throw error;
    }
  };

  /**
   * Logs in a user with Google.
   * @param {Object} googleData - Data received from Google auth.
   * @returns {Promise<Object>} The response from the Google login API call.
   */
  const loginWithGoogle = async (googleData) => {
    try {
      const response = await googleAuthLogin(googleData);
      setUser(response?.user || response);
      setIsAuthenticated(true);
      toast.success('Logged in with Google successfully!');
      return response;
    } catch (error) {
      toast.error(error.message || 'Google login failed');
      throw error;
    }
  };

  /**
   * Verifies the user's email.
   * Supports both verifyUserEmail(otp) and verifyUserEmail(email, otp).
   */
  const verifyUserEmail = async (emailOrOtp, otpParam) => {
    try {
      const otp = otpParam || emailOrOtp;
      const response = await verifyEmail(otp);
      await refreshUser(); // Refresh user to get updated verification status
      return response;
    } catch (error) {
      toast.error(error.message || 'Email verification failed');
      throw error;
    }
  };

  /**
   * Resends the verification OTP.
   * @returns {Promise<Object>} The response from the resend OTP API call.
   */
  const resendVerificationOTP = async () => {
    try {
      const response = await resendOTP();
      toast.success('OTP resent successfully!');
      return response;
    } catch (error) {
      toast.error(error.message || 'Failed to resend OTP');
      throw error;
    }
  };

  /**
   * Logs out the current user.
   */
  const logout = async () => {
    try {
      await logoutUser();
      setUser(null);
      setIsAuthenticated(false);
      toast.success('Logged out successfully!');
    } catch (error) {
      toast.error(error.message || 'Logout failed');
      throw error;
    }
  };

  /**
   * Logs in a customer using Phone OTP
   */
  const loginWithPhoneOTP = async (phone, otp) => {
    try {
      const response = await verifyPhoneOTP(phone, otp);
      const userData = response?.data?.user || response?.user || response;
      setUser(userData);
      setIsAuthenticated(true);
      toast.success('Customer phone login successful!');
      return response;
    } catch (error) {
      toast.error(error.message || 'Phone OTP login failed');
      throw error;
    }
  };

  /**
   * DEV ONLY: quick phone login without OTP (backend must have DEV_LOGIN=true)
   */
  const loginWithDevPhone = async (phone) => {
    const response = await devLogin(phone);
    const userData = response?.data?.user || response?.user || response;
    setUser(userData);
    setIsAuthenticated(true);
    return response;
  };

  /**
   * Logs in Admin / Inventory Manager using Email OTP
   */
  const loginWithEmailOTP = async (email, otp) => {
    try {
      const response = await verifyEmailOTP(email, otp);
      const userData = response?.data?.user || response?.user || response;
      setUser(userData);
      setIsAuthenticated(true);
      toast.success('Admin/Manager OTP login successful!');
      return response;
    } catch (error) {
      toast.error(error.message || 'Email OTP login failed');
      throw error;
    }
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    loginWithPhoneOTP,
    loginWithDevPhone,
    loginWithEmailOTP,
    register,
    loginWithGoogle,
    verifyUserEmail,
    resendVerificationOTP,
    logout,
    refreshUser
  };


  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Custom hook to consume the AuthContext.
 * Provides access to auth state and methods.
 * @returns {Object} The auth context value.
 * @throws {Error} If used outside of an AuthProvider.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
