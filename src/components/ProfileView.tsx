/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, Mail, ShieldAlert, Award, Copy, Check, Users, HelpCircle, 
  Settings, LogOut, ChevronRight, MessageSquare, Shield, FileText, Smartphone, Sparkles, Share2
} from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileProps {
  user: UserProfile;
  onAvatarChanged: (avatar: string) => void;
  onReferralApplied: (code: string) => { success: boolean; message: string };
  onLogout: () => void;
}

const AVATAR_OPTIONS = ['🦁', '🦊', '🐯', '🐼', '🐨', '🦉', '🐱', '🦄', '🐸', '🐙'];

export const ProfileView: React.FC<ProfileProps> = ({ 
  user, 
  onAvatarChanged, 
  onReferralApplied, 
  onLogout 
}) => {
  const [copied, setCopied] = useState(false);
  const [friendCode, setFriendCode] = useState('');
  const [referralErr, setReferralErr] = useState('');
  const [referralSucc, setReferralSucc] = useState('');
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  
  // Settings modal triggers
  const [infoModal, setInfoModal] = useState<{ title: string; body: string } | null>(null);

  const copyReferralCode = () => {
    navigator.clipboard.writeText(user.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareReferral = async () => {
    const shareData = {
      title: 'Join me on Coinara!',
      text: `Join Coinara, the gamified rewards platform! Use my referral code: ${user.referralCode} to get 100 free coins on signup!`,
      url: window.location.origin
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      // Fallback to copy if native sharing is not supported
      copyReferralCode();
    }
  };

  const handleApplyReferral = (e: React.FormEvent) => {
    e.preventDefault();
    setReferralErr('');
    setReferralSucc('');

    if (!friendCode.trim()) {
      setReferralErr('Please enter a code.');
      return;
    }

    const res = onReferralApplied(friendCode.trim());
    if (res.success) {
      setReferralSucc(res.message);
      setFriendCode('');
    } else {
      setReferralErr(res.message);
    }
  };

  const showSettingsDetail = (type: 'privacy' | 'terms' | 'support' | 'about') => {
    if (type === 'privacy') {
      setInfoModal({
        title: 'Privacy Policy',
        body: 'At Coinara, we prioritize protecting user privacy. We encrypt your profile information and logs using atomic database validation. We do not sell or lease your identity, email address, or payout details to external advertisers. AdMob cookies are stored strictly in accordance with Google Play Developer Services Policies to serve personalized banner and interstitial ads.'
      });
    } else if (type === 'terms') {
      setInfoModal({
        title: 'Terms of Service',
        body: 'By creating a Coinara account, you agree to: \n1. Not utilize virtual machines, auto-clickers, macro recorders, or modified APKs/environments to hack or duplicate coin updates.\n2. Limit withdrawal claims to true correct UPI details.\n3. Complete daily rewards and lucky spin cooldowns naturally. Violating these terms results in administrative blocks and immediate coin balance forfeiture.'
      });
    } else if (type === 'support') {
      setInfoModal({
        title: 'Contact Support',
        body: 'Facing withdrawal or quiz reward issues? Drop an email to our core team at support@coinara.example.com. State your verified username, unique ID, and attach screenshot evidence of any error. Our average administrator response rate is under 6 hours.'
      });
    } else if (type === 'about') {
      setInfoModal({
        title: 'About Coinara App v2.0',
        body: 'Coinara v2.0 is a premium gamified reward suite. Earn coins through quizzes, daily activities, and interactive video commercials. Redeemed coin valuations are safely converted to real Indian Rupees (INR) and wired to UPI targets. Built on a robust serverless stack and engineered with elegance.'
      });
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 font-sans">
      
      {/* Top profile highlight card */}
      <div className="p-6 bg-dark-card border border-white/5 rounded-3xl shadow-xl flex flex-col sm:flex-row items-center gap-5 relative overflow-hidden">
        
        {/* Accent glow background */}
        <div className="absolute -top-10 -right-10 w-28 h-28 bg-gold-400/5 rounded-full blur-xl" />

        {/* Clickable Profile Avatar */}
        <div className="relative group shrink-0">
          <button 
            onClick={() => setShowAvatarModal(true)}
            className="w-20 h-20 rounded-2xl bg-gold-400/10 border-2 border-gold-400/30 flex items-center justify-center text-4xl hover:border-gold-400 transition-all cursor-pointer relative"
          >
            <span className="group-hover:scale-110 transition-transform">{user.avatarUrl || '🦁'}</span>
            
            {/* Custom Edit Pill */}
            <span className="absolute -bottom-1 -right-1 text-[8px] bg-gold-400 text-black px-1 py-0.5 rounded-full font-bold uppercase border border-[#121212]">
              Change
            </span>
          </button>
        </div>

        {/* User identification */}
        <div className="text-center sm:text-left flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <h3 className="text-lg font-bold text-white font-display truncate">
              {user.username}
            </h3>
            {user.isAdmin && (
              <span className="bg-rose-500 text-white text-[8px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider w-fit mx-auto sm:mx-0">
                ADMIN ACCESS
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-1.5 justify-center sm:justify-start text-xs text-white/50 mt-1">
            <Mail size={12} className="text-gold-400" />
            <span className="truncate">{user.email}</span>
          </div>

          <div className="flex flex-wrap gap-2 mt-3.5 justify-center sm:justify-start">
            <span className="text-[9px] font-bold bg-gold-400/10 text-gold-400 border border-gold-400/25 rounded-full px-2.5 py-0.5 uppercase tracking-wide">
              🏅 Rank: {user.rank}
            </span>
            <span className="text-[9px] font-bold bg-white/5 text-white/60 border border-white/5 rounded-full px-2.5 py-0.5">
              📅 Created {new Date(user.createdAt).toLocaleDateString([], { month: 'short', year: 'numeric' })}
            </span>
          </div>
        </div>
      </div>

      {/* Refer & Earn section (PRD requirement) */}
      <div className="p-6 bg-dark-card border border-white/5 rounded-3xl shadow-md space-y-5">
        <h4 className="text-sm font-bold text-white font-display flex items-center gap-2">
          <Users className="text-gold-400" size={16} /> Refer Friends & Earn Rewards
        </h4>
        <p className="text-xs text-white/50 leading-relaxed">
          Invite your friends! When a new user registers using your unique referral code, both of you will receive an instant reward of <span className="text-gold-400 font-bold">100 Coins</span> directly to your secure wallets.
        </p>

        {/* Copy Referral Code Area */}
        <div className="p-4 bg-[#151515] border border-white/5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="text-[10px] text-white/40 block font-mono font-bold uppercase">Your Unique Referral Code</span>
            <span className="text-base font-mono font-black text-white tracking-widest mt-0.5 block">
              {user.referralCode}
            </span>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <button
              onClick={() => setShowShareModal(true)}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gold-400 text-black hover:bg-gold-500 font-display font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg"
            >
              <Share2 size={14} /> Share
            </button>
            <button
              onClick={copyReferralCode}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gold-400/10 hover:bg-gold-400/20 text-gold-400 font-display font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer border border-gold-400/25"
            >
              {copied ? (
                <>
                  <Check size={14} className="text-emerald-400" /> Copied!
                </>
              ) : (
                <>
                  <Copy size={14} /> Copy Code
                </>
              )}
            </button>
          </div>
        </div>

        {/* Submit Friend's Referral Code */}
        {user.referredBy ? (
          <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 text-emerald-400 rounded-xl text-xs flex items-center gap-2">
            <Sparkles size={14} />
            <span>Referral active! You were referred by code: <strong>{user.referredBy}</strong> (+100 Coins credited)</span>
          </div>
        ) : (
          <form onSubmit={handleApplyReferral} className="space-y-2">
            <label className="text-[10px] text-white/40 font-mono font-bold uppercase block">
              Have an Inviter Referral Code?
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter friend's code here"
                value={friendCode}
                onChange={(e) => setFriendCode(e.target.value)}
                className="flex-1 bg-[#151515] border border-white/5 rounded-xl py-2.5 px-4 text-xs font-mono text-white placeholder-white/30 focus:outline-none focus:border-gold-400/30"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-gold-gradient text-black font-display font-bold text-xs uppercase tracking-wider hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                Apply Code
              </button>
            </div>

            {/* Error / Success logs */}
            <AnimatePresence mode="wait">
              {referralErr && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-[10px] text-rose-400"
                >
                  ⚠️ {referralErr}
                </motion.p>
              )}
              {referralSucc && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-[10px] text-emerald-400"
                >
                  🎉 {referralSucc}
                </motion.p>
              )}
            </AnimatePresence>
          </form>
        )}
      </div>

      {/* Settings Options Navigation list */}
      <div className="p-4 bg-dark-card border border-white/5 rounded-3xl shadow-md divide-y divide-white/5">
        
        <h4 className="px-2 py-3 text-[10px] text-white/40 font-mono font-bold uppercase tracking-wider">
          Legal & Support Settings
        </h4>

        {/* Option: Privacy */}
        <button
          onClick={() => showSettingsDetail('privacy')}
          className="w-full py-3 px-2 flex items-center justify-between text-left hover:bg-white/[0.01] transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-sky-500/10 text-sky-400 rounded-lg">
              <Shield size={14} />
            </div>
            <span className="text-xs text-white/80 group-hover:text-white transition-colors">Privacy Policy</span>
          </div>
          <ChevronRight size={14} className="text-white/30" />
        </button>

        {/* Option: Terms */}
        <button
          onClick={() => showSettingsDetail('terms')}
          className="w-full py-3 px-2 flex items-center justify-between text-left hover:bg-white/[0.01] transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-amber-500/10 text-amber-500 rounded-lg">
              <FileText size={14} />
            </div>
            <span className="text-xs text-white/80 group-hover:text-white transition-colors">Terms of Service</span>
          </div>
          <ChevronRight size={14} className="text-white/30" />
        </button>

        {/* Option: Support */}
        <button
          onClick={() => showSettingsDetail('support')}
          className="w-full py-3 px-2 flex items-center justify-between text-left hover:bg-white/[0.01] transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <MessageSquare size={14} />
            </div>
            <span className="text-xs text-white/80 group-hover:text-white transition-colors">Contact Support Line</span>
          </div>
          <ChevronRight size={14} className="text-white/30" />
        </button>

        {/* Option: About */}
        <button
          onClick={() => showSettingsDetail('about')}
          className="w-full py-3 px-2 flex items-center justify-between text-left hover:bg-white/[0.01] transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-gold-400/10 text-gold-400 rounded-lg">
              <Smartphone size={14} />
            </div>
            <span className="text-xs text-white/80 group-hover:text-white transition-colors">About App Platform</span>
          </div>
          <ChevronRight size={14} className="text-white/30" />
        </button>

        {/* Option: Logout */}
        <button
          onClick={onLogout}
          className="w-full py-4 px-2 flex items-center justify-between text-left hover:bg-rose-500/5 transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-rose-500/10 text-rose-500 rounded-lg">
              <LogOut size={14} />
            </div>
            <span className="text-xs text-rose-400 group-hover:text-rose-300 font-bold">Logout secure session</span>
          </div>
          <ChevronRight size={14} className="text-rose-500/30" />
        </button>

      </div>

      {/* Select Avatar Modal */}
      <AnimatePresence>
        {showAvatarModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-170 bg-black/85 flex items-center justify-center p-6 font-sans"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="w-full max-w-sm bg-dark-card border border-gold-400/20 rounded-3xl p-6 shadow-2xl relative"
            >
              <h4 className="text-base font-bold text-white font-display mb-1">
                Choose Profile Avatar
              </h4>
              <p className="text-xs text-white/50 mb-5">
                Select an emoji avatar that represents your gaming style.
              </p>

              <div className="grid grid-cols-5 gap-3">
                {AVATAR_OPTIONS.map((avatar) => (
                  <button
                    key={avatar}
                    onClick={() => {
                      onAvatarChanged(avatar);
                      setShowAvatarModal(false);
                    }}
                    className={`text-3xl p-2.5 rounded-xl border transition-all cursor-pointer ${
                      user.avatarUrl === avatar
                        ? 'bg-gold-400/10 border-gold-400/60 shadow-inner'
                        : 'bg-[#151515] border-white/5 hover:bg-white/[0.05] hover:border-white/10'
                    }`}
                  >
                    {avatar}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowAvatarModal(false)}
                className="w-full mt-6 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-white/80 font-bold text-xs"
              >
                Close Picker
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* General Settings details drawers (InfoModal) */}
      <AnimatePresence>
        {infoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-170 bg-black/85 flex items-center justify-center p-6 font-sans"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="w-full max-w-md bg-dark-card border border-white/10 rounded-3xl p-6 shadow-2xl"
            >
              <h4 className="text-lg font-bold text-gold-400 font-display mb-3 border-b border-white/5 pb-2">
                {infoModal.title}
              </h4>
              <p className="text-xs text-white/70 whitespace-pre-wrap leading-relaxed">
                {infoModal.body}
              </p>

              <button
                onClick={() => setInfoModal(null)}
                className="w-full mt-6 py-3 rounded-xl bg-gold-gradient text-black font-display font-bold text-xs uppercase tracking-wider hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
              >
                Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Referral Modal */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-170 bg-black/85 flex items-center justify-center p-6 font-sans"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="w-full max-w-sm bg-dark-card border border-white/10 rounded-3xl p-6 shadow-2xl relative"
            >
              <h4 className="text-lg font-bold text-gold-400 font-display mb-1 text-center">
                Share Referral Link
              </h4>
              <p className="text-xs text-white/50 mb-6 text-center">
                Send your code directly via social apps to invite friends!
              </p>

              <div className="bg-[#151515] border border-white/5 rounded-xl p-4 mb-6 text-center">
                <span className="text-2xl font-mono font-black text-white tracking-widest block">
                  {user.referralCode}
                </span>
                <span className="text-[10px] text-emerald-400 mt-2 font-bold uppercase block">
                  Both earn 100 coins!
                </span>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  onClick={handleShareReferral}
                  className="w-full py-3 rounded-xl bg-gold-400 text-black font-display font-bold text-xs flex items-center justify-center gap-2 hover:bg-gold-500 transition-all cursor-pointer shadow-lg"
                >
                  <Share2 size={16} /> Share via Apps
                </button>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="w-full py-3 rounded-xl border border-white/10 hover:bg-white/5 text-white/80 font-bold text-xs transition-all cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
