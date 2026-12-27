import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { connectSocket, getSocket } from '../services/socketClient';
import { ShoppingBag, Loader2, Info, CheckCircle2, FileText, ArrowRight } from 'lucide-react';
import apiClient from '../services/apiClient';
import { checkoutService } from '../services/checkoutService';
import toast from 'react-hot-toast';

const SmartBagPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(false);
  const [bagIdToLink, setBagIdToLink] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [budgetLimit, setBudgetLimit] = useState(5000);
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [balance, setBalance] = useState(null);

  // Restore the live session (e.g. right after scanning the bag's QR).
  useEffect(() => {
    let cancelled = false;
    apiClient
      .get('/rfid/active-session')
      .then((res) => {
        const data = res?.data;
        if (!cancelled && data?.session) {
          setSession(data.session);
          setBalance(data.totals?.balance ?? null);
        }
      })
      .catch(() => {})
      .finally(() => !cancelled && setInitialLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  // Setup Socket listener
  useEffect(() => {
    const socket = connectSocket();

    if (session && session._id) {
      socket.emit('session:join', session._id);

      const handleCartUpdate = (data) => {
        console.log('Live cart update:', data);
        toast.success(`Item ${data.action}: ${data.product.name}`);
        if (data.totals?.balance !== undefined) setBalance(data.totals.balance);
        setSession((prev) => ({
          ...prev,
          items: data.session.items,
          totalAmount: data.session.totalAmount
        }));
      };

      const handleCheckoutSuccess = (data) => {
        toast.success('Autonomous checkout successful!');
        setCompletedOrder(data);
      };

      // Session finished elsewhere (idle timeout, bag reset, log off): leave this bag.
      // After a checkout the receipt stays up until the shopper dismisses it.
      const handleSessionEnded = (data) => {
        if (data.reason === 'checkout_complete') return;
        toast('Your session on this bag has ended');
        setSession(null);
      };

      socket.on('cart_update', handleCartUpdate);
      socket.on('checkout_success', handleCheckoutSuccess);
      socket.on('session_ended', handleSessionEnded);

      return () => {
        socket.off('cart_update', handleCartUpdate);
        socket.off('checkout_success', handleCheckoutSuccess);
        socket.off('session_ended', handleSessionEnded);
      };
    }
  }, [session?._id]);

  const startSession = async (e) => {
    e.preventDefault();
    if (!bagIdToLink) return;

    try {
      setLoading(true);
      const res = await apiClient.post('/rfid/start-session', { bagId: bagIdToLink });
      setSession(res?.data || res);
      toast.success('Successfully linked to bag!');
    } catch (err) {
      toast.error('Failed to link bag');
    } finally {
      setLoading(false);
    }
  };

  // Leave the bag without buying (only allowed while it is empty)
  const logoff = async () => {
    try {
      await apiClient.post('/devices/logoff');
      toast.success('Logged off. The bag is free for the next shopper.');
      setSession(null);
    } catch (err) {
      toast.error(err.message || 'Could not log off');
    }
  };

  // Receipt dismissed: this shopper is done with the bag
  const finishAndLeave = (path) => {
    setCompletedOrder(null);
    setSession(null);
    navigate(path);
  };

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleCheckout = async () => {
    if (!session || !session.items || session.items.length === 0) {
      toast.error('Your bag is empty!');
      return;
    }

    try {
      setCheckoutLoading(true);
      const result = await checkoutService.processCheckout(session.bagId);
      toast.success('Autonomous Checkout Completed!');
      speakText('Autonomous payment completed. Thank you for shopping with SmartClip!');
      setCompletedOrder(result);
    } catch (err) {
      toast.error(err.message || 'Checkout failed. Please check your wallet balance.');
      speakText('Checkout failed. Please check your wallet balance.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleGeofenceExit = async () => {
    if (!session || !session.items || session.items.length === 0) {
      toast.error('Your bag is empty!');
      return;
    }

    try {
      setCheckoutLoading(true);
      const res = await apiClient.post('/geofence/exit-gate', { bagId: session.bagId });
      const result = res?.data || res;
      toast.success('Store Exit Geofence Auto-Checkout Complete!');
      speakText('Store exit detected. Autonomous payment completed from your digital wallet!');
      setCompletedOrder(result);
    } catch (err) {
      toast.error(err.message || 'Geofence Security Alert!');
      speakText('Security Alert! Insufficient wallet balance for store exit.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 text-center">
          <ShoppingBag className="w-16 h-16 text-brand-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Connect Your Smart Bag</h2>
          <p className="text-gray-600 mb-8">
            Scan the QR code on your SmartClip or enter the Bag ID manually to start your shopping session.
          </p>
          
          <Link
            to="/scan"
            className="inline-flex items-center justify-center bg-brand-600 text-white px-6 py-3 rounded-xl hover:bg-brand-700 font-bold transition-colors mb-6"
          >
            Scan Bag QR with Camera
          </Link>
          <p className="text-xs text-gray-400 mb-3">or enter the Bag ID manually</p>

          <form onSubmit={startSession} className="flex max-w-md mx-auto space-x-3">
            <input
              type="text"
              placeholder="e.g. BAG-1234"
              required
              value={bagIdToLink}
              onChange={(e) => setBagIdToLink(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500 outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-brand-600 text-white px-6 py-2 rounded-lg hover:bg-brand-700 font-medium transition-colors disabled:opacity-70 flex items-center"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Connect'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const currentTotal = session?.totalAmount || 0;
  const budgetPercentage = Math.min(100, Math.round((currentTotal / (budgetLimit || 1)) * 100));
  const isOverBudget = currentTotal > budgetLimit;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Your Smart Bag</h1>
          <p className="text-slate-500 mt-1 text-sm">Bag ID: <span className="font-mono font-bold text-slate-800 bg-slate-200/70 px-2 py-0.5 rounded">{session.bagId}</span></p>
        </div>
        <div className="text-right">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Cart Amount</p>
          <p className="text-3xl font-extrabold text-brand-600">₹{session.totalAmount?.toFixed(2) || '0.00'}</p>
          {balance !== null && (
            <p className="text-xs font-bold text-sky-600 mt-1">Wallet: ₹{Number(balance).toFixed(2)}</p>
          )}
        </div>
      </div>

      {/* 🎯 Shopper Budget Goal Tracker (Customer Value-Add Feature) */}
      <div className="glass-card p-5 rounded-2xl mb-6 shadow-sm border border-slate-200/80">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <span className="text-lg">🎯</span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Smart Shopping Budget Target</h3>
              <p className="text-xs text-slate-400">Set a spending target to prevent overspending</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {isEditingBudget ? (
              <div className="flex items-center space-x-1">
                <span className="text-xs font-bold text-slate-500">₹</span>
                <input
                  type="number"
                  value={budgetLimit}
                  onChange={(e) => setBudgetLimit(Number(e.target.value))}
                  onBlur={() => setIsEditingBudget(false)}
                  onKeyDown={(e) => e.key === 'Enter' && setIsEditingBudget(false)}
                  className="w-24 px-2 py-1 text-xs border border-brand-500 rounded-lg outline-none font-bold text-slate-800"
                  autoFocus
                />
              </div>
            ) : (
              <button
                onClick={() => setIsEditingBudget(true)}
                className="text-xs font-bold text-brand-600 hover:bg-brand-50 px-2.5 py-1 rounded-lg border border-brand-200 transition-colors"
              >
                Target: ₹{budgetLimit.toLocaleString()} (Edit)
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="w-full bg-slate-200/80 rounded-full h-3 overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isOverBudget
                  ? 'bg-gradient-to-r from-rose-500 to-red-600'
                  : budgetPercentage > 80
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-500'
              }`}
              style={{ width: `${budgetPercentage}%` }}
            ></div>
          </div>

          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 font-medium">Spent: ₹{currentTotal.toFixed(2)} ({budgetPercentage}%)</span>
            {isOverBudget ? (
              <span className="font-extrabold text-rose-600 flex items-center space-x-1">
                <span>⚠️ Over Budget by ₹{(currentTotal - budgetLimit).toFixed(2)}!</span>
              </span>
            ) : (
              <span className="text-emerald-600 font-bold">₹{(budgetLimit - currentTotal).toFixed(2)} remaining</span>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {(!session.items || session.items.length === 0) ? (
          <div className="p-12 text-center text-gray-500">
            <ShoppingBag className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p className="text-lg font-medium">Your bag is empty</p>
            <p className="mt-1">Drop items into the bag to see them appear here automatically.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {session.items.map((item, idx) => {
              const imgUrl = item.product?.images?.[0]?.url;
              return (
                <li key={idx} className="p-4 sm:p-6 flex items-center hover:bg-gray-50 transition-colors">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden border border-gray-200">
                    {imgUrl ? (
                      <img src={imgUrl} alt={item.product?.name} className="w-full h-full object-cover" />
                    ) : (
                      <ShoppingBag className="w-6 h-6 text-gray-400" />
                    )}
                  </div>
                  <div className="ml-4 flex-1">
                    <h4 className="text-lg font-bold text-gray-900">{item.product?.name || 'Unknown Item'}</h4>
                    <p className="text-sm text-gray-500 font-mono mt-1">RFID Tag: <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-700">{item.rfidTag}</span></p>
                  </div>
                  <div className="text-right font-extrabold text-gray-900 text-lg">
                    ₹{item.product?.price?.toFixed(2) || '0.00'}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {(!session.items || session.items.length === 0) && (
        <div className="mt-6 text-right">
          <button onClick={logoff} className="text-sm font-bold text-slate-500 hover:text-rose-600 underline">
            Log off from this bag
          </button>
        </div>
      )}

      <div className="mt-6 flex flex-col sm:flex-row justify-end items-center space-y-3 sm:space-y-0 sm:space-x-4">
        <button
          onClick={handleGeofenceExit}
          disabled={checkoutLoading || !session.items || session.items.length === 0}
          className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-bold text-base shadow-sm transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
          title="Simulates customer walking past the store exit gates"
        >
          {checkoutLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>🚶 Walk Out of Store (Geofence Exit Auto-Payment)</span>}
        </button>

        <button
          onClick={handleCheckout}
          disabled={checkoutLoading || !session.items || session.items.length === 0}
          className="w-full sm:w-auto bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold text-base shadow-sm hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
        >
          {checkoutLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Proceed to Autonomous Checkout</span>}
        </button>
      </div>

      {/* Interactive RFID Hardware Scanner Simulator (No Terminal Required!) */}
      <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 p-6 rounded-2xl shadow-sm">
        <div className="flex items-center space-x-2 text-blue-900 mb-2">
          <Info className="w-5 h-5 text-blue-600" />
          <h3 className="font-bold text-base">Simulate Physical RFID Item Scan</h3>
        </div>
        <p className="text-sm text-blue-700 mb-4">
          Click any product below to simulate dropping (or removing) an item in your physical <strong>{session.bagId}</strong>:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={async () => {
              try {
                const res = await apiClient.post('/rfid/simulate-scan', { rfidTag: 'TAG-HEADPHONES-001' });
                const result = res?.data || res;
                if (result?.session) {
                  setSession(result.session);
                  toast.success(`Item ${result.action}: ${result.product?.name || 'Headphones'}`);
                  speakText(`${result.product?.name || 'Headphones'} ${result.action}`);
                }
              } catch (err) {
                toast.error(err.message || 'Scan failed');
              }
            }}
            className="bg-white hover:bg-blue-600 hover:text-white text-gray-800 border border-blue-200 p-3 rounded-xl font-medium text-sm transition-all text-left shadow-xs flex items-center justify-between group"
          >
            <div>
              <p className="font-bold">Headphones</p>
              <p className="text-xs text-gray-400 group-hover:text-blue-100">₹4,999.00 • TAG-HEADPHONES-001</p>
            </div>
            <span className="text-lg font-bold text-blue-600 group-hover:text-white">+</span>
          </button>

          <button
            onClick={async () => {
              try {
                const res = await apiClient.post('/rfid/simulate-scan', { rfidTag: 'TAG-BOTTLE-002' });
                const result = res?.data || res;
                if (result?.session) {
                  setSession(result.session);
                  toast.success(`Item ${result.action}: ${result.product?.name || 'Water Bottle'}`);
                  speakText(`${result.product?.name || 'Water Bottle'} ${result.action}`);
                }
              } catch (err) {
                toast.error(err.message || 'Scan failed');
              }
            }}
            className="bg-white hover:bg-blue-600 hover:text-white text-gray-800 border border-blue-200 p-3 rounded-xl font-medium text-sm transition-all text-left shadow-xs flex items-center justify-between group"
          >
            <div>
              <p className="font-bold">Water Bottle</p>
              <p className="text-xs text-gray-400 group-hover:text-blue-100">₹799.00 • TAG-BOTTLE-002</p>
            </div>
            <span className="text-lg font-bold text-blue-600 group-hover:text-white">+</span>
          </button>

          <button
            onClick={async () => {
              try {
                const res = await apiClient.post('/rfid/simulate-scan', { rfidTag: 'TAG-WATCH-003' });
                const result = res?.data || res;
                if (result?.session) {
                  setSession(result.session);
                  toast.success(`Item ${result.action}: ${result.product?.name || 'Smart Watch'}`);
                  speakText(`${result.product?.name || 'Smart Watch'} ${result.action}`);
                }
              } catch (err) {
                toast.error(err.message || 'Scan failed');
              }
            }}
            className="bg-white hover:bg-blue-600 hover:text-white text-gray-800 border border-blue-200 p-3 rounded-xl font-medium text-sm transition-all text-left shadow-xs flex items-center justify-between group"
          >
            <div>
              <p className="font-bold">Smart Watch</p>
              <p className="text-xs text-gray-400 group-hover:text-blue-100">₹2,499.00 • TAG-WATCH-003</p>
            </div>
            <span className="text-lg font-bold text-blue-600 group-hover:text-white">+</span>
          </button>
        </div>
      </div>

      {/* Checkout Success Receipt Modal */}
      {completedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-center space-y-5">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <h3 className="text-2xl font-extrabold text-gray-900">Payment Successful!</h3>
              <p className="text-sm text-gray-500 mt-1">Autonomous Wallet Checkout Complete</p>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl text-left text-xs space-y-1.5 font-mono">
              <p><span className="text-gray-400">Order ID:</span> {completedOrder.order?.orderNumber || completedOrder.orderNumber}</p>
              <p><span className="text-gray-400">Invoice:</span> {completedOrder.invoice?.invoiceNumber || completedOrder.invoiceNumber}</p>
              <p><span className="text-gray-400">Payment:</span> Digital Wallet (Auto-Deducted)</p>
              <p className="text-sm font-bold text-emerald-600 pt-1 border-t border-gray-200">
                Total Paid: ₹{completedOrder.order?.totalAmount?.toFixed(2) || completedOrder.totalAmount?.toFixed(2)}
              </p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => finishAndLeave('/orders')}
                className="flex-1 bg-brand-600 hover:bg-brand-700 text-white py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-center space-x-2"
              >
                <span>View Orders & Receipts</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => finishAndLeave('/scan')}
                className="px-4 py-3 rounded-xl font-bold text-sm border border-gray-300 text-gray-600 hover:bg-gray-100"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SmartBagPage;
