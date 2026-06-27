/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, Award, Bell, Shield, Wallet, Play, User, LogOut, 
  Settings, Sparkles, Flame, Clock, Compass, HelpCircle, Key, 
  Mail, MessageSquare, ShieldAlert, CheckCircle2, UserCheck, ChevronRight
} from 'lucide-react';

import { UserProfile, Transaction, WithdrawalRequest, FCMNotification, SystemAnalytics } from './types';
import { auth, db, signInWithGoogle, logout } from './lib/firebase';
import { collection, doc, setDoc, getDoc, onSnapshot, query, where, orderBy } from 'firebase/firestore';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, onAuthStateChanged } from 'firebase/auth';
import { AdMobProvider, useAdMob, BannerAd } from './components/AdMobSimulator';
import { NotificationCenter, FloatingPushAlert } from './components/NotificationCenter';
import { SpinWheel } from './components/SpinWheel';
import { WalletView } from './components/WalletView';
import { QuizView } from './components/QuizView';
import { LeaderboardView } from './components/LeaderboardView';
import { ProfileView } from './components/ProfileView';
import { AdminPanel } from './components/AdminPanel';

// Initial preloaded database mock accounts
const PRELOADED_ACCOUNTS: UserProfile[] = [
  {
    uid: 'user-admin',
    username: 'Admin_Manager',
    email: 'admin@coinara.com',
    avatarUrl: '🦉',
    coins: 75000,
    rank: 'Diamond',
    referralCode: 'ADM999',
    referredBy: '',
    createdAt: new Date('2026-01-01').toISOString(),
    lastSpinTime: 0,
    lastDailyRewardTime: 0,
    isBlocked: false,
    isAdmin: true
  },
  {
    uid: 'user-standard',
    username: 'Alex_Gamer',
    email: 'user@coinara.com',
    avatarUrl: '🦁',
    coins: 1250,
    rank: 'Beginner',
    referralCode: 'GMR777',
    referredBy: '',
    createdAt: new Date('2026-06-01').toISOString(),
    lastSpinTime: 0,
    lastDailyRewardTime: 0,
    isBlocked: false,
    isAdmin: false
  }
];

// Initial preloaded notifications
const PRELOADED_NOTIFICATIONS: FCMNotification[] = [
  {
    id: 'notif-1',
    title: 'Welcome to Coinara!',
    body: 'Start completing quizzes, lucky spins, and claiming daily bonus rewards to collect virtual gold coins.',
    timestamp: Date.now() - 1000 * 60 * 60 * 2, // 2 hours ago
    type: 'general',
    read: false
  },
  {
    id: 'notif-2',
    title: 'Lucky Spin Available',
    body: 'Your 24-hour Lucky Spin cooldown has cleared. Spin the dynamic wheel to win up to 200 coins!',
    timestamp: Date.now() - 1000 * 60 * 60, // 1 hour ago
    type: 'spin_ready',
    read: false
  }
];

function CoinaraAppContent() {
  const { showRewarded, showInterstitial, incrementScreenChanges } = useAdMob();

  // State
  const [activeUser, setActiveUser] = useState<UserProfile | null>(null);
  const [usersDb, setUsersDb] = useState<UserProfile[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [notifications, setNotifications] = useState<FCMNotification[]>([]);
  
  // UI states
  const [authView, setAuthView] = useState<'splash' | 'login' | 'register' | 'forgot' | 'dashboard'>('splash');
  const [dashboardView, setDashboardView] = useState<'home' | 'quiz' | 'spin' | 'wallet' | 'leaderboard' | 'profile' | 'admin'>('home');
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [toastNotif, setToastNotif] = useState<FCMNotification | null>(null);

  // Form states
  const [loginEmail, setLoginEmail] = useState('user@coinara.com');
  const [loginPassword, setLoginPassword] = useState('password123');
  const [registerUsername, setRegisterUsername] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Daily Reward Timer Cooler
  const [dailyCooldownLeft, setDailyCooldownLeft] = useState('');
  const [canClaimDaily, setCanClaimDaily] = useState(true);

  // Load and seed DB on mount
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const snap = await getDoc(doc(db, 'users', user.uid));
          if (snap.exists()) {
            setActiveUser(snap.data() as UserProfile);
            setAuthView('dashboard');
          } else {
            setActiveUser(null);
            setAuthView('login');
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
          setActiveUser(null);
          setAuthView('login');
        }
      } else {
        setActiveUser(null);
        setAuthView('splash');
        setTimeout(() => setAuthView('login'), 2200);
      }
    });

    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!activeUser) return;
    
    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      setUsersDb(snap.docs.map(d => d.data() as UserProfile));
    });

    let qTxs = collection(db, 'transactions') as any;
    let qW = collection(db, 'withdrawals') as any;
    let qN = collection(db, 'notifications') as any;
    
    if (!activeUser.isAdmin) {
       qTxs = query(collection(db, 'transactions'), where('userId', '==', activeUser.uid));
       qW = query(collection(db, 'withdrawals'), where('userId', '==', activeUser.uid));
       qN = query(collection(db, 'notifications'), where('userId', 'in', ['all', activeUser.uid]));
    }

    const unsubTxs = onSnapshot(qTxs, (snap: any) => {
      setTransactions(snap.docs.map((d: any) => d.data() as Transaction).sort((a: any, b: any)=>b.timestamp - a.timestamp));
    });
    const unsubW = onSnapshot(qW, (snap: any) => {
      setWithdrawals(snap.docs.map((d: any) => d.data() as WithdrawalRequest).sort((a: any, b: any)=>b.timestamp - a.timestamp));
    });
    const unsubN = onSnapshot(qN, (snap: any) => {
      setNotifications(snap.docs.map((d: any) => d.data() as FCMNotification).sort((a: any, b: any)=>b.timestamp - a.timestamp));
    });

    return () => {
      unsubUsers(); unsubTxs(); unsubW(); unsubN();
    };
  }, [activeUser?.uid, activeUser?.isAdmin]);

  useEffect(() => {
    if (activeUser && usersDb.length) {
      const match = usersDb.find(u => u.uid === activeUser.uid);
      if (match) setActiveUser(match);
    }
  }, [usersDb]);

  // Sync DB state helper
  const syncDatabaseState = async (updatedUsers: UserProfile[], updatedTxs?: Transaction[], updatedWithdrawals?: WithdrawalRequest[], updatedNotifs?: FCMNotification[]) => {
    // Write diffs to Firestore
    updatedUsers.forEach(u => {
      const old = usersDb.find(o => o.uid === u.uid);
      if (!old || JSON.stringify(old) !== JSON.stringify(u)) setDoc(doc(db, 'users', u.uid), u);
    });
    if (updatedTxs) {
      updatedTxs.forEach(t => {
        const old = transactions.find(o => o.id === t.id);
        if (!old || JSON.stringify(old) !== JSON.stringify(t)) setDoc(doc(db, 'transactions', t.id), t);
      });
    }
    if (updatedWithdrawals) {
      updatedWithdrawals.forEach(w => {
        const old = withdrawals.find(o => o.id === w.id);
        if (!old || JSON.stringify(old) !== JSON.stringify(w)) setDoc(doc(db, 'withdrawals', w.id), w);
      });
    }
    if (updatedNotifs) {
      updatedNotifs.forEach(n => {
        const old = notifications.find(o => o.id === n.id);
        if (!old || JSON.stringify(old) !== JSON.stringify(n)) setDoc(doc(db, 'notifications', n.id), n);
      });
    }
    
    // UI optimistic updates
    setUsersDb(updatedUsers);
    if (updatedTxs) setTransactions(updatedTxs);
    if (updatedWithdrawals) setWithdrawals(updatedWithdrawals);
    if (updatedNotifs) setNotifications(updatedNotifs);
  };

  // Daily Reward Timer Cooler ticking
  useEffect(() => {
    if (!activeUser) return;
    
    const updateTimer = () => {
      const now = Date.now();
      const elapsed = now - activeUser.lastDailyRewardTime;
      const COOLDOWN = 24 * 60 * 60 * 1000;

      if (activeUser.lastDailyRewardTime > 0 && elapsed < COOLDOWN) {
        setCanClaimDaily(false);
        const remaining = COOLDOWN - elapsed;
        const hrs = Math.floor(remaining / (1000 * 60 * 60));
        const mins = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((remaining % (1000 * 60)) / 1000);
        setDailyCooldownLeft(
          `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
        );
      } else {
        setCanClaimDaily(true);
        setDailyCooldownLeft('');
      }
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [activeUser]);

  // Auth: Email Login
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (!loginEmail.trim() || !loginPassword.trim()) {
      setAuthError('Please fill in your login credentials.');
      return;
    }
    setAuthLoading(true);
    try {
      await signInWithEmailAndPassword(auth, loginEmail.trim(), loginPassword.trim());
      setAuthSuccess('Sign in successful! Entering dashboard...');
      setTimeout(() => {
        setAuthView('dashboard');
        setDashboardView('home');
      }, 800);
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Auth: Register account
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (!registerUsername.trim() || !registerEmail.trim() || !registerPassword.trim()) {
      setAuthError('Please fill out all registration fields.');
      return;
    }
    if (registerPassword.length < 6) {
      setAuthError('Password must contain at least 6 characters.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await createUserWithEmailAndPassword(auth, registerEmail.trim(), registerPassword.trim());
      const uniqueUid = res.user.uid;
      const refCode = `COI${Math.floor(100 + Math.random() * 900)}${registerUsername.substring(0, 3).toUpperCase()}`;
      
      const newUser: UserProfile = {
        uid: uniqueUid,
        username: registerUsername.trim(),
        email: registerEmail.toLowerCase().trim(),
        avatarUrl: '🦁',
        coins: 0,
        rank: 'Beginner',
        referralCode: refCode,
        referredBy: '',
        createdAt: new Date().toISOString(),
        lastSpinTime: 0,
        lastDailyRewardTime: 0,
        isBlocked: false
      };
      
      await setDoc(doc(db, 'users', uniqueUid), newUser);
      setAuthSuccess('Registration complete! Launching Premium Dashboard...');
      setTimeout(() => {
        setAuthView('dashboard');
        setDashboardView('home');
      }, 1000);
    } catch (err: any) {
      setAuthError(err.message || 'Registration failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Auth: Continue with Google simulation
  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthSuccess('');
    setAuthLoading(true);
    try {
      const user = await signInWithGoogle();
      const userSnap = await getDoc(doc(db, 'users', user.uid));
      
      if (!userSnap.exists()) {
         const refCode = `GGL${Math.floor(100 + Math.random() * 900)}${user.displayName?.substring(0, 3).toUpperCase() || 'USR'}`;
         const newUser: UserProfile = {
            uid: user.uid,
            username: user.displayName || 'Google_User',
            email: user.email || '',
            avatarUrl: '🦉',
            coins: 100,
            rank: 'Beginner',
            referralCode: refCode,
            referredBy: '',
            createdAt: new Date().toISOString(),
            lastSpinTime: 0,
            lastDailyRewardTime: 0,
            isBlocked: false
         };
         await setDoc(doc(db, 'users', user.uid), newUser);
      } else {
         const existing = userSnap.data() as UserProfile;
         if (existing.isBlocked) {
            setAuthError('Your Google account is suspended due to violations.');
            setAuthLoading(false);
            return;
         }
      }
      setAuthSuccess('Google Account linked successfully!');
      setTimeout(() => {
        setAuthView('dashboard');
        setDashboardView('home');
      }, 1000);
    } catch (err: any) {
      setAuthError(err.message || 'Google sign in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Auth: Forgot Password simulated resets
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    if (!forgotEmail.trim()) {
      setAuthError('Please enter your email target address.');
      return;
    }
    setAuthLoading(true);
    try {
      await sendPasswordResetEmail(auth, forgotEmail.trim());
      setAuthSuccess('Password reset link successfully dispatched. Check your email inbox shortly.');
      setForgotEmail('');
    } catch (err: any) {
      setAuthError(err.message || 'Failed to send reset email.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Auth: Logout secure session
  const handleLogout = async () => {
    try {
      await logout();
      setActiveUser(null);
      setAuthView('login');
      setDashboardView('home');
    } catch(e) {
      console.error(e);
    }
  };

  // Profile Action: Change avatar
  const handleAvatarChanged = (avatar: string) => {
    if (!activeUser) return;
    const nextDb = usersDb.map(u => u.uid === activeUser.uid ? { ...u, avatarUrl: avatar } : u);
    syncDatabaseState(nextDb);
  };

  // Profile Action: Friend Referral applied
  const handleReferralApplied = (code: string): { success: boolean; message: string } => {
    if (!activeUser) return { success: false, message: 'Not authenticated.' };

    const cleanCode = code.trim().toUpperCase();

    // 1. Cannot refer yourself
    if (cleanCode === activeUser.referralCode) {
      return { success: false, message: 'You cannot enter your own referral code.' };
    }

    // 2. Find inviter
    const inviter = usersDb.find(u => u.referralCode === cleanCode);
    if (!inviter) {
      return { success: false, message: 'Invalid referral code. Account not found.' };
    }

    // 3. Update both balances (+100 Coins each as per PRD)
    const nextUsers = usersDb.map(u => {
      if (u.uid === activeUser.uid) {
        return { 
          ...u, 
          coins: u.coins + 100, 
          referredBy: cleanCode 
        };
      }
      if (u.uid === inviter.uid) {
        return { 
          ...u, 
          coins: u.coins + 100 
        };
      }
      return u;
    });

    // Create transactional records
    const txUser: Transaction = {
      id: `tx-${Date.now()}-ref-u`,
      userId: activeUser.uid,
      amount: 100,
      type: 'referral',
      status: 'completed',
      timestamp: Date.now(),
      description: `Referral code ${cleanCode} applied`
    };

    const txInviter: Transaction = {
      id: `tx-${Date.now()}-ref-i`,
      userId: inviter.uid,
      amount: 100,
      type: 'referral',
      status: 'completed',
      timestamp: Date.now(),
      description: `Friend registered with your referral`
    };

    const nextTxs = [txUser, txInviter, ...transactions];
    syncDatabaseState(nextUsers, nextTxs);

    return { success: true, message: 'Referral code applied! You and your friend earned +100 Coins!' };
  };

  // Activity: Daily reward claim action
  const handleClaimDailyReward = () => {
    if (!activeUser || !canClaimDaily) return;

    const claimAmt = 100; // 100 coins as per PRD
    const nextUsers = usersDb.map(u => {
      if (u.uid === activeUser.uid) {
        return {
          ...u,
          coins: u.coins + claimAmt,
          lastDailyRewardTime: Date.now()
        };
      }
      return u;
    });

    const newTx: Transaction = {
      id: `tx-${Date.now()}-daily`,
      userId: activeUser.uid,
      amount: claimAmt,
      type: 'daily',
      status: 'completed',
      timestamp: Date.now(),
      description: 'Daily Reward claimed successfully'
    };

    const nextTxs = [newTx, ...transactions];
    syncDatabaseState(nextUsers, nextTxs);

    // Push local success toast
    triggerFCMToast('Claim successful! 🎉', 'You collected your daily 100 coins bonus.');
  };

  // Activity: Rewarded video ad completed
  const handleWatchRewardedAd = () => {
    if (!activeUser) return;
    
    showRewarded((coinsAwarded) => {
      // Award callback
      const nextUsers = usersDb.map(u => {
        if (u.uid === activeUser.uid) {
          return {
            ...u,
            coins: u.coins + coinsAwarded
          };
        }
        return u;
      });

      const newTx: Transaction = {
        id: `tx-${Date.now()}-ad`,
        userId: activeUser.uid,
        amount: coinsAwarded,
        type: 'ad',
        status: 'completed',
        timestamp: Date.now(),
        description: 'Rewarded video ad reward'
      };

      const nextTxs = [newTx, ...transactions];
      syncDatabaseState(nextUsers, nextTxs);
      
      triggerFCMToast('Ad reward unlocked! 💰', `You watched a sponsor video and earned +50 Coins.`);
    });
  };

  // Activity: Quiz completed
  const handleQuizCompleted = (accuracyScore: number, coinsAwarded: number) => {
    if (!activeUser) return;

    const nextUsers = usersDb.map(u => {
      if (u.uid === activeUser.uid) {
        return {
          ...u,
          coins: u.coins + coinsAwarded,
          rank: getEvaluatedRank(u.coins + coinsAwarded)
        };
      }
      return u;
    });

    const newTx: Transaction = {
      id: `tx-${Date.now()}-quiz`,
      userId: activeUser.uid,
      amount: coinsAwarded,
      type: 'quiz',
      status: 'completed',
      timestamp: Date.now(),
      description: `Quiz Completed (Score: ${accuracyScore}/10)`
    };

    const nextTxs = [newTx, ...transactions];
    syncDatabaseState(nextUsers, nextTxs);
  };

  // Activity: Lucky spin wheel completed
  const handleSpinCompleted = (coinsAwarded: number) => {
    if (!activeUser) return;

    const nextUsers = usersDb.map(u => {
      if (u.uid === activeUser.uid) {
        return {
          ...u,
          coins: u.coins + coinsAwarded,
          lastSpinTime: Date.now()
        };
      }
      return u;
    });

    const newTx: Transaction = {
      id: `tx-${Date.now()}-spin`,
      userId: activeUser.uid,
      amount: coinsAwarded,
      type: 'spin',
      status: 'completed',
      timestamp: Date.now(),
      description: `Won ${coinsAwarded} Coins on Lucky Spin`
    };

    const nextTxs = [newTx, ...transactions];
    syncDatabaseState(nextUsers, nextTxs);
  };

  // Activity: Withdrawal requested
  const handleWithdrawalRequested = (amountCoins: number, paymentMethod: 'UPI' | 'GPay' | 'Paytm', upiId: string): { success: boolean; message: string } => {
    if (!activeUser) return { success: false, message: 'Authorization error.' };

    const inrValue = amountCoins / 50;

    // Deduct coins first from active account
    const nextUsers = usersDb.map(u => {
      if (u.uid === activeUser.uid) {
        return { ...u, coins: u.coins - amountCoins };
      }
      return u;
    });

    // Create a request
    const newReq: WithdrawalRequest = {
      id: `withdraw-${Date.now()}`,
      userId: activeUser.uid,
      username: activeUser.username,
      amountCoins,
      amountINR: inrValue,
      paymentMethod,
      upiId,
      status: 'pending',
      timestamp: Date.now()
    };

    // Log transaction as pending payout deduction
    const newTx: Transaction = {
      id: `tx-${Date.now()}-withdraw`,
      userId: activeUser.uid,
      amount: amountCoins,
      type: 'withdrawal',
      status: 'pending',
      timestamp: Date.now(),
      description: `Cashout to ${paymentMethod} (${upiId})`
    };

    const nextTxs = [newTx, ...transactions];
    const nextWithdrawals = [newReq, ...withdrawals];

    syncDatabaseState(nextUsers, nextTxs, nextWithdrawals);

    // Broadcast automated notification of request
    const pushMsg: FCMNotification = {
      id: `notif-${Date.now()}`,
      title: 'Cashout Request Submitted',
      body: `Your request for ₹${inrValue} is queued. Administrators are auditing your quiz and spin histories.`,
      timestamp: Date.now(),
      type: 'withdrawal_update',
      read: false
    };

    const nextNotifs = [pushMsg, ...notifications];
    syncDatabaseState(nextUsers, nextTxs, nextWithdrawals, nextNotifs);
    triggerFCMToast('Withdrawal Received', `Your ₹${inrValue} cashout request is pending review.`);

    return { success: true, message: 'Request submitted successfully! Coins have been put in escrow.' };
  };

  // Helper evaluator ranks
  const getEvaluatedRank = (coins: number): string => {
    if (coins >= 35000) return 'Diamond';
    if (coins >= 20000) return 'Platinum';
    if (coins >= 10000) return 'Gold';
    if (coins >= 5000) return 'Silver';
    if (coins >= 2000) return 'Bronze';
    return 'Beginner';
  };

  // FCM actions
  const triggerFCMToast = (title: string, body: string) => {
    const alert: FCMNotification = {
      id: `notif-${Date.now()}-toast`,
      title,
      body,
      timestamp: Date.now(),
      type: 'general',
      read: false
    };
    setToastNotif(alert);
  };

  // Admin Actions: Update user coins
  const handleUpdateUserCoins = (uid: string, coinDelta: number) => {
    const nextUsers = usersDb.map(u => {
      if (u.uid === uid) {
        return {
          ...u,
          coins: Math.max(u.coins + coinDelta, 0),
          rank: getEvaluatedRank(Math.max(u.coins + coinDelta, 0))
        };
      }
      return u;
    });

    const targetUser = usersDb.find(u => u.uid === uid);
    if (!targetUser) return;

    const newTx: Transaction = {
      id: `tx-${Date.now()}-admin-adjust`,
      userId: uid,
      amount: Math.abs(coinDelta),
      type: 'admin_adjustment',
      status: 'completed',
      timestamp: Date.now(),
      description: coinDelta > 0 
        ? `Administrator added ${coinDelta} coins` 
        : `Administrator deducted ${Math.abs(coinDelta)} coins`
    };

    const nextTxs = [newTx, ...transactions];
    syncDatabaseState(nextUsers, nextTxs);
  };

  // Admin Actions: Toggle Block status
  const handleToggleBlockUser = (uid: string) => {
    const nextUsers = usersDb.map(u => {
      if (u.uid === uid) {
        return { ...u, isBlocked: !u.isBlocked };
      }
      return u;
    });

    syncDatabaseState(nextUsers);

    // If they block themselves, log them out
    if (activeUser && activeUser.uid === uid) {
      handleLogout();
    }
  };

  // Admin Actions: Approve Withdrawal claim
  const handleApproveWithdrawal = (id: string) => {
    const req = withdrawals.find(w => w.id === id);
    if (!req) return;

    // Mark withdrawal request as completed
    const nextWithdrawals = withdrawals.map(w => w.id === id ? { ...w, status: 'completed' as const } : w);

    // Mark ledger transaction as completed
    const nextTxs = transactions.map(tx => {
      if (tx.userId === req.userId && tx.type === 'withdrawal' && tx.status === 'pending') {
        return { ...tx, status: 'completed' as const };
      }
      return tx;
    });

    syncDatabaseState(usersDb, nextTxs, nextWithdrawals);

    // Send push alert
    const notif: FCMNotification = {
      id: `notif-${Date.now()}`,
      title: 'Withdrawal Approved! 💸',
      body: `Your payment of ₹${req.amountINR} has been routed to your payment gateway target: ${req.upiId}.`,
      timestamp: Date.now(),
      type: 'withdrawal_update',
      read: false
    };

    const nextNotifs = [notif, ...notifications];
    syncDatabaseState(usersDb, nextTxs, nextWithdrawals, nextNotifs);

    // Trigger FCM floating toast
    triggerFCMToast('Withdrawal Paid out!', `₹${req.amountINR} has been successfully sent to ${req.username}.`);
  };

  // Admin Actions: Reject Withdrawal claim (Refunds coins!)
  const handleRejectWithdrawal = (id: string) => {
    const req = withdrawals.find(w => w.id === id);
    if (!req) return;

    // Mark withdrawal request as rejected
    const nextWithdrawals = withdrawals.map(w => w.id === id ? { ...w, status: 'rejected' as const } : w);

    // Refund coins back to user profile
    const nextUsers = usersDb.map(u => {
      if (u.uid === req.userId) {
        return { ...u, coins: u.coins + req.amountCoins };
      }
      return u;
    });

    // Mark ledger transaction as rejected
    const nextTxs = transactions.map(tx => {
      if (tx.userId === req.userId && tx.type === 'withdrawal' && tx.status === 'pending') {
        return { ...tx, status: 'rejected' as const };
      }
      return tx;
    });

    // Create a transaction showing the refund
    const refundTx: Transaction = {
      id: `tx-${Date.now()}-refund`,
      userId: req.userId,
      amount: req.amountCoins,
      type: 'admin_adjustment',
      status: 'completed',
      timestamp: Date.now(),
      description: `Escrow refund: Cashout claim rejected`
    };

    const updatedTxs = [refundTx, ...nextTxs];
    syncDatabaseState(nextUsers, updatedTxs, nextWithdrawals);

    // Send push alert
    const notif: FCMNotification = {
      id: `notif-${Date.now()}`,
      title: 'Withdrawal Rejected ❌',
      body: `Your withdrawal of ₹${req.amountINR} was declined. Coins have been credited back to your wallet.`,
      timestamp: Date.now(),
      type: 'withdrawal_update',
      read: false
    };

    const nextNotifs = [notif, ...notifications];
    syncDatabaseState(nextUsers, updatedTxs, nextWithdrawals, nextNotifs);

    triggerFCMToast('Withdrawal Declined', `Escrow coins have been refunded back to ${req.username}'s wallet.`);
  };

  // Admin Actions: Broadcast FCM Bulletins
  const handleBroadcastNotification = (title: string, body: string, type: FCMNotification['type']) => {
    const newAlert: FCMNotification = {
      id: `notif-${Date.now()}`,
      title,
      body,
      timestamp: Date.now(),
      type,
      read: false
    };

    const nextNotifs = [newAlert, ...notifications];
    syncDatabaseState(usersDb, undefined, undefined, nextNotifs);

    // Trigger drop-down toast instantly
    setToastNotif(newAlert);
  };

  // General Notification Helpers
  const handleMarkNotifRead = (id: string) => {
    const nextNotifs = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    syncDatabaseState(usersDb, undefined, undefined, nextNotifs);
  };

  const handleMarkAllNotifsRead = () => {
    const nextNotifs = notifications.map(n => ({ ...n, read: true }));
    syncDatabaseState(usersDb, undefined, undefined, nextNotifs);
  };

  const handleClearNotifications = () => {
    syncDatabaseState(usersDb, undefined, undefined, []);
  };

  // System analytics compilation
  const systemAnalytics: SystemAnalytics = {
    totalUsers: usersDb.length,
    totalCoins: usersDb.reduce((sum, u) => sum + u.coins, 0),
    totalWithdrawalsINR: withdrawals
      .filter(w => w.status === 'completed')
      .reduce((sum, w) => sum + w.amountINR, 0),
    adImpressions: parseInt(localStorage.getItem('coinara_ad_impressions') || '12', 10),
    activeQuizzesCompleted: transactions.filter(t => t.type === 'quiz').length,
    totalSpinsDone: transactions.filter(t => t.type === 'spin').length
  };

  const unreadNotifCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-dark-bg text-white relative font-sans overflow-x-hidden pb-24 md:pb-8">
      
      {/* Absolute Header Overlay Toast alerts */}
      <FloatingPushAlert 
        notification={toastNotif} 
        onClose={() => setToastNotif(null)} 
      />

      <AnimatePresence mode="wait">
        
        {/* Splash View Layout (Milestone 1) */}
        {authView === 'splash' && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-500 bg-[#0c0c0c] flex flex-col items-center justify-center p-6 font-sans select-none"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              className="text-center space-y-6"
            >
              {/* Spinning coin logo wrapper */}
              <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-gold-400 opacity-25 animate-ping-slow" />
                <motion.div 
                  animate={{ rotateY: 360 }}
                  transition={{ repeat: Infinity, duration: 2.2, ease: 'linear' }}
                  className="w-20 h-20 bg-gold-gradient rounded-full border-2 border-white flex items-center justify-center shadow-[0_0_30px_rgba(255,215,0,0.3)]"
                >
                  <span className="text-4xl text-black font-display font-black filter drop-shadow">C</span>
                </motion.div>
              </div>

              <div>
                <h1 className="text-4xl font-black tracking-tight text-gold-gradient font-display uppercase">
                  Coinara
                </h1>
                <p className="text-[10px] uppercase tracking-widest font-mono text-gold-400 mt-1">
                  Gamified Rewards Platform
                </p>
              </div>

              <div className="w-40 h-1 bg-white/5 mx-auto rounded-full overflow-hidden border border-white/5">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 1.8, ease: 'easeInOut' }}
                  className="h-full bg-gold-gradient rounded-full"
                />
              </div>

              <span className="text-[9px] font-mono text-white/30 block">
                Loading Secure Ledger Ecosystem...
              </span>
            </motion.div>
          </motion.div>
        )}

        {/* Login Screen (Milestone 2) */}
        {authView === 'login' && (
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex items-center justify-center p-4 sm:p-6"
          >
            <div className="w-full max-w-sm p-6 sm:p-8 bg-dark-card border border-white/5 rounded-3xl shadow-2xl relative space-y-6">
              
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gold-gradient rounded-t-3xl" />

              <div className="text-center space-y-2">
                <div className="w-14 h-14 bg-gold-400/10 border border-gold-400/30 text-gold-400 rounded-2xl mx-auto flex items-center justify-center text-2xl font-bold animate-coin-float">
                  🪙
                </div>
                <h2 className="text-xl font-bold text-white font-display">
                  Welcome to Coinara v2.0
                </h2>
                <p className="text-xs text-white/40">
                  Authenticate your credentials to enter the arena
                </p>
              </div>

              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div>
                  <label className="text-[10px] text-white/40 font-mono font-bold uppercase block mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@coinara.com or user@coinara.com"
                    className="w-full bg-[#161616] border border-white/5 rounded-xl py-3 px-4 text-xs font-semibold text-white focus:outline-none focus:border-gold-400/30 font-mono"
                    required
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1.5">
                    <label className="text-[10px] text-white/40 font-mono font-bold uppercase">
                      Security Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setAuthView('forgot')}
                      className="text-[9px] text-gold-400 font-bold hover:underline"
                    >
                      Forgot?
                    </button>
                  </div>
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="password123 or admin123"
                    className="w-full bg-[#161616] border border-white/5 rounded-xl py-3 px-4 text-xs font-semibold text-white focus:outline-none focus:border-gold-400/30"
                    required
                  />
                </div>

                {authError && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] rounded-xl flex items-start gap-1.5">
                    <ShieldAlert size={14} className="shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                {authSuccess && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] rounded-xl">
                    {authSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3.5 rounded-xl bg-gold-gradient text-black font-display font-bold text-xs uppercase tracking-wider hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer shadow-lg shadow-gold-500/5 mt-2 flex items-center justify-center"
                >
                  {authLoading ? (
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  ) : (
                    'Secure Sign In'
                  )}
                </button>
              </form>

              {/* Federated Login option */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-2">
                  <div className="h-[1px] bg-white/5 flex-1" />
                  <span className="text-[9px] text-white/30 font-mono uppercase shrink-0">Or continue with</span>
                  <div className="h-[1px] bg-white/5 flex-1" />
                </div>

                <button
                  onClick={handleGoogleSignIn}
                  disabled={authLoading}
                  className="w-full py-3 rounded-xl bg-[#181818] border border-white/5 text-white hover:bg-white/[0.02] active:scale-[0.98] text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.529-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.245-3.125C18.435 1.745 15.62 0 12.24 0 5.58 0 0 5.37 0 12s5.58 12 12.24 12c6.96 0 11.57-4.83 11.57-11.79 0-.795-.085-1.4-.185-1.925H12.24z"/>
                  </svg>
                  Sign In with Google Account
                </button>
              </div>

              {/* Toggles */}
              <div className="text-center text-[11px] text-white/40 pt-2">
                New to the platform?{' '}
                <button
                  onClick={() => setAuthView('register')}
                  className="text-gold-400 font-bold hover:underline"
                >
                  Register Here
                </button>
              </div>

            </div>
          </motion.div>
        )}

        {/* Register Screen (Milestone 2) */}
        {authView === 'register' && (
          <motion.div
            key="register"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex items-center justify-center p-4"
          >
            <div className="w-full max-w-sm p-6 sm:p-8 bg-dark-card border border-white/5 rounded-3xl shadow-2xl relative space-y-6">
              
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gold-gradient rounded-t-3xl" />

              <div className="text-center space-y-1">
                <h2 className="text-xl font-bold text-white font-display">
                  Create rewards Account
                </h2>
                <p className="text-xs text-white/40">
                  Register on Coinara and receive generated invite credentials
                </p>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="text-[10px] text-white/40 font-mono font-bold uppercase block mb-1.5">
                    Choose Username
                  </label>
                  <input
                    type="text"
                    value={registerUsername}
                    onChange={(e) => setRegisterUsername(e.target.value)}
                    placeholder="e.g. Gamer_Alex"
                    className="w-full bg-[#161616] border border-white/5 rounded-xl py-3 px-4 text-xs font-semibold text-white focus:outline-none focus:border-gold-400/30"
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] text-white/40 font-mono font-bold uppercase block mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    placeholder="yourname@gmail.com"
                    className="w-full bg-[#161616] border border-white/5 rounded-xl py-3 px-4 text-xs font-semibold text-white focus:outline-none focus:border-gold-400/30 font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] text-white/40 font-mono font-bold uppercase block mb-1.5">
                    Define Password (min 6 characters)
                  </label>
                  <input
                    type="password"
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    placeholder="password123"
                    className="w-full bg-[#161616] border border-white/5 rounded-xl py-3 px-4 text-xs font-semibold text-white focus:outline-none focus:border-gold-400/30"
                    required
                  />
                </div>

                {authError && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] rounded-xl">
                    {authError}
                  </div>
                )}

                {authSuccess && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] rounded-xl">
                    {authSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3.5 rounded-xl bg-gold-gradient text-black font-display font-bold text-xs uppercase tracking-wider hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer shadow-lg mt-2 flex items-center justify-center"
                >
                  {authLoading ? (
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  ) : (
                    'Register Secure Account'
                  )}
                </button>
              </form>

              <div className="text-center text-[11px] text-white/40">
                Already registered?{' '}
                <button
                  onClick={() => setAuthView('login')}
                  className="text-gold-400 font-bold hover:underline"
                >
                  Sign In
                </button>
              </div>

            </div>
          </motion.div>
        )}

        {/* Forgot Password View */}
        {authView === 'forgot' && (
          <motion.div
            key="forgot"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex items-center justify-center p-4"
          >
            <div className="w-full max-w-sm p-6 sm:p-8 bg-dark-card border border-white/5 rounded-3xl shadow-2xl relative space-y-6">
              
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gold-gradient rounded-t-3xl" />

              <div className="text-center space-y-1">
                <h2 className="text-xl font-bold text-white font-display">
                  Reset Password Target
                </h2>
                <p className="text-xs text-white/40">
                  Input your account email to dispatch a simulated reset link
                </p>
              </div>

              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label className="text-[10px] text-white/40 font-mono font-bold uppercase block mb-1.5">
                    Registered Email Address
                  </label>
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="user@coinara.com"
                    className="w-full bg-[#161616] border border-white/5 rounded-xl py-3 px-4 text-xs font-semibold text-white focus:outline-none focus:border-gold-400/30 font-mono"
                    required
                  />
                </div>

                {authError && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] rounded-xl">
                    {authError}
                  </div>
                )}

                {authSuccess && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] rounded-xl">
                    {authSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3.5 rounded-xl bg-gold-gradient text-black font-display font-bold text-xs uppercase tracking-wider hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer shadow-lg"
                >
                  Send Reset Link
                </button>
              </form>

              <div className="text-center">
                <button
                  onClick={() => setAuthView('login')}
                  className="text-xs text-gold-400 hover:underline font-bold"
                >
                  Return to Sign In page
                </button>
              </div>

            </div>
          </motion.div>
        )}

        {/* Dashboard Core Application Views (Milestones 4+) */}
        {authView === 'dashboard' && activeUser && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            {/* Top Navigation Header bar */}
            <header className="sticky top-0 z-100 bg-[#0c0c0c] border-b border-white/5 backdrop-blur-md px-4 sm:px-6 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gold-gradient text-black font-display font-black flex items-center justify-center shadow-lg shadow-gold-500/10 shrink-0">
                  C
                </div>
                <div>
                  <h1 className="text-sm font-black font-display tracking-tight text-white uppercase sm:text-base">
                    Coinara
                  </h1>
                  <span className="text-[7px] text-gold-400 tracking-widest font-mono uppercase block -mt-1 sm:text-[8px]">
                    Rewards v2.0
                  </span>
                </div>
              </div>

              {/* Action hubs */}
              <div className="flex items-center gap-3">
                
                {/* Admin quick toggle indicator */}
                {activeUser.isAdmin && (
                  <button
                    onClick={() => {
                      setDashboardView('admin');
                      incrementScreenChanges();
                    }}
                    className={`px-2 py-1 rounded text-[8px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer ${
                      dashboardView === 'admin' 
                        ? 'bg-rose-600 text-white shadow-lg' 
                        : 'bg-rose-500/15 text-rose-400 hover:bg-rose-500/25'
                    }`}
                  >
                    <Shield size={10} /> Control
                  </button>
                )}

                {/* Notification alert bell */}
                <button
                  onClick={() => setIsNotifOpen(true)}
                  className="p-2 bg-white/5 border border-white/5 text-white hover:bg-white/10 rounded-xl transition-all relative cursor-pointer shrink-0"
                >
                  <Bell size={16} />
                  {unreadNotifCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 text-white font-mono text-[8px] font-black flex items-center justify-center animate-pulse">
                      {unreadNotifCount}
                    </span>
                  )}
                </button>

                {/* Profile mini launcher */}
                <button
                  onClick={() => {
                    setDashboardView('profile');
                    incrementScreenChanges();
                  }}
                  className="w-9 h-9 rounded-xl bg-gold-400/15 text-gold-400 border border-gold-400/30 flex items-center justify-center text-lg hover:border-gold-400 transition-all cursor-pointer shrink-0"
                >
                  {activeUser.avatarUrl || '🦁'}
                </button>
              </div>
            </header>

            {/* FCM Notifications Drawer Center */}
            <NotificationCenter
              notifications={notifications}
              onMarkRead={handleMarkNotifRead}
              onMarkAllRead={handleMarkAllNotifsRead}
              onClearAll={handleClearNotifications}
              isOpen={isNotifOpen}
              onClose={() => setIsNotifOpen(false)}
            />

            {/* Active Core App Screens layout */}
            <main className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
              
              <AnimatePresence mode="wait">
                
                {/* View: Home / Dashboard Hub */}
                {dashboardView === 'home' && (
                  <motion.div
                    key="home"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="space-y-6"
                  >
                    {/* User Info Premium Display Card */}
                    <div className="p-5 sm:p-6 bg-gold-gradient text-black rounded-3xl flex flex-col sm:flex-row justify-between sm:items-center gap-6 shadow-xl relative overflow-hidden group">
                      
                      {/* Premium card subtle animations */}
                      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:12px_12px]" />
                      <div className="absolute -bottom-16 -right-16 w-40 h-40 bg-white/10 rounded-full blur-2xl group-hover:scale-125 transition-transform duration-1000" />
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-black/70">
                          <Flame size={14} className="animate-pulse" /> Welcome back, warrior!
                        </div>
                        <h2 className="text-2xl font-black font-display tracking-tight text-black truncate">
                          {activeUser.username}
                        </h2>
                        
                        {/* INR conversions display */}
                        <div className="pt-2 flex items-baseline gap-1">
                          <span className="text-[10px] font-bold text-black/60 uppercase">Valuation:</span>
                          <span className="text-sm font-black text-black">
                            ≈ ₹{(activeUser.coins / 50).toFixed(2)} INR
                          </span>
                        </div>
                      </div>

                      {/* Giant glowing balance numbers */}
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <span className="text-[10px] font-bold text-black/50 block font-mono">YOUR BALANCE</span>
                          <span className="text-4xl sm:text-5xl font-mono font-black tracking-tighter block animate-coin-float">
                            {activeUser.coins.toLocaleString()}
                          </span>
                        </div>
                        <div className="w-11 h-11 rounded-2xl bg-black text-gold-400 border border-white/10 flex items-center justify-center text-xl shadow-md shrink-0">
                          🪙
                        </div>
                      </div>

                      {/* Rank badge relative overlay */}
                      <div className="absolute top-4 right-4">
                        <span className="text-[8px] bg-black text-gold-400 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider shadow">
                          🏅 {activeUser.rank}
                        </span>
                      </div>
                    </div>

                    {/* Quick action grid cards (Dashboard grid - Milestone 4) */}
                    <div className="space-y-4">
                      <h3 className="text-xs font-bold text-white font-display uppercase tracking-wider px-1">
                        Virtual Coin Mining Activities
                      </h3>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                        
                        {/* Quick action: Quiz Play */}
                        <button
                          onClick={() => {
                            setDashboardView('quiz');
                            incrementScreenChanges();
                          }}
                          className="p-4 bg-dark-card border border-white/5 hover:border-gold-400/30 rounded-2xl flex flex-col items-start text-left gap-3.5 transition-all hover:scale-[1.02] cursor-pointer group relative overflow-hidden"
                        >
                          <div className="p-2.5 bg-sky-500/10 text-sky-400 rounded-xl group-hover:bg-sky-500/25 transition-colors">
                            🧠
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white font-display">
                              Quiz Module
                            </h4>
                            <p className="text-[10px] text-white/50 mt-1">
                              Answer trivia and earn <span className="text-gold-400 font-bold">+150 Coins</span>.
                            </p>
                          </div>
                          <span className="absolute bottom-2 right-2 text-white/10 group-hover:text-gold-400/20 text-3xl font-black">01</span>
                        </button>

                        {/* Quick action: Lucky spin wheel */}
                        <button
                          onClick={() => {
                            setDashboardView('spin');
                            incrementScreenChanges();
                          }}
                          className="p-4 bg-dark-card border border-white/5 hover:border-gold-400/30 rounded-2xl flex flex-col items-start text-left gap-3.5 transition-all hover:scale-[1.02] cursor-pointer group relative overflow-hidden"
                        >
                          <div className="p-2.5 bg-amber-500/10 text-amber-500 rounded-xl group-hover:bg-amber-500/25 transition-colors">
                            🎡
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white font-display">
                              Lucky Spin
                            </h4>
                            <p className="text-[10px] text-white/50 mt-1">
                              Win up to <span className="text-gold-400 font-bold">200 Coins</span> instantly every day.
                            </p>
                          </div>
                          <span className="absolute bottom-2 right-2 text-white/10 group-hover:text-gold-400/20 text-3xl font-black">02</span>
                        </button>

                        {/* Quick action: Daily Claim */}
                        <div
                          className="p-4 bg-dark-card border border-white/5 rounded-2xl flex flex-col items-start text-left gap-3.5 relative overflow-hidden group"
                        >
                          <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl">
                            🎁
                          </div>
                          <div className="w-full">
                            <h4 className="text-xs font-bold text-white font-display">
                              Daily Reward
                            </h4>
                            <p className="text-[10px] text-white/50 mt-1 mb-2">
                              Claim <span className="text-gold-400 font-bold">100 Coins</span> once every 24 hours.
                            </p>

                            {canClaimDaily ? (
                              <button
                                onClick={handleClaimDailyReward}
                                className="w-full py-2 bg-gold-gradient text-black rounded-lg font-bold font-display text-[10px] uppercase tracking-wide hover:scale-[1.03] active:scale-[0.97] transition-all cursor-pointer"
                              >
                                Claim 100 Coins
                              </button>
                            ) : (
                              <div className="w-full py-2 bg-white/5 border border-white/5 text-white/40 rounded-lg text-center font-mono text-[9px] font-bold">
                                {dailyCooldownLeft}
                              </div>
                            )}
                          </div>
                          <span className="absolute bottom-2 right-2 text-white/10 text-3xl font-black">03</span>
                        </div>

                        {/* Quick action: Watch Sponsored Video ad */}
                        <button
                          onClick={handleWatchRewardedAd}
                          className="p-4 bg-dark-card border border-white/5 hover:border-gold-400/30 rounded-2xl flex flex-col items-start text-left gap-3.5 transition-all hover:scale-[1.02] cursor-pointer group relative overflow-hidden"
                        >
                          <div className="p-2.5 bg-rose-500/10 text-rose-400 rounded-xl group-hover:bg-rose-500/25 transition-colors">
                            ▶️
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white font-display">
                              Watch Ad
                            </h4>
                            <p className="text-[10px] text-white/50 mt-1">
                              Watch sponsor ads and earn <span className="text-gold-400 font-bold">+50 Coins</span> immediately.
                            </p>
                          </div>
                          <span className="absolute bottom-2 right-2 text-white/10 group-hover:text-gold-400/20 text-3xl font-black">04</span>
                        </button>

                      </div>
                    </div>

                    {/* App Features second tier rows (Leaderboards, Wallets, Referrals) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Mini Wallet Quick Launcher row */}
                      <div className="p-5 bg-dark-card border border-white/5 rounded-3xl flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <div className="p-3 bg-rose-500/10 text-rose-400 rounded-2xl">
                            <Wallet size={20} />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white font-display">
                              Redeem & Payout Wallet
                            </h4>
                            <p className="text-[10px] text-white/50">
                              Minimum ₹200 UPI cashout transfers
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setDashboardView('wallet');
                            incrementScreenChanges();
                          }}
                          className="px-3 py-2 bg-[#181818] border border-white/10 hover:bg-gold-400 hover:text-black transition-all rounded-xl text-[10px] font-bold font-display uppercase tracking-wider cursor-pointer"
                        >
                          Manage
                        </button>
                      </div>

                      {/* Mini Leaderboards Launcher row */}
                      <div className="p-5 bg-dark-card border border-white/5 rounded-3xl flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <div className="p-3 bg-amber-500/10 text-amber-500 rounded-2xl">
                            <Trophy size={20} />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white font-display">
                              Global Leaderboard
                            </h4>
                            <p className="text-[10px] text-white/50">
                              Top reward achievers rankings in India
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setDashboardView('leaderboard');
                            incrementScreenChanges();
                          }}
                          className="px-3 py-2 bg-[#181818] border border-white/10 hover:bg-gold-400 hover:text-black transition-all rounded-xl text-[10px] font-bold font-display uppercase tracking-wider cursor-pointer"
                        >
                          View
                        </button>
                      </div>

                    </div>

                    {/* Inline sponsor banner ad as requested in PRD AdMob specifications */}
                    <BannerAd placement="Dashboard bottom" />

                  </motion.div>
                )}

                {/* View: Quiz module (Milestone 6) */}
                {dashboardView === 'quiz' && (
                  <motion.div
                    key="quiz"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                  >
                    <QuizView 
                      onQuizCompleted={handleQuizCompleted}
                      onExit={() => setDashboardView('home')}
                    />
                  </motion.div>
                )}

                {/* View: Lucky spin wheel (Milestone 7) */}
                {dashboardView === 'spin' && (
                  <motion.div
                    key="spin"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="space-y-6"
                  >
                    <SpinWheel
                      lastSpinTime={activeUser.lastSpinTime}
                      onSpinCompleted={handleSpinCompleted}
                    />
                    
                    <BannerAd placement="Lucky Spin bottom" />
                  </motion.div>
                )}

                {/* View: Wallet view (Milestone 5) */}
                {dashboardView === 'wallet' && (
                  <motion.div
                    key="wallet"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="space-y-6"
                  >
                    <WalletView
                      user={activeUser}
                      transactions={transactions.filter(t => t.userId === activeUser.uid)}
                      onWithdrawalRequested={handleWithdrawalRequested}
                    />

                    <BannerAd placement="Wallet bottom" />
                  </motion.div>
                )}

                {/* View: Leaderboard display (Milestone 9) */}
                {dashboardView === 'leaderboard' && (
                  <motion.div
                    key="leaderboard"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="space-y-6"
                  >
                    <LeaderboardView user={activeUser} />
                    
                    <BannerAd placement="Leaderboard bottom" />
                  </motion.div>
                )}

                {/* View: Profile editor (Milestone 10) */}
                {dashboardView === 'profile' && (
                  <motion.div
                    key="profile"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="space-y-6"
                  >
                    <ProfileView
                      user={activeUser}
                      onAvatarChanged={handleAvatarChanged}
                      onReferralApplied={handleReferralApplied}
                      onLogout={handleLogout}
                    />

                    <BannerAd placement="Profile bottom" />
                  </motion.div>
                )}

                {/* View: Admin Control dashboard (Milestone 13) */}
                {dashboardView === 'admin' && activeUser.isAdmin && (
                  <motion.div
                    key="admin"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                  >
                    <AdminPanel
                      analytics={systemAnalytics}
                      usersList={usersDb}
                      withdrawalRequests={withdrawals}
                      onUpdateUserCoins={handleUpdateUserCoins}
                      onToggleBlockUser={handleToggleBlockUser}
                      onApproveWithdrawal={handleApproveWithdrawal}
                      onRejectWithdrawal={handleRejectWithdrawal}
                      onBroadcastNotification={handleBroadcastNotification}
                    />
                  </motion.div>
                )}

              </AnimatePresence>

            </main>

            {/* Bottom Menu Navigation Bar (Milestone 4 - Responsive UX) */}
            <nav className="fixed bottom-0 left-0 right-0 z-100 bg-[#0c0c0c] border-t border-white/5 px-4 sm:px-6 py-2.5 flex items-center justify-around shadow-2xl">
              
              <button
                onClick={() => {
                  setDashboardView('home');
                  incrementScreenChanges();
                }}
                className={`flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  dashboardView === 'home' ? 'text-gold-400 scale-105' : 'text-white/40 hover:text-white/60'
                }`}
              >
                <Compass size={18} />
                <span className="text-[9px] font-bold uppercase tracking-wide">Home</span>
              </button>

              <button
                onClick={() => {
                  setDashboardView('wallet');
                  incrementScreenChanges();
                }}
                className={`flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  dashboardView === 'wallet' ? 'text-gold-400 scale-105' : 'text-white/40 hover:text-white/60'
                }`}
              >
                <Wallet size={18} />
                <span className="text-[9px] font-bold uppercase tracking-wide">Wallet</span>
              </button>

              <button
                onClick={() => {
                  setDashboardView('leaderboard');
                  incrementScreenChanges();
                }}
                className={`flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  dashboardView === 'leaderboard' ? 'text-gold-400 scale-105' : 'text-white/40 hover:text-white/60'
                }`}
              >
                <Trophy size={18} />
                <span className="text-[9px] font-bold uppercase tracking-wide">Arena</span>
              </button>

              <button
                onClick={() => {
                  setDashboardView('profile');
                  incrementScreenChanges();
                }}
                className={`flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  dashboardView === 'profile' ? 'text-gold-400 scale-105' : 'text-white/40 hover:text-white/60'
                }`}
              >
                <User size={18} />
                <span className="text-[9px] font-bold uppercase tracking-wide">Account</span>
              </button>

            </nav>

          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}

export default function App() {
  return (
    <AdMobProvider>
      <CoinaraAppContent />
    </AdMobProvider>
  );
}
