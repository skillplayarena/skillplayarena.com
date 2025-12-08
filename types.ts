
export type ViewState = 'AUTH' | 'HOME' | 'GAME_SELECT' | 'GAME_ROOM' | 'WALLET' | 'MISSIONS' | 'LEADERBOARD' | 'REFERRAL' | 'ADMIN';

export type GameType = 'LUDO' | 'CARROM';

export interface User {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  role?: 'user' | 'admin' | 'super_admin';
  walletBalance: number;
  referralCode: string;
  referralCount: number;         // Added for referral tracking
  completedReferrals: number;    // Added for tracking qualified referrals
  referralEarnings: number;      // Added for total earnings from referrals
  gamesPlayedToday: number;
  isAdmin: boolean;
  avatarUrl: string;
  missionsClaimed: number[]; // Array of claimed reward indices
  lastActiveDate?: string; // Track date for daily resets
  status?: 'active' | 'blocked'; // Added status field
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: 'CREDIT' | 'DEBIT';
  source: 'GAME_WIN' | 'MISSION_REWARD' | 'REFERRAL' | 'WITHDRAWAL' | 'SIGNUP_BONUS' | 'REFUND';
  status: 'SUCCESS' | 'PENDING' | 'FAILED';
  date: string;
}

export interface WithdrawRequest {
  id: string;
  userId: string;
  userName: string;
  mobile: string;
  upiId: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  processedAt?: string;
  rejectionReason?: string;
}

export interface Mission {
  id: number;
  requiredGames: number;
  reward: number;
  description: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  wins: number;
  prize: number;
  avatarUrl: string;
}

export interface GameSession {
  id: string;
  type: GameType;
  status: 'MATCHMAKING' | 'PLAYING' | 'FINISHED';
  opponentName: string;
  opponentAvatar: string;
  winner?: 'USER' | 'OPPONENT';
}
