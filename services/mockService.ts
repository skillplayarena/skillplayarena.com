
import { LeaderboardEntry, Mission, Transaction, User, WithdrawRequest } from '../types';

export const DAILY_MISSIONS: Mission[] = [
  { id: 1, requiredGames: 6, reward: 2, description: "Play 6 Games" },
  { id: 2, requiredGames: 8, reward: 3, description: "Play 8 Games" },
  { id: 3, requiredGames: 10, reward: 5, description: "Play 10 Games" },
];

export const INITIAL_USER: User = {
  id: '',
  name: '',
  mobile: '',
  email: '',
  role: 'user',
  walletBalance: 0,
  referralCode: '',
  referralCount: 0,
  completedReferrals: 0,
  referralEarnings: 0,
  gamesPlayedToday: 0,
  isAdmin: false,
  avatarUrl: 'https://ui-avatars.com/api/?background=random',
  missionsClaimed: [],
  lastActiveDate: new Date().toDateString(),
  status: 'active'
};

// Dynamic Name Generation System (For Leaderboard Bots Only)
const FIRST_NAMES = [
  "Aarav", "Vihaan", "Aditya", "Sai", "Arjun", "Reyansh", "Muhammad", "Avyan",
  "Krishna", "Ishaan", "Shaurya", "Atharv", "Kabir", "Ansh", "Dhruv", "Rudra",
  "Rahul", "Amit", "Rohit", "Sumit", "Vikas", "Sandeep", "Ajay", "Vijay",
  "Ravi", "Ankit", "Manish", "Deepak", "Suresh", "Ramesh", "Mukesh", "Dinesh",
  "Sunil", "Anil", "Raj", "Karan", "Yash", "Shiv", "Om", "Jai", "Veer",
  "Nikhil", "Piyush", "Gaurav", "Harsh", "Pranav", "Rishabh", "Sameer", "Tushar",
  "Vikram", "Siddharth", "Akash", "Nitin", "Varun", "Kunal", "Alok", "Mayank"
];

const LAST_NAMES = [
  "Kumar", "Singh", "Sharma", "Verma", "Gupta", "Patel", "Yadav", "Mishra",
  "Joshi", "Jain", "Thakur", "Choudhary", "Reddy", "Rao", "Nair", "Das", "Roy",
  "Bose", "Saini", "Mehta", "Malhotra", "Bajaj", "Saxena", "Tiwari", "Dubey",
  "Pandey", "Shukla", "Bhardwaj", "Agrawal", "Kaur", "Gill", "Sethi", "Rana"
];

export const getRandomOpponentName = (): string => {
  const first = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  const last = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  return `${first} ${last}`;
};

// Start with empty arrays for production feel
export const MOCK_TRANSACTIONS: Transaction[] = [];
export const MOCK_WITHDRAW_REQUESTS: WithdrawRequest[] = [];

// Bots for leaderboard are fine to keep the app looking alive
export const MOCK_LEADERBOARD: LeaderboardEntry[] = Array.from({ length: 10 }).map((_, i) => ({
  rank: i + 1,
  userId: `bot-${i}`,
  name: getRandomOpponentName(),
  wins: Math.floor(20 - i * 1.5),
  prize: i === 0 ? 70 : i === 1 ? 40 : i === 2 ? 25 : 10,
  avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 10}`,
}));

export const getLeaderboard = (): Promise<LeaderboardEntry[]> => {
  return new Promise(resolve => setTimeout(() => resolve(MOCK_LEADERBOARD), 800));
};

export const processWithdrawal = (amount: number): Promise<boolean> => {
  return new Promise(resolve => setTimeout(() => resolve(true), 1500));
};
