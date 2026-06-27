/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  uid: string;
  username: string;
  email: string;
  avatarUrl: string;
  coins: number;
  rank: string;
  referralCode: string;
  referredBy: string;
  createdAt: string;
  lastSpinTime: number; // timestamp
  lastDailyRewardTime: number; // timestamp
  isBlocked: boolean;
  isAdmin?: boolean;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: 'quiz' | 'ad' | 'spin' | 'daily' | 'referral' | 'withdrawal' | 'admin_adjustment';
  status: 'completed' | 'pending' | 'rejected';
  timestamp: number;
  description: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  username: string;
  amountCoins: number;
  amountINR: number;
  paymentMethod: 'UPI' | 'GPay' | 'Paytm';
  upiId: string;
  status: 'pending' | 'completed' | 'rejected';
  timestamp: number;
}

export interface FCMNotification {
  id: string;
  title: string;
  body: string;
  timestamp: number;
  type: 'general' | 'spin_ready' | 'daily_ready' | 'withdrawal_update' | 'admin_push';
  read: boolean;
}

export interface SystemAnalytics {
  totalUsers: number;
  totalCoins: number;
  totalWithdrawalsINR: number;
  adImpressions: number;
  activeQuizzesCompleted: number;
  totalSpinsDone: number;
}
