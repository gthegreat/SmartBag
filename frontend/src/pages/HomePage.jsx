import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, CheckCircle, AlertCircle, Store, ShoppingBag, Wallet, ScanLine } from 'lucide-react';

/**
 * Placeholder home/dashboard page.
 * Displays user information and basic status.
 */
const HomePage = () => {
  // Graceful fallback for useAuth
  const authContext = useAuth() || {};
  const { user = { name: 'User', role: 'student', isVerified: false } } = authContext;

  // Shop owners have a single dashboard instead of the customer home
  if (user?.role === 'admin' || user?.role === 'employee') return <Navigate to="/inventory" replace />;

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name}!
        </h1>
        <p className="mt-2 text-gray-600">
          We're glad to see you again. Here's a summary of your account.
        </p>
      </div>

      {/* Primary action: scan the QR on the bag's display */}
      {user?.role === 'customer' && (
        <Link
          to="/scan"
          className="flex items-center justify-between bg-brand-600 hover:bg-brand-700 text-white rounded-2xl p-6 shadow-md transition-colors"
        >
          <div>
            <h2 className="text-xl font-extrabold">Scan your SmartClip</h2>
            <p className="text-sm text-brand-100 mt-1">
              Point your camera at the QR on the bag. No OTP, no typing - your wallet connects instantly.
            </p>
          </div>
          <ScanLine className="w-10 h-10 shrink-0 ml-4" />
        </Link>
      )}

      {/* User Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Role Card */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-start space-x-4">
          <div className="bg-blue-100 p-3 rounded-full text-blue-600">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Account Role</h3>
            <div className="mt-1">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                {user?.role || 'User'}
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              This role determines your permissions across the platform.
            </p>
          </div>
        </div>

        {/* Verification Status Card */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-start space-x-4">
          <div className={`p-3 rounded-full ${user?.isEmailVerified ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
            {user?.isEmailVerified ? <CheckCircle className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Email Verification</h3>
            <div className="mt-1">
              {user?.isEmailVerified ? (
                <span className="text-sm font-medium text-green-600">Verified</span>
              ) : (
                <span className="text-sm font-medium text-yellow-600">Pending Verification</span>
              )}
            </div>
            <p className="mt-2 text-sm text-gray-500">
              {user?.isEmailVerified 
                ? 'Your email address has been verified successfully.' 
                : 'Please verify your email address to unlock full features.'}
            </p>
            {!user?.isEmailVerified && (
              <div className="mt-3">
                <Link
                  to="/verify-email"
                  className="inline-block bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg transition-colors"
                >
                  Verify Email Now
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Access Modules */}
      <div className="mt-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Access</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Link
            to="/products"
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow group flex items-center justify-between"
          >
            <div>
              <div className="bg-brand-50 w-12 h-12 rounded-lg flex items-center justify-center text-brand-600 mb-3 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                <Store className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 group-hover:text-brand-600 transition-colors">
                Browse Products
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Explore the smart store inventory catalog.
              </p>
            </div>
          </Link>

          <Link
            to="/bag"
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow group flex items-center justify-between"
          >
            <div>
              <div className="bg-emerald-50 w-12 h-12 rounded-lg flex items-center justify-center text-emerald-600 mb-3 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 group-hover:text-emerald-600 transition-colors">
                My Smart Bag
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Connect your physical Smart Bag & see real-time RFID cart updates.
              </p>
            </div>
          </Link>

          <Link
            to="/wallet"
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow group flex items-center justify-between"
          >
            <div>
              <div className="bg-purple-50 w-12 h-12 rounded-lg flex items-center justify-center text-purple-600 mb-3 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <Wallet className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 group-hover:text-purple-600 transition-colors">
                Digital Wallet
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Top up funds & view automated payment ledger.
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
