import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, Landmark, QrCode, CheckCircle2, ShieldCheck, Loader2, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * PaymentGatewayModal Component
 * Interactive Free Payment Gateway & Direct Bank Account Deduction Simulator.
 * Supports:
 * 1) Direct UPI / QR Code (Google Pay, PhonePe, Paytm, BHIM)
 * 2) Direct Bank Account NetBanking (HDFC, SBI, ICICI, Axis)
 * 3) Credit / Debit Card
 */
const PaymentGatewayModal = ({ isOpen, onClose, amount, onSuccess, title = "SmartClip Gateway" }) => {
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi', 'netbanking', 'card'
  const [upiId, setUpiId] = useState('shopper@upi');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [cardNumber, setCardNumber] = useState('4532 8912 3456 7890');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('321');

  // Step 1: Input details, Step 2: Bank 3D Secure OTP verification, Step 3: Payment Success
  const [step, setStep] = useState(1);
  const [bankOtp, setBankOtp] = useState('');
  const [generatedBankOtp, setGeneratedBankOtp] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleInitiatePayment = (e) => {
    e.preventDefault();
    setIsProcessing(true);
    const liveCode = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedBankOtp(liveCode);
    setBankOtp(''); // Require manual typing!
    
    setTimeout(() => {
      setIsProcessing(false);
      setStep(2); // Move to 3D Secure OTP Verification
      toast.success(`3D Secure Bank OTP generated! (Code: ${liveCode})`, { duration: 6000 });
    }, 1000);
  };

  const handleConfirmOtp = (e) => {
    e.preventDefault();
    if (bankOtp !== generatedBankOtp) {
      toast.error('Invalid 3D Secure Bank OTP. Please enter the live code shown above.');
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setStep(3); // Success!
      toast.success(`₹${amount?.toFixed(2)} deducted directly from your bank account!`);
      setTimeout(() => {
        if (onSuccess) onSuccess({ method: paymentMethod, amount });
        onClose();
        setStep(1);
      }, 1500);
    }, 1200);
  };


  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-100"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-5 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              <div>
                <h3 className="font-extrabold text-base tracking-tight">{title}</h3>
                <p className="text-[11px] text-slate-300">Free Direct Bank Account Sandbox</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-full hover:bg-slate-800">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Amount Pill Banner */}
          <div className="bg-emerald-50 px-6 py-3 border-b border-emerald-100 flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Total Payable Amount</span>
            <span className="text-2xl font-black text-emerald-700">₹{amount?.toFixed(2)}</span>
          </div>

          <div className="p-6">
            {step === 1 ? (
              <form onSubmit={handleInitiatePayment} className="space-y-5">
                
                {/* Method Tabs */}
                <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1.5 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`py-2 px-1 rounded-xl text-xs font-extrabold flex flex-col items-center justify-center transition-all ${
                      paymentMethod === 'upi' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <QrCode className="w-4 h-4 mb-1" />
                    <span>UPI / QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('netbanking')}
                    className={`py-2 px-1 rounded-xl text-xs font-extrabold flex flex-col items-center justify-center transition-all ${
                      paymentMethod === 'netbanking' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Landmark className="w-4 h-4 mb-1" />
                    <span>NetBanking</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`py-2 px-1 rounded-xl text-xs font-extrabold flex flex-col items-center justify-center transition-all ${
                      paymentMethod === 'card' ? 'bg-white text-purple-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 mb-1" />
                    <span>Card</span>
                  </button>
                </div>

                {/* Form Fields based on method */}
                {paymentMethod === 'upi' && (
                  <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-700 uppercase">Enter Virtual Payment Address (VPA / UPI)</label>
                    <input
                      type="text"
                      required
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl border border-slate-300 font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                      placeholder="username@okaxis"
                    />
                    <div className="flex justify-around pt-2">
                      <span className="text-[10px] bg-slate-100 font-bold px-2 py-1 rounded-lg text-slate-600">GPay</span>
                      <span className="text-[10px] bg-slate-100 font-bold px-2 py-1 rounded-lg text-slate-600">PhonePe</span>
                      <span className="text-[10px] bg-slate-100 font-bold px-2 py-1 rounded-lg text-slate-600">Paytm</span>
                      <span className="text-[10px] bg-slate-100 font-bold px-2 py-1 rounded-lg text-slate-600">BHIM UPI</span>
                    </div>
                  </div>
                )}

                {paymentMethod === 'netbanking' && (
                  <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-700 uppercase">Select Bank</label>
                    <select
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl border border-slate-300 font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white"
                    >
                      <option value="HDFC Bank">HDFC Bank Direct</option>
                      <option value="State Bank of India">State Bank of India (SBI)</option>
                      <option value="ICICI Bank">ICICI Bank Direct</option>
                      <option value="Axis Bank">Axis Bank NetBanking</option>
                    </select>
                  </div>
                )}

                {paymentMethod === 'card' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Card Number</label>
                      <input
                        type="text"
                        required
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 font-mono font-bold text-slate-800 text-sm outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Expiry</label>
                        <input
                          type="text"
                          required
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold text-slate-800 text-sm text-center outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">CVV</label>
                        <input
                          type="password"
                          maxLength={3}
                          required
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold text-slate-800 text-sm text-center outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm rounded-2xl shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center space-x-2"
                >
                  {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Proceed to Pay ₹{amount?.toFixed(2)}</span>}
                </button>
              </form>
            ) : step === 2 ? (
              /* STEP 2: Bank 3D Secure OTP */
              <form onSubmit={handleConfirmOtp} className="space-y-5">
                <div className="p-4 bg-slate-900 text-white rounded-2xl text-center space-y-1.5 border border-emerald-500/40">
                  <div className="inline-flex p-2 bg-emerald-500/20 text-emerald-400 rounded-full mb-0.5">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <h4 className="font-extrabold text-sm">3D Secure Bank Gateway Authorization</h4>
                  <p className="text-[11px] text-slate-300">
                    Live OTP sent by {selectedBank} for ₹{amount?.toFixed(2)} direct account deduction.
                  </p>
                  {generatedBankOtp && (
                    <div className="bg-slate-950 p-2.5 rounded-xl border border-emerald-500/50 mt-2">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Live Bank 3D Secure Auth Code</p>
                      <p className="text-2xl font-mono font-black text-emerald-400 tracking-[0.3em] mt-0.5">{generatedBankOtp}</p>
                      <p className="text-[10px] text-slate-400 mt-1 italic">Type this live code into the box below to authorize payment</p>
                    </div>
                  )}
                </div>


                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5 text-center">Bank OTP Code</label>
                  <div className="relative">
                    <KeyRound className="w-5 h-5 text-emerald-600 absolute left-4 top-3.5" />
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={bankOtp}
                      onChange={(e) => setBankOtp(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-emerald-400 rounded-2xl text-center font-mono font-black text-xl text-slate-900 tracking-[0.4em] outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm rounded-2xl shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center space-x-2"
                >
                  {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Authorize Direct Account Deduction</span>}
                </button>
              </form>
            ) : (
              /* STEP 3: Success */
              <div className="py-8 text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900">Payment Successful!</h3>
                  <p className="text-xs text-slate-500 mt-1">₹{amount?.toFixed(2)} directly deducted from account.</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default PaymentGatewayModal;
