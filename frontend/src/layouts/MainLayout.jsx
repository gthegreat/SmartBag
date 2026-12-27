import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Package, LogOut, User, Home, ShoppingBag, ScanLine, Wallet, Receipt } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * Layout for authenticated pages.
 * Includes a top navigation bar and a main content area.
 */
const MainLayout = () => {
  // Graceful fallback for useAuth if Context isn't fully ready yet
  const authContext = useAuth() || {};
  const { user = null, logout = () => {}, isAuthenticated = false } = authContext;
  
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-smartbag-pattern flex flex-col relative overflow-x-hidden">
      {/* Subtle Floating Light Ambient Glows */}
      <div className="bg-ambient-glow">
        <div className="ambient-blob-1"></div>
        <div className="ambient-blob-2"></div>
        <div className="ambient-blob-3"></div>
      </div>

      {/* Glassmorphism Top Navigation Bar */}
      <nav className="glass-nav sticky top-0 z-40 border-b border-slate-200/80 shadow-xs transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            
            {/* Left side: Brand & Navigation */}
            <div className="flex items-center space-x-8">
              <Link to="/" className="flex items-center space-x-2.5 group">
                <div className="bg-brand-600 text-white p-2 rounded-xl shadow-md group-hover:scale-105 transition-transform">
                  <Package className="h-5 w-5" />
                </div>
                <div className="flex flex-col">
                  <span className="font-extrabold text-lg text-slate-900 tracking-tight leading-none">SmartClip</span>
                  <span className="text-[10px] text-brand-600 font-bold uppercase tracking-wider">Autonomous Store</span>
                </div>
              </Link>

              {/* Nav Links */}
              {isAuthenticated && (user?.role === 'admin' || user?.role === 'employee') && (
                <Link
                  to="/inventory"
                  className="text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3.5 py-2 rounded-xl transition-colors border border-indigo-200"
                >
                  <span>🏪 Shop Dashboard (Stock, Sales, Profit)</span>
                </Link>
              )}
              {isAuthenticated && user?.role === 'customer' && (
                <div className="hidden md:flex items-center space-x-1">
                  {import.meta.env.DEV && (
                    <a
                      href="/device-sim"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 rounded-xl border border-emerald-200"
                    >
                      Show Bag QR (demo screen)
                    </a>
                  )}
                  <Link
                    to="/"
                    className="text-xs font-bold text-slate-700 hover:text-brand-600 px-3.5 py-2 rounded-xl hover:bg-slate-100/70 transition-colors"
                  >
                    Home
                  </Link>
                  <Link
                    to="/products"
                    className="text-xs font-bold text-slate-700 hover:text-brand-600 px-3.5 py-2 rounded-xl hover:bg-slate-100/70 transition-colors"
                  >
                    Products Catalog
                  </Link>
                  <Link
                    to="/scan"
                    className="text-xs font-bold text-slate-700 hover:text-brand-600 px-3.5 py-2 rounded-xl hover:bg-slate-100/70 transition-colors"
                  >
                    Scan Bag
                  </Link>
                  <Link
                    to="/bag"
                    className="text-xs font-bold text-slate-700 hover:text-brand-600 px-3.5 py-2 rounded-xl hover:bg-slate-100/70 transition-colors"
                  >
                    Smart Bag
                  </Link>
                  <Link
                    to="/wallet"
                    className="text-xs font-bold text-slate-700 hover:text-brand-600 px-3.5 py-2 rounded-xl hover:bg-slate-100/70 transition-colors"
                  >
                    Digital Wallet
                  </Link>
                  <Link
                    to="/orders"
                    className="text-xs font-bold text-slate-700 hover:text-brand-600 px-3.5 py-2 rounded-xl hover:bg-slate-100/70 transition-colors"
                  >
                    Orders & Receipts
                  </Link>
                </div>
              )}
            </div>

            {/* Right side: User Info / Auth Actions */}
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center space-x-2 text-sm text-slate-700 bg-white/70 px-3 py-1.5 rounded-xl border border-slate-200/60 shadow-2xs">
                    <div className="bg-brand-600 p-1.5 rounded-lg text-white">
                      <User className="h-4 w-4" />
                    </div>
                    <div className="hidden sm:flex flex-col text-left">
                      <span className="font-bold text-xs text-slate-900">{user?.name || 'User'}</span>
                      <span className={`text-[9px] font-extrabold uppercase tracking-wider ${
                        user?.role === 'admin' ? 'text-purple-600' : 'text-slate-400'
                      }`}>
                        {user?.role || 'Customer'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    title="Logout"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-xl shadow-xs transition-colors"
                >
                  Log in
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8 z-10">
        <Outlet />
      </main>

      {/* Phone bottom tab bar - the desktop nav links above are hidden below md */}
      {isAuthenticated && user?.role === 'customer' && (
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 flex items-end justify-around px-2 pb-1">
          {[
            { to: '/', label: 'Home', Icon: Home },
            { to: '/bag', label: 'My Bag', Icon: ShoppingBag },
          ].map(({ to, label, Icon }) => (
            <Link key={to} to={to} className="flex flex-col items-center py-2 px-3 text-[10px] font-bold text-slate-600">
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          ))}
          <Link to="/scan" className="flex flex-col items-center -mt-5 px-3 text-[10px] font-bold text-brand-600">
            <span className="bg-brand-600 text-white p-3.5 rounded-full shadow-lg mb-0.5">
              <ScanLine className="h-6 w-6" />
            </span>
            Scan
          </Link>
          {[
            { to: '/wallet', label: 'Wallet', Icon: Wallet },
            { to: '/orders', label: 'Orders', Icon: Receipt },
          ].map(({ to, label, Icon }) => (
            <Link key={to} to={to} className="flex flex-col items-center py-2 px-3 text-[10px] font-bold text-slate-600">
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
};

export default MainLayout;
