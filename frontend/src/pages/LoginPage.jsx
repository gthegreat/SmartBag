import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Mail, Phone, Lock, Eye, EyeOff, Loader2, ShieldCheck, ShoppingBag, KeyRound, ArrowRight, CheckCircle2, MessageSquare } from 'lucide-react';

import { useAuth } from '../context/AuthContext.jsx';
import { sendPhoneOTP, sendEmailOTP, devLogin } from '../services/authService.js';

/**
 * LoginPage Component
 * Supports:
 * 1) Customer Mobile Phone + Direct OTP Login
 * 2) Admin / Inventory Manager Email + Direct OTP Login
 */
const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  // Where ProtectedRoute sent the user from (e.g. a scanned bag QR at /pair?t=...)
  const returnTo = location.state?.from ? `${location.state.from.pathname}${location.state.from.search || ''}` : null;
  const [searchParams] = useSearchParams();
  const { loginWithDevPhone, loginWithPhoneOTP, loginWithEmailOTP, loginWithGoogle } = useAuth();
  
  // Active Tab: 'customer', 'admin', 'inventory'
  const initialRole = searchParams.get('role') === 'customer' || !searchParams.get('role') ? 'customer' : 'admin';
  const [activeTab, setActiveTab] = useState(initialRole);

  // Form States
  const [phone, setPhone] = useState('9876543210');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1: Enter Phone/Email, 2: Enter OTP
  const [sentOtpCode, setSentOtpCode] = useState(null);
  
  // UI states
  const [isLoading, setIsLoading] = useState(false);

  // Sync inputs on tab switch
  useEffect(() => {
    setStep(1);
    setOtp('');
    setSentOtpCode(null);
    if (activeTab === 'admin') {
      setEmail('');
    } else {
      setPhone('9876543210');
    }
  }, [activeTab]);

  const [emailPreviewUrl, setEmailPreviewUrl] = useState(null);

  /**
   * Step 1: Send ODP to Phone (Customer) or Email (Admin/Manager)
   */
  const handleSendOTP = async (e) => {
    if (e) e.preventDefault();
    setIsLoading(true);

    try {
      if (activeTab === 'customer') {
        if (!phone || phone.length < 10) {
          toast.error('Please enter a valid 10-digit mobile number');
          setIsLoading(false);
          return;
        }
        const res = await sendPhoneOTP(phone);
        const demoOtp = res?.data?.demoOtp;
        setSentOtpCode(null);
        setOtp(demoOtp || '');
        setStep(2);
        toast.success(demoOtp ? `Demo mode: OTP ${demoOtp} filled in` : `OTP sent by SMS to +91 ${phone}`, { duration: 5000 });
      } else {
        if (!email) {
          toast.error('Please enter your official email address');
          setIsLoading(false);
          return;
        }
        const res = await sendEmailOTP(email, 'admin');
        const pUrl = res?.data?.previewUrl || res?.previewUrl;
        const demoOtp = res?.data?.demoOtp;
        setEmailPreviewUrl(pUrl);
        setSentOtpCode(null);
        setOtp(demoOtp || '');
        setStep(2);
        toast.success(demoOtp ? `Demo mode: OTP ${demoOtp} filled in` : `OTP sent to ${email}`, { duration: 5000 });
      }

    } catch (error) {
      toast.error(error.message || 'Failed to send ODP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };


  // DEV ONLY quick login (shown only in the Vite dev server, never in a production build)
  const handleDevLogin = async () => {
    if (!phone || phone.length < 10) {
      toast.error('Enter your 10-digit mobile number first');
      return;
    }
    setIsLoading(true);
    try {
      await loginWithDevPhone(phone);
      toast.success('Signed in (development login)');
      navigate(returnTo || '/scan');
    } catch (error) {
      toast.error(error.message || 'Development login is disabled');
    } finally {
      setIsLoading(false);
    }
  };

  const autoFillOtp = () => {
    if (sentOtpCode) {
      setOtp(sentOtpCode);
      toast.success(`Auto-filled live OTP: ${sentOtpCode}`);
    }
  };



  /**
   * Step 2: Verify OTP and Complete Login
   */
  const handleVerifyOTP = async (e) => {
    if (e) e.preventDefault();
    if (!otp || otp.length < 6) {
      toast.error('Please enter the complete 6-digit OTP');
      return;
    }

    setIsLoading(true);
    try {
      if (activeTab === 'customer') {
        await loginWithPhoneOTP(phone, otp);
        toast.success('Customer authentication successful!');
        navigate(returnTo || '/scan');
      } else {
        await loginWithEmailOTP(email, otp);
        toast.success('Welcome to your shop dashboard!');
        navigate('/inventory');
      }
    } catch (error) {
      toast.error(error.message || 'Invalid OTP code. Please check and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Quick Demo Fill Buttons
   */
  const fillDemo = (roleType) => {
    setActiveTab(roleType);
    setStep(1);
    if (roleType === 'customer') {
      setPhone('9876543210');
      toast.success('Demo Customer Mobile (+91 9876543210) loaded');
    } else {
      setEmail('');
      toast.success('Shop owner login selected');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-smartbag-pattern px-4 py-12 sm:px-6 lg:px-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={`max-w-md w-full space-y-6 p-8 rounded-3xl shadow-2xl transition-all duration-300 backdrop-blur-xl border ${
          activeTab === 'customer'
            ? 'bg-white/90 text-gray-900 border-emerald-100 shadow-emerald-500/10'
            : 'bg-slate-950/95 text-white border-purple-800/60 shadow-purple-900/30'
        }`}
      >
        {/* Role Selection Segmented Control */}
        <div>
          <div className="flex bg-gray-100/10 p-1.5 rounded-2xl border border-gray-200/20 space-x-1 mb-4">
            <button
              type="button"
              onClick={() => setActiveTab('customer')}
              className={`flex-1 py-2 px-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center space-x-1 ${
                activeTab === 'customer'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-gray-800'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>🛍️ Customer</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`flex-1 py-2 px-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center space-x-1 ${
                activeTab === 'admin'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>🏪 Shop Owner (Inventory)</span>
            </button>
          </div>

          <div className="text-center">
            {activeTab === 'customer' ? (
              <div>
                <span className="inline-flex items-center space-x-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2">
                  <span>📲 Direct Mobile OTP Login</span>
                </span>
                <h2 className="text-2xl font-black text-gray-900">SmartClip Shopper</h2>
                <p className="mt-1 text-xs text-gray-500">
                  Enter your mobile number to receive a direct 6-digit OTP code
                </p>
              </div>
            ) : (
              <div>
                <span className="inline-flex items-center space-x-1 bg-purple-900/60 text-purple-300 border border-purple-700/50 text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2">
                  <span>📧 Email OTP Login</span>
                </span>
                <h2 className="text-2xl font-black text-white">Shop Owner Portal</h2>
                <p className="mt-1 text-xs text-slate-300">
                  Stock, sales, profit &amp; loss, and live store monitoring
                </p>
              </div>
            )}
          </div>
        </div>

        {/* STEP 1: Enter Phone / Email */}
        {step === 1 ? (
          <form onSubmit={handleSendOTP} className="space-y-4">
            {activeTab === 'customer' ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-gray-700">
                    Mobile Phone Number
                  </label>
                  <div className="relative rounded-2xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 font-bold text-xs">
                      +91
                    </div>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      className="block w-full pl-12 pr-4 sm:text-sm rounded-2xl py-3 border border-gray-300 bg-white text-gray-900 font-extrabold focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                      placeholder="8762522390"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider mb-1 text-gray-500">
                    Optional Email (Dual SMS + Email ODP)
                  </label>
                  <div className="relative rounded-2xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="block w-full pl-9 pr-3 text-xs rounded-xl py-2 border border-gray-200 bg-gray-50/80 text-gray-800 font-medium focus:ring-emerald-500 outline-none"
                      placeholder="your.email@gmail.com (Optional)"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 text-slate-300">
                  Work Email Address
                </label>
                <div className="relative rounded-2xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-11 pr-4 sm:text-sm rounded-2xl py-3 border border-slate-700 bg-slate-800 text-white font-medium focus:border-purple-500 outline-none"
                    placeholder="manager@smartbag.com"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full flex items-center justify-center py-3.5 px-4 rounded-2xl font-extrabold text-sm text-white shadow-lg transition-all space-x-2 ${
                activeTab === 'customer'
                  ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                  : 'bg-purple-600 hover:bg-purple-500 shadow-purple-600/30'
              }`}
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <span>Send Login OTP</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {import.meta.env.DEV && activeTab === 'customer' && (
              <button
                type="button"
                onClick={handleDevLogin}
                disabled={isLoading}
                className="w-full py-2.5 rounded-xl border border-dashed border-amber-400 text-amber-600 text-xs font-bold hover:bg-amber-50 transition-colors"
              >
                Dev quick login (no OTP) - testing only
              </button>
            )}
          </form>
        ) : (
          /* STEP 2: Enter 6-Digit OTP */
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/90 to-slate-900 border border-emerald-500/50 text-center shadow-lg space-y-2">
              <div className="flex items-center justify-center space-x-1.5 text-emerald-400 font-extrabold text-xs">
                <CheckCircle2 className="w-4 h-4" />
                <span>ODP Sent to {activeTab === 'customer' ? `+91 ${phone}` : email}</span>
              </div>
              
              <div className="bg-slate-950/90 p-3.5 rounded-xl border border-emerald-500/40 text-center space-y-2">
                <p className="text-xs font-extrabold text-emerald-300">📲 Check Mobile SMS / WhatsApp / Email Inbox</p>
                <p className="text-[11px] text-slate-300">
                  A 6-digit security ODP has been sent directly to{' '}
                  <span className="font-extrabold text-white">
                    {activeTab === 'customer' ? `+91 ${phone}` : email}
                  </span>.
                </p>

                {activeTab === 'customer' && (
                  <div className="pt-1 flex flex-col items-center space-y-2">
                    {sentOtpCode && (
                      <a
                        href={`https://wa.me/91${phone}?text=My%20Smart%20E-Bag%20Security%20ODP%20Code%20is%20${sentOtpCode}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold rounded-xl transition-all flex items-center justify-center space-x-2 shadow-md"
                      >
                        <MessageSquare className="w-4 h-4 text-emerald-100" />
                        <span>💬 Receive ODP on WhatsApp (+91 {phone})</span>
                      </a>
                    )}
                  </div>
                )}

                {emailPreviewUrl && (
                  <div className="pt-1">
                    <a
                      href={emailPreviewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center space-x-1.5 text-xs font-bold text-indigo-300 hover:text-indigo-200 bg-indigo-950/90 px-3 py-1.5 rounded-lg border border-indigo-700/60 transition-all shadow-sm"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>📩 Open Live Email Inbox Link</span>
                    </a>
                  </div>
                )}
              </div>
            </div>






            <div>
              <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${activeTab === 'customer' ? 'text-gray-700' : 'text-slate-300'}`}>
                Enter 6-Digit Verification OTP
              </label>
              <div className="relative rounded-2xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <KeyRound className="h-5 w-5 text-emerald-500" />
                </div>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className={`block w-full pl-11 pr-4 text-center tracking-[0.4em] font-mono font-extrabold text-lg sm:text-xl rounded-2xl py-3 border outline-none ${
                    activeTab === 'customer'
                      ? 'bg-white border-emerald-400 text-gray-900 focus:ring-emerald-500'
                      : 'bg-slate-800 border-purple-500 text-white'
                  }`}
                  placeholder="123456"
                />
              </div>
            </div>

            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 py-3 px-3 rounded-2xl font-bold text-xs border border-gray-300 text-gray-500 hover:bg-gray-100 transition-colors"
              >
                Change {activeTab === 'customer' ? 'Phone' : 'Email'}
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className={`flex-2 w-full flex items-center justify-center py-3.5 px-4 rounded-2xl font-extrabold text-sm text-white shadow-lg transition-all space-x-2 ${
                  activeTab === 'customer'
                    ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                    : 'bg-purple-600 hover:bg-purple-500 shadow-purple-600/30'
                }`}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify OTP & Log In</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        <p className={`text-center text-xs font-medium ${activeTab === 'customer' ? 'text-gray-500' : 'text-slate-400'}`}>
          Need to create a new account?{' '}
          <Link
            to={`/register?role=${activeTab}`}
            className="font-bold text-brand-600 hover:text-brand-500 underline ml-1"
          >
            Register Here
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default LoginPage;

