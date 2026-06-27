/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CreditCard, Send, History, ArrowUpRight, ArrowDownLeft, ShieldCheck, 
  HelpCircle, AlertCircle, RefreshCw, Smartphone, DollarSign, Wallet
} from 'lucide-react';
import { UserProfile, Transaction } from '../types';

interface WalletProps {
  user: UserProfile;
  transactions: Transaction[];
  onWithdrawalRequested: (amountCoins: number, paymentMethod: 'UPI' | 'GPay' | 'Paytm', upiId: string) => { success: boolean; message: string };
}

export const WalletView: React.FC<WalletProps> = ({ user, transactions, onWithdrawalRequested }) => {
  const [payMethod, setPayMethod] = useState<'UPI' | 'GPay' | 'Paytm'>('UPI');
  const [upiId, setUpiId] = useState('');
  const [coinsToWithdraw, setCoinsToWithdraw] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'rewards' | 'withdrawals'>('all');

  // Math config
  const INR_CONVERSION = 50; // 50 coins = ₹1
  const MIN_WITHDRAWAL_INR = 200; // Minimum withdrawal is ₹200
  const MIN_WITHDRAWAL_COINS = MIN_WITHDRAWAL_INR * INR_CONVERSION; // 10,000 coins

  const estimatedINR = user.coins / INR_CONVERSION;
  const progressToWithdraw = Math.min((user.coins / MIN_WITHDRAWAL_COINS) * 100, 100);

  const filteredTransactions = transactions
    .filter((tx) => {
      if (activeTab === 'all') return true;
      if (activeTab === 'rewards') return tx.type !== 'withdrawal';
      if (activeTab === 'withdrawals') return tx.type === 'withdrawal';
      return true;
    })
    .sort((a, b) => b.timestamp - a.timestamp);

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const coinCount = parseInt(coinsToWithdraw, 10);
    if (isNaN(coinCount) || coinCount <= 0) {
      setErrorMsg('Please enter a valid amount of coins.');
      return;
    }

    if (coinCount > user.coins) {
      setErrorMsg('Insufficient coin balance in your wallet.');
      return;
    }

    if (coinCount < MIN_WITHDRAWAL_COINS) {
      setErrorMsg(`Minimum withdrawal is ${MIN_WITHDRAWAL_COINS.toLocaleString()} coins (₹200).`);
      return;
    }

    if (!upiId.trim()) {
      setErrorMsg('Please enter your payment address or ID.');
      return;
    }

    // Call callback
    const res = onWithdrawalRequested(coinCount, payMethod, upiId);
    if (res.success) {
      setSuccessMsg(res.message);
      setCoinsToWithdraw('');
      setUpiId('');
    } else {
      setErrorMsg(res.message);
    }
  };

  const getTxTypeStyle = (type: Transaction['type'], status: Transaction['status']) => {
    if (status === 'rejected') {
      return {
        bg: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
        label: 'Rejected',
        sign: '❌'
      };
    }
    if (type === 'withdrawal') {
      return {
        bg: status === 'pending' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-rose-500/15 text-rose-400 border-rose-500/20',
        label: status === 'pending' ? 'Pending Payout' : 'Withdrawn',
        sign: '-'
      };
    }
    return {
      bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      label: 'Earned',
      sign: '+'
    };
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 font-sans">
      
      {/* 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left Column: Balance & Progress */}
        <div className="md:col-span-5 space-y-6">
          
          {/* Wallet Balance Card */}
          <div className="p-6 bg-dark-card border border-gold-400/15 rounded-3xl relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <Wallet size={120} className="text-gold-400" />
            </div>
            
            <p className="text-xs uppercase font-bold text-white/50 tracking-widest flex items-center gap-1.5">
              <Wallet size={14} className="text-gold-400" /> Secure Coin Wallet
            </p>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-5xl font-mono font-black text-gold-gradient tracking-tight">
                {user.coins.toLocaleString()}
              </span>
              <span className="text-xs font-bold text-gold-400 font-display">COINS</span>
            </div>

            <div className="mt-2 flex items-center gap-1.5">
              <span className="text-lg font-bold text-white">
                ≈ ₹{estimatedINR.toFixed(2)}
              </span>
              <span className="text-xs text-white/40 font-mono">INR Valuation</span>
            </div>

            <div className="mt-6 pt-5 border-t border-white/5 space-y-2">
              <div className="flex justify-between text-[11px] font-bold text-white/60">
                <span>Withdrawal Threshold Progress</span>
                <span className={`${progressToWithdraw >= 100 ? 'text-emerald-400' : 'text-gold-400'}`}>
                  {progressToWithdraw.toFixed(0)}%
                </span>
              </div>
              
              {/* Progress track */}
              <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div 
                  style={{ width: `${progressToWithdraw}%` }}
                  className={`h-full rounded-full transition-all duration-500 ${
                    progressToWithdraw >= 100 
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400' 
                      : 'bg-gold-gradient'
                  }`}
                />
              </div>

              <div className="flex justify-between text-[10px] text-white/40">
                <span>₹0 Earned</span>
                <span>Min ₹200 ({MIN_WITHDRAWAL_COINS.toLocaleString()} Coins)</span>
              </div>
            </div>
          </div>

          {/* Secure Validation Checklist info */}
          <div className="p-5 bg-[#161616] border border-white/5 rounded-2xl space-y-3">
            <h4 className="text-xs font-bold text-white font-display flex items-center gap-1.5">
              <ShieldCheck className="text-emerald-400" size={16} /> Instant Verification
            </h4>
            <ul className="text-[11px] text-white/60 space-y-2 leading-relaxed">
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-400 font-bold">•</span>
                <span>Atomic ledger transactions preventing duplicate queries.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-400 font-bold">•</span>
                <span>Withdrawals are processed manually by administrators within 24 hours.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-400 font-bold">•</span>
                <span>Payouts available directly to UPI addresses, GPay, and Paytm mobile numbers.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Column: Withdrawal Form */}
        <div className="md:col-span-7">
          <div className="p-6 bg-dark-card border border-white/5 rounded-3xl h-full shadow-lg flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-white font-display flex items-center gap-2">
                <Send className="text-gold-400" size={18} /> Request Cashout Payout
              </h3>
              <p className="text-xs text-white/50 mt-1">
                Withdraw your virtual coins in exchange for real Indian Rupees (INR) direct to your account.
              </p>

              <form onSubmit={handleWithdraw} className="mt-6 space-y-4">
                
                {/* Method selector */}
                <div>
                  <label className="text-[11px] uppercase font-bold text-white/50 tracking-wider block mb-2">
                    Payment Gateway Method
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['UPI', 'GPay', 'Paytm'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPayMethod(method)}
                        className={`py-2 px-3 rounded-xl font-bold font-display text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                          payMethod === method
                            ? 'bg-gold-400/10 text-gold-400 border-gold-400/40 shadow-inner'
                            : 'bg-white/[0.02] text-white/60 border-white/5 hover:bg-white/[0.05]'
                        }`}
                      >
                        <Smartphone size={12} />
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Amount input */}
                <div>
                  <div className="flex justify-between items-baseline mb-1.5">
                    <label className="text-[11px] uppercase font-bold text-white/50 tracking-wider">
                      Coins to Redeem
                    </label>
                    {coinsToWithdraw && !isNaN(parseInt(coinsToWithdraw, 10)) && (
                      <span className="text-xs font-mono font-bold text-gold-400">
                        ≈ ₹{(parseInt(coinsToWithdraw, 10) / INR_CONVERSION).toFixed(2)}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      placeholder={`e.g. ${MIN_WITHDRAWAL_COINS}`}
                      value={coinsToWithdraw}
                      onChange={(e) => setCoinsToWithdraw(e.target.value)}
                      className="w-full bg-[#161616] border border-white/5 rounded-xl py-3 px-4 text-sm font-mono text-white placeholder-white/30 focus:outline-none focus:border-gold-400/30"
                    />
                    <button
                      type="button"
                      onClick={() => setCoinsToWithdraw(user.coins.toString())}
                      className="absolute right-3 top-2.5 px-2 py-1 text-[9px] font-bold text-gold-400 bg-gold-400/10 rounded hover:bg-gold-400 hover:text-black transition-all cursor-pointer"
                    >
                      MAX
                    </button>
                  </div>
                </div>

                {/* Payout target address */}
                <div>
                  <label className="text-[11px] uppercase font-bold text-white/50 tracking-wider block mb-1.5">
                    {payMethod === 'UPI' ? 'UPI Address (VPA)' : `${payMethod} Mobile Number`}
                  </label>
                  <input
                    type="text"
                    placeholder={payMethod === 'UPI' ? 'yourname@upi / username@ybl' : 'e.g. 9876543210'}
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full bg-[#161616] border border-white/5 rounded-xl py-3 px-4 text-sm font-mono text-white placeholder-white/30 focus:outline-none focus:border-gold-400/30"
                  />
                </div>

                {/* Notices messages */}
                <AnimatePresence mode="wait">
                  {errorMsg && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl flex items-start gap-2"
                    >
                      <AlertCircle size={14} className="shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </motion.div>
                  )}

                  {successMsg && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl flex items-start gap-2"
                    >
                      <ShieldCheck size={14} className="shrink-0 mt-0.5" />
                      <span>{successMsg}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

              </form>
            </div>

            {/* Payout button */}
            <div className="pt-4 mt-4 border-t border-white/5">
              <button
                type="button"
                onClick={handleWithdraw}
                disabled={user.coins < MIN_WITHDRAWAL_COINS}
                className={`w-full py-3.5 rounded-xl font-display font-bold text-xs uppercase tracking-wider transition-all shadow-lg ${
                  user.coins < MIN_WITHDRAWAL_COINS
                    ? 'bg-white/5 text-white/30 border border-white/5 cursor-not-allowed'
                    : 'bg-gold-gradient text-black hover:scale-[1.01] active:scale-[0.99] shadow-gold-500/5 cursor-pointer'
                }`}
              >
                {user.coins < MIN_WITHDRAWAL_COINS
                  ? `Need ${(MIN_WITHDRAWAL_COINS - user.coins).toLocaleString()} More Coins to Cashout`
                  : 'Submit Withdrawal Request'}
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Transaction History Section */}
      <div className="p-6 bg-dark-card border border-white/5 rounded-3xl shadow-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
            <History className="text-gold-400" size={16} /> Transaction Ledger History
          </h3>

          {/* Filter Tabs */}
          <div className="flex bg-[#161616] p-1 border border-white/5 rounded-xl shrink-0">
            {(['all', 'rewards', 'withdrawals'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  activeTab === tab
                    ? 'bg-gold-400 text-black shadow-md'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Ledger Entries */}
        {filteredTransactions.length === 0 ? (
          <div className="h-44 flex flex-col items-center justify-center text-center p-6 text-white/30 border border-dashed border-white/5 rounded-2xl">
            <History size={32} className="mb-2 opacity-20" />
            <p className="text-xs font-semibold">No transactions recorded</p>
            <p className="text-[10px] text-white/40 max-w-[240px] mt-0.5">
              Complete quizzes, daily claims, and ads to populate your transaction logs!
            </p>
          </div>
        ) : (
          <div className="overflow-hidden border border-white/5 rounded-2xl bg-[#141414]">
            <div className="divide-y divide-white/5 max-h-80 overflow-y-auto">
              {filteredTransactions.map((tx) => {
                const spec = getTxTypeStyle(tx.type, tx.status);
                
                return (
                  <div key={tx.id} className="p-3.5 sm:px-5 flex items-center justify-between hover:bg-white/[0.01] transition-all">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl text-xs font-bold border ${spec.bg}`}>
                        {spec.sign === '+' ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{tx.description}</span>
                          <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-mono font-bold border uppercase ${
                            tx.status === 'completed' 
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/10' 
                              : tx.status === 'pending'
                              ? 'bg-amber-500/15 text-amber-400 border-amber-500/10'
                              : 'bg-rose-500/15 text-rose-400 border-rose-500/10'
                          }`}>
                            {tx.status}
                          </span>
                        </div>
                        <span className="text-[9px] font-mono text-white/30 block mt-1">
                          {new Date(tx.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className={`text-sm font-mono font-bold ${spec.sign === '+' ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {spec.sign}{tx.amount.toLocaleString()}
                      </span>
                      <p className="text-[8px] text-white/30 font-mono">
                        (₹{(tx.amount / INR_CONVERSION).toFixed(2)})
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
