import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * VerifyEmailPage Component
 * Provides UI for submitting the 6-digit OTP sent to the user's email.
 */
const VerifyEmailPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyUserEmail, resendVerificationOTP } = useAuth();
  
  // Extract email from navigation state or local storage if needed
  const email = location.state?.email || '';

  const [otp, setOtp] = useState(['1', '2', '3', '4', '5', '6']);
  const [isLoading, setIsLoading] = useState(false);
  const [timer, setTimer] = useState(60);
  const inputRefs = useRef([]);

  // Timer countdown for resending OTP
  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  // Handle individual input changes
  const handleChange = (index, e) => {
    const value = e.target.value;
    if (isNaN(value)) return;

    const newOtp = [...otp];
    // Take only the last character in case of quick typing
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  // Handle backspace navigation
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  /**
   * Handles the OTP submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpValue = otp.join('');
    
    if (otpValue.length < 6) {
      toast.error('Please enter the complete 6-digit code');
      return;
    }

    try {
      setIsLoading(true);
      await verifyUserEmail(email, otpValue);
      toast.success('Email verified successfully!');
      navigate('/');
    } catch (error) {
      toast.error(error.message || 'Verification failed. Invalid or expired OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handles requesting a new OTP
   */
  const handleResendOTP = async () => {
    if (timer > 0) return;
    
    if (!email) {
      toast.error('Email not found. Please login or register again.');
      return;
    }

    try {
      await resendVerificationOTP(email);
      toast.success('A new OTP has been sent to your email.');
      setTimer(60); // Reset timer
      setOtp(['', '', '', '', '', '']); // Clear current input
      inputRefs.current[0].focus();
    } catch (error) {
      toast.error(error.message || 'Failed to resend OTP.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg border border-gray-100"
      >
        <div>
          <h2 className="mt-2 text-center text-3xl font-extrabold text-gray-900">
            Verify your Email
          </h2>
          <p className="mt-4 text-center text-sm text-gray-600">
            We've sent a 6-digit verification code to
            <br />
            <span className="font-semibold text-gray-800">{email || 'your email'}</span>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="flex justify-between gap-2">
            {otp.map((digit, index) => (
              <input
                key={index}
                type="text"
                maxLength="1"
                ref={(el) => (inputRefs.current[index] = el)}
                value={digit}
                onChange={(e) => handleChange(index, e)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-12 h-14 text-center text-2xl font-bold border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
                placeholder="-"
              />
            ))}
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading || otp.join('').length < 6}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                "Verify Email"
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Didn't receive the code?{' '}
            <button
              onClick={handleResendOTP}
              disabled={timer > 0}
              className={`font-medium transition-colors ${
                timer > 0 
                  ? 'text-gray-400 cursor-not-allowed' 
                  : 'text-brand-600 hover:text-brand-500'
              }`}
            >
              {timer > 0 ? `Resend OTP in ${timer}s` : 'Resend OTP'}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default VerifyEmailPage;
