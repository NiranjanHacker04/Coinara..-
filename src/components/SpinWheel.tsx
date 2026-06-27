/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, Zap, Award, Star, Clock, AlertTriangle, AlertCircle } from 'lucide-react';
import { useAdMob } from './AdMobSimulator';

interface SpinWheelProps {
  lastSpinTime: number; // timestamp
  onSpinCompleted: (coinsAwarded: number) => void;
}

const SPIN_SECTORS = [
  { coins: 5, color: '#1e1e1e', textColor: '#ffffff' },
  { coins: 100, color: '#ffd700', textColor: '#121212' },
  { coins: 10, color: '#1e1e1e', textColor: '#ffffff' },
  { coins: 50, color: '#b8860b', textColor: '#ffffff' },
  { coins: 20, color: '#1e1e1e', textColor: '#ffffff' },
  { coins: 200, color: '#ffd700', textColor: '#121212' },
];

export const SpinWheel: React.FC<SpinWheelProps> = ({ lastSpinTime, onSpinCompleted }) => {
  const { showInterstitial } = useAdMob();
  const [spinning, setSpinning] = useState(false);
  const [currentRotation, setCurrentRotation] = useState(0);
  const [cooldownTimeLeft, setCooldownTimeLeft] = useState<string>('');
  const [isOnCooldown, setIsOnCooldown] = useState(false);
  const [showRewardModal, setShowRewardModal] = useState<number | null>(null);

  const COOLDOWN_DURATION = 24 * 60 * 60 * 1000; // 24 Hours in ms

  // Calculate and update Cooldown Timer
  useEffect(() => {
    const updateTimer = () => {
      const now = Date.now();
      const elapsed = now - lastSpinTime;
      
      if (lastSpinTime > 0 && elapsed < COOLDOWN_DURATION) {
        setIsOnCooldown(true);
        const remaining = COOLDOWN_DURATION - elapsed;
        
        const hours = Math.floor(remaining / (1000 * 60 * 60));
        const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
        
        setCooldownTimeLeft(
          `${hours.toString().padStart(2, '0')}:${minutes
            .toString()
            .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
        );
      } else {
        setIsOnCooldown(false);
        setCooldownTimeLeft('');
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [lastSpinTime]);

  const handleSpinClick = () => {
    if (spinning || isOnCooldown) return;

    setSpinning(true);
    
    // Choose a random sector index to win
    // We can distribute rewards. Let's make it real-random.
    const winSectorIndex = Math.floor(Math.random() * SPIN_SECTORS.length);
    const sectorAngle = 360 / SPIN_SECTORS.length;
    
    // Calculate final rotation degrees:
    // Full spin rotations (e.g., 5 full spins = 1800deg) + alignment for winning sector
    // Needle is at the TOP (90 degrees or 270 degrees depending on offset).
    // Let's offset properly so the pointer points to the center of the won wedge.
    // Wedge size is 60 degrees.
    // Index 0 wedge is centered at 0 degrees, covering range [-30, +30].
    // Index i wedge is at angle = i * 60.
    // To align index i to top (270 degrees pointer or pointing straight up):
    // Rotation should end at: 360 - (winSectorIndex * 60)
    const extraRotations = 8 * 360; // 8 full spins for speed
    const sectorOffset = 360 - (winSectorIndex * sectorAngle);
    const finalDegree = extraRotations + sectorOffset;

    setCurrentRotation(finalDegree);

    // Wait for the animation to end (3.5 seconds)
    setTimeout(() => {
      const result = SPIN_SECTORS[winSectorIndex];
      setSpinning(false);
      setShowRewardModal(result.coins);
      
      // Trigger App Interstitial after lucky spin as requested by AdMob requirements
      // "Every 3 screen changes OR After Lucky Spin/Quiz Completion"
      setTimeout(() => {
        showInterstitial(() => {
          onSpinCompleted(result.coins);
        });
      }, 1000);
    }, 3600);
  };

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col items-center p-6 bg-dark-card border border-white/5 rounded-3xl font-sans relative overflow-hidden">
      
      {/* Decorative Gold Elements */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gold-gradient" />
      <div className="absolute -top-12 -right-12 w-24 h-24 bg-gold-400/5 rounded-full blur-xl" />
      
      {/* Title */}
      <div className="text-center mb-6">
        <h3 className="text-lg font-bold text-white font-display flex items-center gap-2 justify-center">
          <span className="text-gold-400">🎡</span> Lucky Spin Wheel
        </h3>
        <p className="text-xs text-white/50 mt-1">
          Spin the golden wheel every 24 hours to win up to <span className="text-gold-400 font-bold">200 Coins</span>!
        </p>
      </div>

      {/* Spinning Wheel Layout */}
      <div className="relative w-64 h-64 my-6 flex items-center justify-center">
        
        {/* Needle pointer */}
        <div className="absolute -top-1 z-20 flex flex-col items-center">
          <div className="w-6 h-6 bg-gold-400 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
            <div className="w-2.5 h-2.5 bg-black rounded-full" />
          </div>
          <div className="w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[14px] border-t-gold-400 -mt-1.5 filter drop-shadow-md" />
        </div>

        {/* Dynamic Spinning Wheel Body */}
        <div className="absolute inset-0 rounded-full border-4 border-gold-400 shadow-[0_0_20px_rgba(255,215,0,0.15)] bg-black p-0.5 overflow-hidden">
          <motion.div
            style={{ transform: `rotate(${currentRotation}deg)` }}
            transition={spinning ? { duration: 3.5, ease: [0.12, 0.8, 0.15, 1] } : { duration: 0 }}
            className="w-full h-full rounded-full relative overflow-hidden"
          >
            {/* Slices using standard SVG paths for high visual quality */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
              <defs>
                <radialGradient id="gold-grad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fff7c2" />
                  <stop offset="70%" stopColor="#ffd700" />
                  <stop offset="100%" stopColor="#b8860b" />
                </radialGradient>
              </defs>
              {SPIN_SECTORS.map((sector, idx) => {
                const angle = 360 / SPIN_SECTORS.length;
                const startAngle = idx * angle;
                const endAngle = startAngle + angle;
                
                // SVG arc path calculations for a 200x200 canvas
                const rad = Math.PI / 180;
                const x1 = 100 + 100 * Math.cos(startAngle * rad);
                const y1 = 100 + 100 * Math.sin(startAngle * rad);
                const x2 = 100 + 100 * Math.cos(endAngle * rad);
                const y2 = 100 + 100 * Math.sin(endAngle * rad);
                
                return (
                  <path
                    key={idx}
                    d={`M 100 100 L ${x1} ${y1} A 100 100 0 0 1 ${x2} ${y2} Z`}
                    fill={sector.color === '#ffd700' ? 'url(#gold-grad)' : sector.color}
                    stroke="#121212"
                    strokeWidth="1.5"
                  />
                );
              })}
            </svg>

            {/* Slice Labels floating over the segments */}
            {SPIN_SECTORS.map((sector, idx) => {
              const angle = 360 / SPIN_SECTORS.length;
              const midAngle = idx * angle + angle / 2;
              
              // Positioning for text
              const radiusOffset = 62; // Distance from center
              const rad = Math.PI / 180;
              const x = 128 + radiusOffset * Math.cos(midAngle * rad);
              const y = 128 + radiusOffset * Math.sin(midAngle * rad);

              return (
                <div
                  key={idx}
                  style={{
                    left: `${x}px`,
                    top: `${y}px`,
                    transform: `translate(-50%, -50%) rotate(${midAngle + 90}deg)`,
                    color: sector.textColor
                  }}
                  className="absolute text-center font-display font-black text-xs pointer-events-none drop-shadow-md"
                >
                  <p className="tracking-tighter">{sector.coins}</p>
                  <p className="text-[7px] tracking-widest opacity-85 -mt-0.5">COINS</p>
                </div>
              );
            })}

            {/* Inner Gold Hub Ring */}
            <div className="absolute inset-20 rounded-full bg-dark-bg border-2 border-gold-400 flex items-center justify-center shadow-inner z-10">
              <div className="w-10 h-10 bg-gold-gradient rounded-full border border-black flex items-center justify-center">
                <Star size={16} className="text-black fill-black" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Spin Button and Cooldown displays */}
      <div className="w-full mt-2">
        {isOnCooldown ? (
          <div className="flex flex-col items-center bg-[#1c160c] border border-gold-400/10 rounded-xl p-3 text-center">
            <span className="text-[10px] uppercase font-bold text-gold-400 tracking-wider flex items-center gap-1.5 mb-1 animate-pulse">
              <Clock size={12} /> Cooldown Active
            </span>
            <p className="text-xl font-mono font-bold text-white tracking-widest">
              {cooldownTimeLeft}
            </p>
            <p className="text-[9px] text-white/40 mt-1">
              Check back tomorrow for another lucky spin!
            </p>
          </div>
        ) : (
          <button
            onClick={handleSpinClick}
            disabled={spinning}
            className={`w-full py-3.5 rounded-xl font-display font-bold text-sm tracking-wider uppercase transition-all shadow-lg ${
              spinning
                ? 'bg-gold-800 text-gold-400/60 cursor-not-allowed'
                : 'bg-gold-gradient text-black hover:scale-[1.02] active:scale-[0.98] shadow-gold-500/10 cursor-pointer'
            }`}
          >
            {spinning ? 'Good Luck! 🌀' : '⚡ SPIN NOW ⚡'}
          </button>
        )}
      </div>

      {/* Custom Celebration dialog after landing on reward */}
      <AnimatePresence>
        {showRewardModal !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-160 bg-black/90 flex items-center justify-center p-6 font-sans"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-sm bg-dark-card border border-gold-400/30 rounded-3xl p-6 shadow-2xl text-center relative overflow-hidden"
            >
              {/* Confetti simulation background lines */}
              <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#ffd700_1px,transparent_1px)] [background-size:12px_12px]" />
              
              <div className="w-16 h-16 bg-gold-400/15 text-gold-400 border border-gold-400/30 rounded-full mx-auto flex items-center justify-center mb-4 text-3xl animate-bounce">
                🎉
              </div>

              <h4 className="text-xl font-bold text-white font-display mb-1">
                Congratulations!
              </h4>
              <p className="text-xs text-white/50">
                You landed perfectly on the winning slot
              </p>

              {/* Massive coin display */}
              <div className="my-6 py-4 bg-[#161616] border border-white/5 rounded-2xl flex flex-col items-center justify-center">
                <span className="text-5xl font-mono font-black text-gold-gradient animate-coin-float">
                  +{showRewardModal}
                </span>
                <span className="text-[10px] text-gold-400 font-bold tracking-widest uppercase mt-1">
                  Virtual Coins Added
                </span>
                <span className="text-[9px] text-white/30 font-mono mt-0.5">
                  (Equivalent to ₹{(showRewardModal / 50).toFixed(2)})
                </span>
              </div>

              <p className="text-[10px] text-white/50 mb-6">
                Your coins have been deposited into your secure wallet via atomic ledger validation. Keep spinning daily!
              </p>

              <button
                onClick={() => {
                  setShowRewardModal(null);
                }}
                className="w-full py-3 rounded-xl bg-gold-gradient text-black font-display font-bold text-xs uppercase tracking-wider shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                Claim Coins & Continue
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
