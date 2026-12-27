import React, { useState, useEffect } from 'react';
import { walletService } from '../services/walletService';
import { Wallet, PlusCircle, ArrowUpRight, ArrowDownLeft, RefreshCw, Loader2, CreditCard, ShieldCheck } from 'lucide-react';
import PaymentGatewayModal from '../components/common/PaymentGatewayModal';
import toast from 'react-hot-toast';

const WalletPage = () => {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [isGatewayOpen, setIsGatewayOpen] = useState(false);
  const [activeTopUpVal, setActiveTopUpVal] = useState(500);

  const fetchWalletData = async () => {
    try {
      setLoading(true);
      const [walletData, txData] = await Promise.all([
        walletService.getWallet(),
        walletService.getTransactions()
      ]);
      setWallet(walletData);
      setTransactions(txData || []);
    } catch (err) {
      toast.error('Failed to load wallet information');
    } finally {
      setLoading(false);
    }

  };

  useEffect(() => {
    fetchWalletData();
  }, []);

  const openGateway = (val) => {
    const amount = Number(val || topUpAmount);
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    setActiveTopUpVal(amount);
    setIsGatewayOpen(true);
  };

  const handleGatewaySuccess = async ({ amount }) => {
    try {
      await walletService.topUp(amount);
      toast.success(`Successfully added ₹${amount.toFixed(2)} to your Smart Wallet!`);
      setTopUpAmount('');
      fetchWalletData();
    } catch (err) {
      toast.error(err.message || 'Top-up failed');
    }
  };

  if (loading && !wallet) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-10 h-10 text-brand-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-3xl font-extrabold text-gray-900">Digital Smart Wallet</h1>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Direct Bank Gateway</span>
            </span>
          </div>
          <p className="text-gray-500 mt-1 text-sm">Manage balance for real-time autonomous exit gate checkouts</p>
        </div>
        <button
          onClick={fetchWalletData}
          className="p-2.5 text-gray-500 hover:text-brand-600 hover:bg-gray-100 rounded-xl transition-colors"
          title="Refresh Balance"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {/* Balance & Top Up Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Balance Card */}
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-emerald-900 text-white p-6 rounded-3xl shadow-xl relative overflow-hidden flex flex-col justify-between h-56 border border-indigo-800/40">
          <div className="flex justify-between items-start z-10">
            <div>
              <p className="text-emerald-300 text-xs font-bold uppercase tracking-wider">Available Wallet Balance</p>
              <h2 className="text-4xl font-black mt-2 tracking-tight">₹{wallet?.balance?.toFixed(2) || '10,000.00'}</h2>
            </div>
            <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-md border border-white/20">
              <Wallet className="w-7 h-7 text-emerald-400" />
            </div>
          </div>
          
          <div className="z-10 flex justify-between items-end border-t border-white/10 pt-4">
            <div>
              <p className="text-[11px] text-slate-300">Account Currency</p>
              <p className="text-sm font-bold text-white">INR (₹)</p>
            </div>
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs px-3 py-1 rounded-full font-bold">
              Instant Geofence Billing
            </span>
          </div>

          <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
        </div>

        {/* Direct Bank Account / Gateway Top Up Card */}
        <div className="md:col-span-2 glass-card p-6 rounded-3xl shadow-sm border border-gray-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-gray-900 flex items-center space-x-2">
                <PlusCircle className="w-5 h-5 text-emerald-600" />
                <span>Add Funds via Free Bank Payment Gateway</span>
              </h3>
              <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">UPI / NetBanking / Cards</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Directly deduct money from your bank account to top up your Smart Bag wallet</p>
          </div>

          {/* Quick preset buttons */}
          <div className="grid grid-cols-4 gap-3 my-4">
            {[500, 1000, 2000, 5000].map((preset) => (
              <button
                key={preset}
                onClick={() => openGateway(preset)}
                className="py-3 px-3 bg-white hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 border border-gray-200 rounded-2xl text-xs font-black text-gray-800 transition-all text-center shadow-xs"
              >
                +₹{preset}
              </button>
            ))}
          </div>

          {/* Custom amount form */}
          <div className="flex space-x-3">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 font-bold text-sm">
                ₹
              </div>
              <input
                type="number"
                min="1"
                placeholder="Enter custom amount..."
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(e.target.value)}
                className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-bold bg-white"
              />
            </div>
            <button
              onClick={() => openGateway()}
              disabled={!topUpAmount}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-2xl font-extrabold text-sm transition-all disabled:opacity-50 flex items-center space-x-2 shadow-md shadow-emerald-600/20"
            >
              <CreditCard className="w-4 h-4" />
              <span>Pay via Gateway</span>
            </button>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="glass-card rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-extrabold text-gray-900">Wallet Statement & Transaction History</h3>
          <span className="text-xs font-bold text-slate-500">{transactions.length} total entries</span>
        </div>

        {transactions.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <CreditCard className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p className="text-base font-bold text-slate-800">No transaction records found</p>
            <p className="text-xs text-slate-400 mt-1">Top up your wallet via Bank Gateway or perform autonomous RFID checkouts.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {transactions.map((tx) => {
              const isTopUp = tx.type === 'topup';
              return (
                <li key={tx._id} className="p-4 sm:p-5 flex items-center justify-between hover:bg-slate-50/80 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-2xl ${isTopUp ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                      {isTopUp ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">{tx.description || (isTopUp ? 'Direct Bank Gateway Deposit' : 'Smart Bag Exit Gate Purchase')}</h4>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">{tx.referenceId} • {new Date(tx.createdAt).toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className={`font-black text-sm ${isTopUp ? 'text-emerald-600' : 'text-gray-900'}`}>
                      {isTopUp ? '+' : '-'}₹{tx.amount?.toFixed(2)}
                    </p>
                    <span className="inline-block text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 mt-1 border border-slate-200">
                      {tx.status}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Free Direct Payment Gateway Simulation Modal */}
      <PaymentGatewayModal
        isOpen={isGatewayOpen}
        onClose={() => setIsGatewayOpen(false)}
        amount={activeTopUpVal}
        onSuccess={handleGatewaySuccess}
        title="Smart Wallet Direct Bank Gateway"
      />
    </div>
  );
};

export default WalletPage;

