/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, Clock, AlertTriangle, Play, HelpCircle, CheckCircle, 
  XCircle, Zap, ArrowRight, ShieldAlert, Award, Star 
} from 'lucide-react';
import { QuizQuestion } from '../types';
import { getRandomQuizSet } from '../data/questions';
import { useAdMob } from './AdMobSimulator';

interface QuizProps {
  onQuizCompleted: (score: number, coinsAwarded: number) => void;
  onExit: () => void;
}

export const QuizView: React.FC<QuizProps> = ({ onQuizCompleted, onExit }) => {
  const { showRewardedInterstitial } = useAdMob();
  
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15); // 15 seconds timer
  const [quizState, setQuizState] = useState<'lobby' | 'playing' | 'ad_break' | 'review'>('lobby');
  
  // Timer ref to manage clear/reset
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  const currentQuestion = questions[currentIndex];

  const COIN_PER_CORRECT = 10;
  const COMPLETION_BONUS = 50;

  // Initialize questions
  const startQuiz = () => {
    const set = getRandomQuizSet(10);
    setQuestions(set);
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setTimeLeft(15);
    setQuizState('playing');
  };

  // Timer tick logic
  useEffect(() => {
    if (quizState !== 'playing') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    if (timeLeft <= 0) {
      handleTimeOut();
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [quizState, timeLeft, currentIndex]);

  const handleTimeOut = () => {
    // Treat as incorrect, select index -1 to lock answers
    setSelectedOption(-1);
    
    // Automatically advance after a 2-second visual delay
    setTimeout(() => {
      advanceNext();
    }, 2000);
  };

  const handleOptionSelect = (idx: number) => {
    if (selectedOption !== null) return; // Prevent multiple clicks

    if (timerRef.current) clearInterval(timerRef.current);
    setSelectedOption(idx);

    if (idx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }

    // Automatically advance after a 2-second visual delay
    setTimeout(() => {
      advanceNext();
    }, 2000);
  };

  const advanceNext = () => {
    const nextIndex = currentIndex + 1;
    
    // Check if we need to show Ad breaks as per AdMob criteria:
    // Q5 (index 4) and Q10 (index 9) rewarded interstitial triggers!
    if (nextIndex === 5) {
      setQuizState('ad_break');
      showRewardedInterstitial(
        (rewardAmt) => {
          // Additional coin rewards from the interstitial!
          setScore((prev) => prev + 1); // Mock scoring index
        },
        () => {
          // Dismissed callback
          setCurrentIndex(nextIndex);
          setSelectedOption(null);
          setTimeLeft(15);
          setQuizState('playing');
        }
      );
      return;
    }

    if (nextIndex >= 10) {
      // Quiz complete! Show the final Ad break before navigating to Results page
      setQuizState('ad_break');
      showRewardedInterstitial(
        (rewardAmt) => {
          // Extra coin ad reward
        },
        () => {
          // Navigate to review summary
          setQuizState('review');
          
          // Secure calculation: 10 coins per correct + 50 completion bonus
          const finalScore = score;
          const coinsEarned = (finalScore * COIN_PER_CORRECT) + COMPLETION_BONUS;
          onQuizCompleted(finalScore, coinsEarned);
        }
      );
      return;
    }

    // Normal advance
    setCurrentIndex(nextIndex);
    setSelectedOption(null);
    setTimeLeft(15);
  };

  return (
    <div className="w-full max-w-2xl mx-auto font-sans">
      
      {/* Quiz Screen container */}
      <AnimatePresence mode="wait">
        
        {/* Lobby View */}
        {quizState === 'lobby' && (
          <motion.div
            key="lobby"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="p-6 sm:p-8 bg-dark-card border border-white/5 rounded-3xl text-center space-y-6 shadow-xl relative overflow-hidden"
          >
            {/* Background design lines */}
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffd700_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
            
            <div className="w-20 h-20 bg-gold-400/10 text-gold-400 rounded-full mx-auto flex items-center justify-center border border-gold-400/20 text-4xl animate-pulse">
              🧠
            </div>

            <div>
              <h3 className="text-2xl font-bold text-white font-display">
                Coinara Smart Quiz Module
              </h3>
              <p className="text-xs text-white/50 max-w-sm mx-auto mt-2 leading-relaxed">
                Test your knowledge in Tech, Block-chain, and Coinara. Answer <span className="text-gold-400 font-bold">10 questions</span> within 15 seconds each.
              </p>
            </div>

            {/* Economy details cards */}
            <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto text-left pt-2">
              <div className="p-3 bg-[#161616] border border-white/5 rounded-xl">
                <span className="text-[10px] text-white/40 block font-mono font-bold uppercase">Correct Answer</span>
                <span className="text-lg font-bold text-emerald-400 mt-1 block">+10 Coins</span>
              </div>
              <div className="p-3 bg-[#161616] border border-white/5 rounded-xl">
                <span className="text-[10px] text-white/40 block font-mono font-bold uppercase">Completion Bonus</span>
                <span className="text-lg font-bold text-gold-400 mt-1 block">+50 Coins</span>
              </div>
            </div>

            {/* Anti cheat info badge */}
            <div className="p-3.5 bg-gold-400/5 border border-gold-400/10 rounded-xl text-left flex items-start gap-2.5 max-w-md mx-auto">
              <ShieldAlert className="text-gold-400 shrink-0 mt-0.5" size={16} />
              <div className="text-[10px] text-white/60 leading-relaxed">
                <span className="text-gold-400 font-bold block">Anti-Cheat Enabled</span>
                Timer continues running. Leaving or reloading the quiz forfeits current completion rewards.
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={onExit}
                className="flex-1 py-3.5 rounded-xl border border-white/10 hover:bg-white/5 text-white/80 font-bold text-xs transition-all cursor-pointer"
              >
                Back to Dashboard
              </button>
              <button
                onClick={startQuiz}
                className="flex-1 py-3.5 rounded-xl bg-gold-gradient text-black font-display font-bold text-xs uppercase tracking-wider hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-gold-500/10 cursor-pointer"
              >
                ⚡ Start Quiz Play
              </button>
            </div>
          </motion.div>
        )}

        {/* Ad Break Waiting View */}
        {quizState === 'ad_break' && (
          <motion.div
            key="ad_break"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-8 bg-dark-card border border-white/5 rounded-3xl text-center space-y-4 shadow-xl"
          >
            <div className="w-12 h-12 border-2 border-gold-400 border-t-transparent rounded-full animate-spin mx-auto" />
            <h4 className="text-sm font-bold text-white font-display">
              Loading Rewarded Interstitial...
            </h4>
            <p className="text-xs text-white/50 max-w-xs mx-auto">
              AdMob sponsor ads generate coin rewards. Please wait a brief moment for the ad overlay.
            </p>
          </motion.div>
        )}

        {/* Playing View */}
        {quizState === 'playing' && currentQuestion && (
          <motion.div
            key="playing"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="p-5 sm:p-7 bg-dark-card border border-white/5 rounded-3xl space-y-6 shadow-xl relative"
          >
            {/* Progress bar and time */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 font-mono text-[11px]">
                <span className="text-gold-400 font-bold">QUESTION:</span>
                <span className="text-white font-bold">{currentIndex + 1} / 10</span>
              </div>
              
              {/* Countdown badge */}
              <div className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold flex items-center gap-1.5 ${
                timeLeft <= 5 
                  ? 'bg-rose-500/15 text-rose-400 border border-rose-500/20 animate-pulse' 
                  : 'bg-gold-400/10 text-gold-400 border border-gold-400/20'
              }`}>
                <Clock size={12} />
                <span>{timeLeft}s</span>
              </div>
            </div>

            {/* Graphic progress track */}
            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div 
                style={{ width: `${((currentIndex + 1) / 10) * 100}%` }}
                className="h-full bg-gold-gradient rounded-full transition-all duration-300"
              />
            </div>

            {/* Question Text */}
            <div className="py-4">
              <h3 className="text-base sm:text-lg font-bold text-white font-display leading-relaxed">
                {currentQuestion.question}
              </h3>
            </div>

            {/* Options List */}
            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options.map((option, idx) => {
                // Determine styling based on state
                let style = 'bg-white/[0.02] border-white/5 text-white/80 hover:bg-white/[0.05] hover:border-white/10';
                let icon = <HelpCircle size={14} className="opacity-40" />;

                if (selectedOption !== null) {
                  const isCorrect = idx === currentQuestion.correctIndex;
                  const isSelected = idx === selectedOption;

                  if (isCorrect) {
                    style = 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-bold';
                    icon = <CheckCircle size={14} className="text-emerald-400 shrink-0" />;
                  } else if (isSelected) {
                    style = 'bg-rose-500/10 border-rose-500/30 text-rose-400 font-bold';
                    icon = <XCircle size={14} className="text-rose-400 shrink-0" />;
                  } else {
                    style = 'bg-white/[0.01] border-white/5 text-white/40 pointer-events-none';
                    icon = <HelpCircle size={14} className="opacity-10" />;
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleOptionSelect(idx)}
                    disabled={selectedOption !== null}
                    className={`w-full text-left p-4 rounded-xl border flex items-center justify-between gap-3 text-xs transition-all ${style} ${
                      selectedOption === null ? 'cursor-pointer' : ''
                    }`}
                  >
                    <span>{option}</span>
                    {icon}
                  </button>
                );
              })}
            </div>

            {/* Timeout Banner warning if locked out */}
            {selectedOption === -1 && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl flex items-center gap-2"
              >
                <AlertTriangle size={14} />
                <span>Times up! Automatic transition to the next question.</span>
              </motion.div>
            )}

            {/* Cancel/Exit button */}
            <div className="pt-2 text-center">
              <button
                onClick={onExit}
                className="text-[10px] text-white/30 hover:text-rose-400 transition-colors"
              >
                Quit Quiz Session
              </button>
            </div>
          </motion.div>
        )}

        {/* Quiz Review View */}
        {quizState === 'review' && (
          <motion.div
            key="review"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="p-6 sm:p-8 bg-dark-card border border-white/5 rounded-3xl text-center space-y-6 shadow-xl relative overflow-hidden"
          >
            {/* Gold highlight circle */}
            <div className="absolute -top-12 -left-12 w-32 h-32 bg-gold-400/5 rounded-full blur-xl" />
            
            <div className="w-20 h-20 bg-gold-gradient text-black rounded-full mx-auto flex items-center justify-center shadow-lg shadow-gold-500/10">
              <Trophy size={36} />
            </div>

            <div>
              <h3 className="text-2xl font-bold text-white font-display">
                Quiz Played Completed!
              </h3>
              <p className="text-xs text-white/50 mt-1">
                Your knowledge has been authenticated and logged in our system.
              </p>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-[#141414] border border-white/5 rounded-2xl">
                <span className="text-[10px] text-white/40 block font-mono font-bold uppercase">Accuracy Score</span>
                <span className="text-2xl font-bold text-white mt-1 block font-display">
                  {score} / 10
                </span>
                <span className="text-[9px] text-white/30 mt-0.5 block">
                  ({(score * 10)}% Correct Answers)
                </span>
              </div>
              <div className="p-4 bg-[#141414] border border-white/5 rounded-2xl">
                <span className="text-[10px] text-white/40 block font-mono font-bold uppercase">Coins Reward Earned</span>
                <span className="text-2xl font-black text-gold-gradient mt-1 block">
                  +{((score * COIN_PER_CORRECT) + COMPLETION_BONUS)}
                </span>
                <span className="text-[9px] text-gold-400 font-bold mt-0.5 block">
                  (Includes +50 Bonus!)
                </span>
              </div>
            </div>

            <p className="text-[10px] text-white/40 max-w-sm mx-auto leading-normal">
              Redeem these coins inside the secure Wallet module for actual cash transfers directly to GPay, Paytm, or your UPI ID!
            </p>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={onExit}
                className="flex-1 py-3.5 rounded-xl border border-white/10 hover:bg-white/5 text-white/80 font-bold text-xs transition-all cursor-pointer"
              >
                Close & Return
              </button>
              <button
                onClick={startQuiz}
                className="flex-1 py-3.5 rounded-xl bg-gold-gradient text-black font-display font-bold text-xs uppercase tracking-wider hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
              >
                Play Quiz Again
              </button>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};
