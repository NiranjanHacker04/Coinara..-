/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Star, Award, TrendingUp, Sparkles, UserCheck } from 'lucide-react';
import { UserProfile } from '../types';

interface LeaderboardProps {
  user: UserProfile;
}

// Simulated dynamic ranking accounts
const MOCK_LEADERBOARD_ACCOUNTS = [
  { username: 'Rajesh_Kumar99', coins: 48500, avatar: '🦊', rank: 'Diamond' },
  { username: 'Ananya_Mehta', coins: 39120, avatar: '🐯', rank: 'Platinum' },
  { username: 'Aravind_Dev', coins: 32550, avatar: '🐼', rank: 'Platinum' },
  { username: 'Priya_Sarma', coins: 24800, avatar: '🦁', rank: 'Gold' },
  { username: 'Kabir_Singh', coins: 18400, avatar: '🦉', rank: 'Gold' },
  { username: 'Neha_Sharma', coins: 14500, avatar: '🦊', rank: 'Silver' },
  { username: 'Vikram_Rathore', coins: 11200, avatar: '🐨', rank: 'Silver' },
];

export const LeaderboardView: React.FC<LeaderboardProps> = ({ user }) => {
  
  // Combine mock accounts with the active user and sort
  const combined = [
    ...MOCK_LEADERBOARD_ACCOUNTS.map((acc, index) => ({
      ...acc,
      uid: `mock-${index}`,
      isCurrentUser: false,
    })),
    {
      username: `${user.username} (You)`,
      coins: user.coins,
      avatar: user.avatarUrl || '🦁',
      rank: user.rank,
      uid: user.uid,
      isCurrentUser: true,
    }
  ].sort((a, b) => b.coins - a.coins);

  // Determine ranks
  const ranked = combined.map((item, idx) => ({
    ...item,
    leaderboardRank: idx + 1
  }));

  const topThree = ranked.slice(0, 3);
  const others = ranked.slice(3);

  const getRankBadge = (pos: number) => {
    switch (pos) {
      case 1:
        return 'bg-gradient-to-r from-amber-300 to-yellow-500 text-black border-yellow-200';
      case 2:
        return 'bg-gradient-to-r from-slate-300 to-slate-400 text-black border-slate-200';
      case 3:
        return 'bg-gradient-to-r from-orange-400 to-amber-700 text-white border-orange-500';
      default:
        return 'bg-[#1e1e1e] text-white/60 border-white/5';
    }
  };

  const getRankCrown = (pos: number) => {
    if (pos === 1) return <Sparkles size={16} className="text-yellow-400 animate-pulse" />;
    if (pos === 2) return <Award size={14} className="text-slate-300" />;
    if (pos === 3) return <Award size={14} className="text-amber-600" />;
    return null;
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 font-sans">
      
      {/* Leaderboard title */}
      <div className="text-center">
        <h3 className="text-lg font-bold text-white font-display flex items-center gap-2 justify-center">
          <Trophy className="text-gold-400 animate-bounce" size={18} /> Real-time Global Arena Leaderboard
        </h3>
        <p className="text-xs text-white/50 mt-1">
          Compete against players across India! High coin volume ranks you higher on our secure leaderboards.
        </p>
      </div>

      {/* Top 3 podium cards (High Fidelity Design) */}
      <div className="grid grid-cols-3 gap-3.5 pt-4 items-end max-w-md mx-auto">
        
        {/* Rank 2 (Silver) */}
        {topThree[1] && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={`p-3.5 bg-dark-card border rounded-2xl flex flex-col items-center text-center relative h-36 justify-between ${
              topThree[1].isCurrentUser ? 'border-gold-400/50 shadow-lg shadow-gold-500/5' : 'border-white/5'
            }`}
          >
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-slate-300 text-black font-mono font-black text-xs flex items-center justify-center border-2 border-[#121212] shadow-md">
              2
            </div>
            <div className="text-3xl mt-2">{topThree[1].avatar}</div>
            <div className="w-full">
              <h4 className="text-[10px] font-bold text-white truncate max-w-full">
                {topThree[1].username}
              </h4>
              <p className="text-xs font-mono font-black text-slate-300 mt-1">
                {topThree[1].coins.toLocaleString()}
              </p>
              <span className="text-[7px] text-white/40 block tracking-widest uppercase">
                {topThree[1].rank}
              </span>
            </div>
          </motion.div>
        )}

        {/* Rank 1 (Gold) */}
        {topThree[0] && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 bg-dark-card border-2 rounded-2xl flex flex-col items-center text-center relative h-44 justify-between scale-105 shadow-xl ${
              topThree[0].isCurrentUser ? 'border-gold-400 shadow-gold-400/15' : 'border-gold-400/30'
            }`}
          >
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-gold-400 text-black font-mono font-black text-xs flex items-center justify-center border-2 border-[#121212] shadow-md animate-bounce">
              1
            </div>
            <div className="text-4xl mt-1.5">{topThree[0].avatar}</div>
            <div className="w-full">
              <h4 className="text-xs font-bold text-white truncate max-w-full flex items-center gap-1 justify-center">
                {topThree[0].username} {getRankCrown(1)}
              </h4>
              <p className="text-sm font-mono font-black text-gold-400 mt-1">
                {topThree[0].coins.toLocaleString()}
              </p>
              <span className="text-[8px] text-gold-400/85 font-semibold block tracking-wider uppercase mt-0.5">
                👑 {topThree[0].rank}
              </span>
            </div>
          </motion.div>
        )}

        {/* Rank 3 (Bronze) */}
        {topThree[2] && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`p-3.5 bg-dark-card border rounded-2xl flex flex-col items-center text-center relative h-32 justify-between ${
              topThree[2].isCurrentUser ? 'border-gold-400/50 shadow-lg shadow-gold-500/5' : 'border-white/5'
            }`}
          >
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-orange-600 text-white font-mono font-black text-xs flex items-center justify-center border-2 border-[#121212] shadow-md">
              3
            </div>
            <div className="text-3xl mt-2">{topThree[2].avatar}</div>
            <div className="w-full">
              <h4 className="text-[10px] font-bold text-white truncate max-w-full">
                {topThree[2].username}
              </h4>
              <p className="text-xs font-mono font-black text-orange-400 mt-1">
                {topThree[2].coins.toLocaleString()}
              </p>
              <span className="text-[7px] text-white/40 block tracking-widest uppercase">
                {topThree[2].rank}
              </span>
            </div>
          </motion.div>
        )}

      </div>

      {/* Leaderboard scroll table list */}
      <div className="p-4 bg-dark-card border border-white/5 rounded-3xl mt-4">
        <div className="flex justify-between items-center px-2 py-3 border-b border-white/5 mb-3 text-[10px] text-white/40 font-mono font-bold uppercase tracking-wider">
          <span>Rank & Username</span>
          <span className="text-right">Coins Count</span>
        </div>

        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {others.map((item) => (
            <div
              key={item.uid}
              className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                item.isCurrentUser
                  ? 'bg-gold-400/[0.04] border-gold-400/40 shadow-inner'
                  : 'bg-[#151515] border-white/5 hover:bg-white/[0.01]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                
                {/* Position circular badge */}
                <span className="w-6 font-mono text-xs font-bold text-white/50 text-center shrink-0">
                  #{item.leaderboardRank}
                </span>

                <span className="text-2xl shrink-0">{item.avatar}</span>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs font-bold truncate ${item.isCurrentUser ? 'text-gold-400 font-extrabold' : 'text-white'}`}>
                      {item.username}
                    </span>
                    {item.isCurrentUser && (
                      <span className="bg-gold-400 text-black text-[7px] px-1 rounded font-bold uppercase tracking-wider shrink-0">
                        YOU
                      </span>
                    )}
                  </div>
                  <span className="text-[8px] text-white/40 block uppercase tracking-wider font-mono mt-0.5">
                    {item.rank}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className={`text-xs font-mono font-black ${item.isCurrentUser ? 'text-gold-400' : 'text-white'}`}>
                  {item.coins.toLocaleString()}
                </span>
                <span className="text-[8px] text-white/30 block font-mono mt-0.5">
                  ₹{(item.coins / 50).toFixed(0)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
