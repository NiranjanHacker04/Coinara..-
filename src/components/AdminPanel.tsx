/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart2, Users, CreditCard, Send, Settings, Check, X, ShieldAlert, 
  Trash2, Plus, ArrowUpRight, TrendingUp, DollarSign, Award, BellRing, Edit3, ShieldX
} from 'lucide-react';
import { UserProfile, Transaction, WithdrawalRequest, FCMNotification, SystemAnalytics } from '../types';

interface AdminPanelProps {
  analytics: SystemAnalytics;
  usersList: UserProfile[];
  withdrawalRequests: WithdrawalRequest[];
  onUpdateUserCoins: (uid: string, coinDelta: number) => void;
  onToggleBlockUser: (uid: string) => void;
  onApproveWithdrawal: (id: string) => void;
  onRejectWithdrawal: (id: string) => void;
  onBroadcastNotification: (title: string, body: string, type: FCMNotification['type']) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  analytics,
  usersList,
  withdrawalRequests,
  onUpdateUserCoins,
  onToggleBlockUser,
  onApproveWithdrawal,
  onRejectWithdrawal,
  onBroadcastNotification
}) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'users' | 'withdrawals' | 'notifications'>('analytics');
  
  // State for user coin adjustments
  const [coinInput, setCoinInput] = useState<{ [uid: string]: string }>({});
  const [userSearch, setUserSearch] = useState('');

  // State for Broadcast Form
  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');
  const [notifType, setNotifType] = useState<FCMNotification['type']>('admin_push');
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);

  const handleAdjustCoins = (uid: string, isAdd: boolean) => {
    const inputVal = parseInt(coinInput[uid] || '', 10);
    if (isNaN(inputVal) || inputVal <= 0) return;

    const delta = isAdd ? inputVal : -inputVal;
    onUpdateUserCoins(uid, delta);
    setCoinInput(prev => ({ ...prev, [uid]: '' }));
  };

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle.trim() || !notifBody.trim()) return;

    onBroadcastNotification(notifTitle.trim(), notifBody.trim(), notifType);
    setNotifTitle('');
    setNotifBody('');
    setBroadcastSuccess(true);
    setTimeout(() => setBroadcastSuccess(false), 3000);
  };

  const filteredUsers = usersList.filter(u => 
    u.username.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 font-sans">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-white font-display flex items-center gap-2">
            <Settings className="text-rose-500 animate-spin-slow" size={18} /> Administrative Control Panel
          </h3>
          <p className="text-xs text-white/50 mt-1">
            Real-time management dashboard to moderate users, adjust balances, process withdrawals, and broadcast push notifications.
          </p>
        </div>

        {/* Tab Switchers */}
        <div className="flex flex-wrap bg-dark-card border border-white/5 p-1 rounded-xl">
          {(['analytics', 'users', 'withdrawals', 'notifications'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === tab
                  ? 'bg-rose-500 text-white shadow-md'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        
        {/* Tab: Analytics telemetry overview */}
        {activeTab === 'analytics' && (
          <motion.div
            key="analytics"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Top bento stats grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Stat 1 */}
              <div className="p-4 bg-dark-card border border-white/5 rounded-2xl relative overflow-hidden">
                <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Total Active Users</p>
                <h4 className="text-2xl font-black text-white font-mono mt-1">
                  {analytics.totalUsers}
                </h4>
                <div className="text-[9px] text-rose-400 font-bold flex items-center gap-1 mt-1">
                  <TrendingUp size={10} /> +12% growth today
                </div>
              </div>

              {/* Stat 2 */}
              <div className="p-4 bg-dark-card border border-white/5 rounded-2xl">
                <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Coins Circulation</p>
                <h4 className="text-2xl font-black text-gold-400 font-mono mt-1">
                  {analytics.totalCoins.toLocaleString()}
                </h4>
                <span className="text-[9px] text-white/30 block mt-1 font-mono">
                  ≈ ₹{(analytics.totalCoins / 50).toLocaleString()} INR Asset
                </span>
              </div>

              {/* Stat 3 */}
              <div className="p-4 bg-dark-card border border-white/5 rounded-2xl">
                <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Total Paid Cashout</p>
                <h4 className="text-2xl font-black text-emerald-400 font-mono mt-1">
                  ₹{analytics.totalWithdrawalsINR}
                </h4>
                <span className="text-[9px] text-emerald-400/85 font-bold block mt-1">
                  ● 100% Secure Transacted
                </span>
              </div>

              {/* Stat 4 */}
              <div className="p-4 bg-dark-card border border-white/5 rounded-2xl">
                <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Ad Impressions</p>
                <h4 className="text-2xl font-black text-sky-400 font-mono mt-1">
                  {analytics.adImpressions}
                </h4>
                <span className="text-[9px] text-white/30 block mt-1">
                  Revenue: ~${(analytics.adImpressions * 0.045).toFixed(2)} USD
                </span>
              </div>

            </div>

            {/* Sub telemetry details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Engagement analytics list */}
              <div className="p-5 bg-dark-card border border-white/5 rounded-3xl">
                <h3 className="text-xs font-bold text-white font-display uppercase tracking-wider mb-4">
                  Player Engagement Telemetry
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-white/60">Quizzes Answered successfully</span>
                    <span className="font-mono text-white font-bold">{analytics.activeQuizzesCompleted} sessions</span>
                  </div>
                  <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-rose-500 h-full rounded-full" style={{ width: '75%' }} />
                  </div>

                  <div className="flex justify-between items-center text-xs mt-4">
                    <span className="text-white/60">Lucky Wheel spins executed</span>
                    <span className="font-mono text-white font-bold">{analytics.totalSpinsDone} spins</span>
                  </div>
                  <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: '45%' }} />
                  </div>

                  <div className="flex justify-between items-center text-xs mt-4">
                    <span className="text-white/60">Payout conversion efficiency</span>
                    <span className="font-mono text-emerald-400 font-bold">98.4% uptime</span>
                  </div>
                </div>
              </div>

              {/* System alerts logs */}
              <div className="p-5 bg-dark-card border border-white/5 rounded-3xl flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white font-display uppercase tracking-wider mb-3">
                    Core Security Validation
                  </h3>
                  <p className="text-[11px] text-white/50 leading-relaxed">
                    The platform enforces atomic updates on all collections. Anti-debugger, VM emulation triggers, and repeated client requests are automatically blocked. Users are locked on error flag set.
                  </p>
                </div>
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-[10px] text-rose-400 mt-4">
                  🚨 <strong>Note:</strong> Adjusting user coins directly records a transaction logs trace inside their account ledger.
                </div>
              </div>

            </div>
          </motion.div>
        )}

        {/* Tab: User moderation list */}
        {activeTab === 'users' && (
          <motion.div
            key="users"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Search filter bar */}
            <input
              type="text"
              placeholder="Search users by name, email, or wallet state..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="w-full bg-dark-card border border-white/5 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-rose-500/30"
            />

            {/* List */}
            <div className="overflow-hidden border border-white/5 rounded-2xl bg-dark-card">
              <div className="divide-y divide-white/5 max-h-[420px] overflow-y-auto">
                {filteredUsers.map((item) => (
                  <div key={item.uid} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.01] transition-all">
                    
                    {/* User profile */}
                    <div className="flex items-center gap-3">
                      <span className="text-3xl bg-white/5 p-1 rounded-xl border border-white/5">{item.avatarUrl || '🦁'}</span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-white">{item.username}</span>
                          {item.isAdmin && (
                            <span className="bg-rose-500/10 text-rose-400 text-[7px] font-bold px-1 rounded">Admin</span>
                          )}
                          {item.isBlocked && (
                            <span className="bg-rose-600 text-white text-[7px] font-bold px-1 rounded animate-pulse">Blocked</span>
                          )}
                        </div>
                        <span className="text-[10px] text-white/50 block font-mono mt-0.5">{item.email}</span>
                        <span className="text-[9px] text-gold-400 font-bold block mt-1 font-mono uppercase">
                          Balance: {item.coins.toLocaleString()} Coins (₹{(item.coins / 50).toFixed(0)})
                        </span>
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-3.5 flex-wrap">
                      
                      {/* Coins adjustments input field */}
                      <div className="flex items-center gap-1.5 bg-black/40 border border-white/5 p-1 rounded-lg">
                        <input
                          type="number"
                          placeholder="Coins"
                          value={coinInput[item.uid] || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCoinInput(prev => ({ ...prev, [item.uid]: val }));
                          }}
                          className="w-16 bg-transparent text-xs text-white text-center focus:outline-none font-mono"
                        />
                        <button
                          onClick={() => handleAdjustCoins(item.uid, true)}
                          title="Add Coins"
                          className="p-1 text-emerald-400 hover:bg-emerald-500/10 rounded transition-colors cursor-pointer"
                        >
                          +
                        </button>
                        <button
                          onClick={() => handleAdjustCoins(item.uid, false)}
                          title="Deduct Coins"
                          className="p-1 text-rose-400 hover:bg-rose-500/10 rounded transition-colors cursor-pointer"
                        >
                          -
                        </button>
                      </div>

                      {/* Block/Unblock toggle */}
                      <button
                        onClick={() => onToggleBlockUser(item.uid)}
                        className={`px-3 py-2 rounded-lg font-bold text-[10px] uppercase tracking-wide border transition-all cursor-pointer ${
                          item.isBlocked
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                            : 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20'
                        }`}
                      >
                        {item.isBlocked ? 'Unblock User' : 'Block User'}
                      </button>

                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab: Process pending withdrawal claims */}
        {activeTab === 'withdrawals' && (
          <motion.div
            key="withdrawals"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* List pending requests */}
            <div className="overflow-hidden border border-white/5 rounded-2xl bg-dark-card">
              <div className="p-3.5 bg-[#161616] border-b border-white/5 text-[10px] font-mono font-bold text-white/40 uppercase tracking-widest">
                Pending Withdrawal queues
              </div>
              
              {withdrawalRequests.filter(r => r.status === 'pending').length === 0 ? (
                <div className="h-44 flex flex-col items-center justify-center text-center p-6 text-white/30">
                  <Check size={32} className="text-emerald-400 mb-1" />
                  <p className="text-xs font-semibold">Queue Clear</p>
                  <p className="text-[10px] text-white/40 mt-0.5">
                    No pending cashout withdrawal requests need review right now!
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {withdrawalRequests
                    .filter((r) => r.status === 'pending')
                    .map((req) => (
                      <div key={req.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        
                        {/* Request details */}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">{req.username}</span>
                            <span className="text-[8px] bg-gold-400 text-black px-1.5 font-bold font-mono rounded uppercase">
                              {req.paymentMethod}
                            </span>
                          </div>
                          
                          {/* target account information */}
                          <p className="text-[11px] text-white/60 font-mono mt-1 block">
                            Target ID: <span className="text-gold-400 font-bold">{req.upiId}</span>
                          </p>

                          <span className="text-[9px] text-white/40 font-mono block mt-1.5">
                            Submitted: {new Date(req.timestamp).toLocaleTimeString()} - {new Date(req.timestamp).toLocaleDateString()}
                          </span>
                        </div>

                        {/* Amount indicators and approve actions */}
                        <div className="flex items-center gap-4">
                          
                          <div className="text-right shrink-0">
                            <span className="text-sm font-mono font-black text-rose-400 block">
                              -{req.amountCoins.toLocaleString()} Coins
                            </span>
                            <span className="text-[10px] text-emerald-400 font-bold font-mono">
                              ≈ ₹{req.amountINR} INR payout
                            </span>
                          </div>

                          <div className="flex gap-2 shrink-0">
                            <button
                              onClick={() => onApproveWithdrawal(req.id)}
                              className="p-2 bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/20 rounded-xl transition-all cursor-pointer"
                              title="Approve Payout"
                            >
                              <Check size={16} />
                            </button>
                            <button
                              onClick={() => onRejectWithdrawal(req.id)}
                              className="p-2 bg-rose-500/10 hover:bg-rose-500/25 text-rose-400 border border-rose-500/20 rounded-xl transition-all cursor-pointer"
                              title="Reject & Refund Coins"
                            >
                              <X size={16} />
                            </button>
                          </div>

                        </div>

                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Historical completed list */}
            <div className="overflow-hidden border border-white/5 rounded-2xl bg-dark-card opacity-60">
              <div className="p-3.5 bg-black/40 border-b border-white/5 text-[9px] font-mono font-bold text-white/30 uppercase tracking-widest">
                Processed / Archives
              </div>
              <div className="divide-y divide-white/5 max-h-44 overflow-y-auto">
                {withdrawalRequests
                  .filter((r) => r.status !== 'pending')
                  .map((req) => (
                    <div key={req.id} className="p-3 text-[11px] flex justify-between items-center bg-black/10">
                      <div>
                        <span className="text-white/80 font-bold pr-2">{req.username}</span>
                        <span className="font-mono text-white/40">{req.upiId}</span>
                      </div>
                      <div className="text-right flex items-center gap-2">
                        <span className="text-white/60 font-mono">₹{req.amountINR}</span>
                        <span className={`text-[8px] font-bold px-1 rounded ${
                          req.status === 'completed' 
                            ? 'bg-emerald-500/10 text-emerald-400' 
                            : 'bg-rose-500/10 text-rose-400'
                        }`}>
                          {req.status}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab: Broadcast bulletin notifications */}
        {activeTab === 'notifications' && (
          <motion.div
            key="notifications"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-6 bg-dark-card border border-white/5 rounded-3xl space-y-4 shadow-lg"
          >
            <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
              <BellRing className="text-rose-500" size={16} /> FCM Global Push Broadcast
            </h3>
            <p className="text-xs text-white/50 leading-relaxed">
              Dispatch high-priority message bulletins. Pushed notifications will instantly show up inside the FCM panel drawers of all active players and trigger the drop-down notification banners.
            </p>

            <form onSubmit={handleBroadcast} className="space-y-4 pt-2">
              
              {/* Type selection */}
              <div>
                <label className="text-[10px] text-white/40 font-mono font-bold uppercase block mb-1.5">
                  Notification Broadcast Type
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(['admin_push', 'daily_ready', 'general'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setNotifType(type)}
                      className={`py-2 px-3 rounded-xl font-bold font-display text-xs transition-all border cursor-pointer ${
                        notifType === type
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/40'
                          : 'bg-[#151515] text-white/50 border-white/5'
                      }`}
                    >
                      {type === 'admin_push' ? '⚠️ Alert bulletin' : type === 'daily_ready' ? '🎁 Daily Claim' : '📢 general News'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input title */}
              <div>
                <label className="text-[10px] text-white/40 font-mono font-bold uppercase block mb-1.5">
                  Notification Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Special Spin Offer is Available!"
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  className="w-full bg-[#151515] border border-white/5 rounded-xl py-3 px-4 text-xs font-semibold text-white focus:outline-none focus:border-rose-500/30"
                  required
                />
              </div>

              {/* Input body */}
              <div>
                <label className="text-[10px] text-white/40 font-mono font-bold uppercase block mb-1.5">
                  bulletin Body Description
                </label>
                <textarea
                  placeholder="e.g. Claim free spins and earn extra 50 coins correct reward now!"
                  value={notifBody}
                  onChange={(e) => setNotifBody(e.target.value)}
                  className="w-full h-24 bg-[#151515] border border-white/5 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-rose-500/30 resize-none"
                  required
                />
              </div>

              {/* Action */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 text-white font-display font-bold text-xs uppercase tracking-wider hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer shadow-lg shadow-rose-500/10"
                >
                  🚀 Broadcast PUSH Message Bulletin
                </button>
              </div>

              {broadcastSuccess && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs text-emerald-400 font-bold text-center animate-bounce mt-2"
                >
                  🎉 Pushed successfully! FCM bulletin broadcast complete.
                </motion.p>
              )}

            </form>
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
};
