import React from 'react';
import { Outlet } from 'react-router-dom';
import { Package } from 'lucide-react';

/**
 * Layout for authentication pages.
 * Features a centered card on a gradient background.
 */
const AuthLayout = () => {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-smartbag-pattern relative overflow-hidden py-12 px-4 sm:px-6 lg:px-8">
      {/* Floating Light Ambient Glows */}
      <div className="bg-ambient-glow">
        <div className="ambient-blob-1"></div>
        <div className="ambient-blob-2"></div>
        <div className="ambient-blob-3"></div>
        <div className="ambient-blob-4"></div>
      </div>

      {/* Brand Logo/Header */}
      <div className="mb-6 flex items-center justify-center space-x-3 z-10">
        <div className="bg-brand-600 p-2.5 rounded-2xl shadow-lg">
          <Package className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-none">
            SmartClip
          </h1>
          <p className="text-xs text-brand-600 font-extrabold uppercase tracking-wider mt-0.5">
            Autonomous Cashierless Retail
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-full max-w-md z-10">
        <Outlet />
      </div>
      
      {/* Footer text */}
      <div className="mt-8 text-center text-xs text-slate-400 font-medium z-10">
        &copy; {new Date().getFullYear()} SmartClip. Autonomous Shopping & IoT Retail Platform.
      </div>
    </div>
  );
};

export default AuthLayout;
