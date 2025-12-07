
import { LeaderboardEntry, Mission, Transaction, User, WithdrawRequest } from '../types';

export const DAILY_MISSIONS: Mission[] = [
  { id: 1, requiredGames: 6, reward: 2, description: "Play 6 Games" },
  { id: 2, requiredGames: 8, reward: 3, description: "Play 8 Games" },
  { id: 3, requiredGames: 10, reward: 5, description: "Play 10 Games" },
];

export const INITIAL_USER: User = {
  id: 'u_new',
  name: 'Guest Player',
  mobile: '',
  email: '',
  role: 'user',
  walletBalance: 0,
  referralCode: '',
  gamesPlayedToday: 0,
  isAdmin: false,
  avatarUrl: 'https://picsum.photos/100/100?random=1',
  missionsClaimed: [],
  lastActiveDate: new Date().toDateString(),
};

// Dynamic Name Generation System (1000+ Combinations)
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

export const MOCK_LEADERBOARD: LeaderboardEntry[] = Array.from({ length: 10 }).map((_, i) => ({
  rank: i + 1,
  userId: `u-${i}`,
  name: getRandomOpponentName(), // Use realistic names for leaderboard too
  wins: Math.floor(20 - i * 1.5),
  prize: i === 0 ? 70 : i === 1 ? 40 : i === 2 ? 25 : 10,
  avatarUrl: `https://picsum.photos/100/100?random=${i + 10}`,
}));

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 't1', userId: 'u123', amount: 5, type: 'CREDIT', source: 'MISSION_REWARD', status: 'SUCCESS', date: '2023-10-24 10:30' },
  { id: 't2', userId: 'u123', amount: 2, type: 'CREDIT', source: 'REFERRAL', status: 'SUCCESS', date: '2023-10-23 14:15' },
];

export const MOCK_WITHDRAW_REQUESTS: WithdrawRequest[] = [
  { 
    id: 'w1', 
    userId: 'u4', 
    userName: 'Vikram Das', 
    mobile: '8855223366', 
    amount: 200, 
    upiId: 'vikram@upi', 
    status: 'pending', 
    createdAt: '2023-10-25 10:30' 
  },
  { 
    id: 'w2', 
    userId: 'u2', 
    userName: 'Amit Verma', 
    mobile: '9812345678', 
    amount: 50, 
    upiId: 'amit@ybl', 
    status: 'pending', 
    createdAt: '2023-10-25 09:15' 
  },
  { 
    id: 'w3', 
    userId: 'u1', 
    userName: 'Rahul Sharma', 
    mobile: '9876543210', 
    amount: 20, 
    upiId: 'rahul@paytm', 
    status: 'approved', 
    createdAt: '2023-10-24 14:00',
    processedAt: '2023-10-24 14:30'
  },
  { 
    id: 'w4', 
    userId: 'u3', 
    userName: 'Priya Singh', 
    mobile: '7894561230', 
    amount: 100, 
    upiId: 'priya@axl', 
    status: 'rejected', 
    createdAt: '2023-10-23 11:20',
    processedAt: '2023-10-23 11:25',
    rejectionReason: 'Invalid UPI ID'
  },
];

export const getLeaderboard = (): Promise<LeaderboardEntry[]> => {
  return new Promise(resolve => setTimeout(() => resolve(MOCK_LEADERBOARD), 800));
};

export const processWithdrawal = (amount: number): Promise<boolean> => {
  return new Promise(resolve => setTimeout(() => resolve(true), 1500));
};
