import React, { useState, useEffect } from 'react';
import { ViewState, User, GameType, Transaction, WithdrawRequest } from './types';
import { GameArena } from './views/GameArena';
import { INITIAL_USER, processWithdrawal } from './services/mockService';
import { SplashScreen } from './components/SplashScreen';
import { 
  Home, 
  Gamepad2, 
  Wallet, 
  Trophy, 
  Users, 
  LogOut, 
  ShieldCheck, 
  LayoutDashboard, 
  Target,
  Dice5,
  IndianRupee,
  CheckCircle,
  Clock,
  Menu,
  X,
  CreditCard,
  History,
  Gift,
  Lock,
  Smartphone,
  AlertTriangle,
  Ban,
  Check,
  Search,
  Settings,
  Cpu,
  Share2,
  Copy,
  ChevronRight,
  Brain
} from 'lucide-react';

// --- DATA PERSISTENCE HELPERS ---
const DB_KEYS = {
  USERS: 'rk_reward_users_db',
  TRANSACTIONS: 'rk_reward_transactions_db',
  WITHDRAWS: 'rk_reward_withdraws_db',
  CURRENT_USER: 'rk_reward_current_session'
};

const getDB = (key: string) => {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
};

const saveDB = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

const App = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<ViewState>('AUTH');
  
  // Admin Sub-Views
  const [adminView, setAdminView] = useState<'DASHBOARD' | 'USERS' | 'WITHDRAWS' | 'SETTINGS'>('DASHBOARD');

  const [activeGame, setActiveGame] = useState<GameType | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  
  // Dynamic Data Lists (Loaded from Local Storage "DB")
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [withdrawRequests, setWithdrawRequests] = useState<WithdrawRequest[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);

  // Form States
  const [authMode, setAuthMode] = useState<'USER' | 'ADMIN'>('USER');
  const [loginMobile, setLoginMobile] = useState('');
  const [loginOtp, setLoginOtp] = useState('');
  const [referralInput, setReferralInput] = useState(''); // New input for referral code
  const [loginPassword, setLoginPassword] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawUpi, setWithdrawUpi] = useState('');
  const [withdrawLoading, setWithdrawLoading] = useState(false);

  // Rejection Logic State
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedWithdrawId, setSelectedWithdrawId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const [systemSettings, setSystemSettings] = useState({
    missionReward6: 2,
    missionReward8: 3,
    missionReward10: 5,
    minWithdraw: 5,
    maxWithdraw: 250,
    leaderboardPool: 200,
    referralBonus: 5, // Reward for the referrer
  });

  // Load Data on Mount
  useEffect(() => {
    // 1. Load Current Session
    const storedUser = localStorage.getItem(DB_KEYS.CURRENT_USER);
    if (storedUser) {
      let parsedUser = JSON.parse(storedUser);
      
      // Daily Reset Check
      const today = new Date().toDateString();
      if (parsedUser.role !== 'admin' && parsedUser.lastActiveDate !== today) {
        parsedUser = {
          ...parsedUser,
          gamesPlayedToday: 0,
          missionsClaimed: [],
          lastActiveDate: today
        };
        localStorage.setItem(DB_KEYS.CURRENT_USER, JSON.stringify(parsedUser));
        setTimeout(() => showNotification('New Day! Missions Reset.'), 3000);
      }
      setUser(parsedUser);
      
      // Load User Specific Data
      if (parsedUser.role === 'admin') {
        setView('ADMIN');
        loadAdminData();
      } else {
        setView('HOME');
        loadUserData(parsedUser.id);
      }
    }
  }, []);

  const loadUserData = (userId: string) => {
    const txs = getDB(DB_KEYS.TRANSACTIONS);
    const wds = getDB(DB_KEYS.WITHDRAWS);
    // Sort desc by date roughly (relying on unshift mostly, but safer to sort if timestamp needed)
    setTransactions(txs.filter((t: Transaction) => t.userId === userId));
    setWithdrawRequests(wds.filter((w: WithdrawRequest) => w.userId === userId));
  };

  const loadAdminData = () => {
    setAllUsers(getDB(DB_KEYS.USERS));
    setWithdrawRequests(getDB(DB_KEYS.WITHDRAWS));
    // Admin sees all transactions? Or just withdrawal related? Let's show all for now if needed.
  };

  const updateUserInDB = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem(DB_KEYS.CURRENT_USER, JSON.stringify(updatedUser));
    
    // Update in Global DB
    const users = getDB(DB_KEYS.USERS);
    const index = users.findIndex((u: User) => u.id === updatedUser.id);
    if (index !== -1) {
      users[index] = updatedUser;
    } else {
      users.push(updatedUser);
    }
    saveDB(DB_KEYS.USERS, users);
    
    // If admin is viewing users, update that list too
    if (view === 'ADMIN') {
        setAllUsers(users);
    }
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    // ADMIN LOGIN
    if (authMode === 'ADMIN') {
      if (loginMobile === '9315487676' && loginPassword === 'Rohit73092@') {
        const adminUser: User = {
          ...INITIAL_USER,
          id: 'admin_master',
          name: 'Super Admin',
          mobile: '9315487676',
          role: 'admin',
          isAdmin: true,
          status: 'active',
          avatarUrl: 'https://ui-avatars.com/api/?name=Admin&background=0f172a&color=fff'
        };
        setUser(adminUser);
        localStorage.setItem(DB_KEYS.CURRENT_USER, JSON.stringify(adminUser));
        
        setView('ADMIN');
        setAdminView('DASHBOARD');
        loadAdminData();
        showNotification('Welcome Administrator');
      } else {
        showNotification('Access Denied: Invalid Credentials');
      }
      return;
    }

    // USER LOGIN
    if (!isOtpSent) {
      if (loginMobile.length === 10) setIsOtpSent(true);
      else showNotification('Please enter a valid 10-digit mobile number');
    } else {
      // Mock OTP Check
      if (loginOtp === '1234') {
        const usersDB = getDB(DB_KEYS.USERS);
        let currentUser = usersDB.find((u: User) => u.mobile === loginMobile);
        const today = new Date().toDateString();

        if (!currentUser) {
          // CREATE NEW USER (Production Ready Defaults)
          // Handle Referral Logic
          if (referralInput) {
             const referrerIndex = usersDB.findIndex((u: User) => u.referralCode === referralInput);
             if (referrerIndex !== -1) {
               // Update Referrer
               const referrer = usersDB[referrerIndex];
               referrer.referralCount = (referrer.referralCount || 0) + 1;
               referrer.completedReferrals = (referrer.completedReferrals || 0) + 1; // Assuming instant qualification for now
               referrer.referralEarnings = (referrer.referralEarnings || 0) + systemSettings.referralBonus;
               referrer.walletBalance += systemSettings.referralBonus;
               
               // Log Referrer Transaction
               const refTx: Transaction = {
                  id: `tx_ref_${Date.now()}`,
                  userId: referrer.id,
                  amount: systemSettings.referralBonus,
                  type: 'CREDIT',
                  source: 'REFERRAL',
                  status: 'SUCCESS',
                  date: new Date().toLocaleString()
               };
               const allTxs = getDB(DB_KEYS.TRANSACTIONS);
               allTxs.unshift(refTx);
               saveDB(DB_KEYS.TRANSACTIONS, allTxs);
               
               // Save Updated Referrer
               usersDB[referrerIndex] = referrer;
               saveDB(DB_KEYS.USERS, usersDB);
             }
          }

          currentUser = { 
            ...INITIAL_USER, 
            id: `u_${Date.now()}_${Math.floor(Math.random()*1000)}`,
            name: `Player ${loginMobile.slice(-4)}`,
            mobile: loginMobile, 
            walletBalance: 1, // Signup Bonus
            role: 'user', 
            isAdmin: false,
            status: 'active',
            referralCode: `SPA${loginMobile.slice(-4)}${Math.floor(Math.random()*99)}`,
            referralCount: 0,
            completedReferrals: 0,
            referralEarnings: 0,
            lastActiveDate: today,
            avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${loginMobile}`
          };
          
          // Record Signup Bonus Transaction
          const bonusTx: Transaction = {
            id: `tx_${Date.now()}`,
            userId: currentUser.id,
            amount: 1,
            type: 'CREDIT',
            source: 'SIGNUP_BONUS',
            status: 'SUCCESS',
            date: new Date().toLocaleString()
          };
          
          // Save New User & Transaction
          usersDB.push(currentUser);
          saveDB(DB_KEYS.USERS, usersDB);
          
          const allTxs = getDB(DB_KEYS.TRANSACTIONS);
          allTxs.unshift(bonusTx);
          saveDB(DB_KEYS.TRANSACTIONS, allTxs);
          
          showNotification('Welcome! ₹1 Bonus Added.');
        } else {
          // RETURNING USER
           currentUser = { 
            ...currentUser,
            lastActiveDate: today
          };
          updateUserInDB(currentUser); // Update last active
          showNotification(`Welcome Back, ${currentUser.name}`);
        }

        setUser(currentUser);
        localStorage.setItem(DB_KEYS.CURRENT_USER, JSON.stringify(currentUser));
        loadUserData(currentUser.id);
        setView('HOME');
      } else {
        showNotification('Incorrect OTP');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(DB_KEYS.CURRENT_USER);
    setUser(null);
    setView('AUTH');
    setLoginMobile('');
    setLoginOtp('');
    setReferralInput('');
    setLoginPassword('');
    setIsOtpSent(false);
    setAuthMode('USER');
    setAdminView('DASHBOARD');
  };

  const handleGameComplete = (winner: 'USER' | 'OPPONENT') => {
    if (user) {
      // Update Game Stats
      const updatedUser = {
        ...user,
        gamesPlayedToday: user.gamesPlayedToday + 1
      };
      updateUserInDB(updatedUser);
      
      if (winner === 'USER') {
        showNotification('Victory! Game stats updated.');
      } else {
        showNotification('Match Complete. Try again!');
      }
    }
    setActiveGame(null);
    setView('MISSIONS'); 
  };

  const claimMission = (missionId: number, reward: number) => {
    if (!user) return;
    
    if (user.missionsClaimed.includes(missionId)) return;

    if (user.missionsClaimed.length > 0) {
      showNotification('Daily Limit: You can only claim 1 reward per day.');
      return;
    }

    const rewardTx: Transaction = {
      id: `tx_mission_${Date.now()}`,
      userId: user.id,
      amount: reward,
      type: 'CREDIT',
      source: 'MISSION_REWARD',
      status: 'SUCCESS',
      date: new Date().toLocaleString()
    };
    
    // Save TX
    const allTxs = getDB(DB_KEYS.TRANSACTIONS);
    allTxs.unshift(rewardTx);
    saveDB(DB_KEYS.TRANSACTIONS, allTxs);
    setTransactions(prev => [rewardTx, ...prev]);

    // Update User
    const updatedUser = {
      ...user,
      walletBalance: user.walletBalance + reward,
      missionsClaimed: [...user.missionsClaimed, missionId]
    };
    updateUserInDB(updatedUser);
    
    showNotification(`₹${reward} Claimed Successfully!`);
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const amount = parseInt(withdrawAmount);
    
    if (amount < systemSettings.minWithdraw || amount > systemSettings.maxWithdraw) {
      showNotification(`Amount must be between ₹${systemSettings.minWithdraw} and ₹${systemSettings.maxWithdraw}`);
      return;
    }
    if (amount > user.walletBalance) {
      showNotification('Insufficient wallet balance');
      return;
    }
    
    setWithdrawLoading(true);
    await processWithdrawal(amount);
    
    const timestamp = new Date().toLocaleString();

    // 1. Create Debit Transaction
    const withdrawTx: Transaction = {
      id: `tx_withdraw_${Date.now()}`,
      userId: user.id,
      amount: amount,
      type: 'DEBIT',
      source: 'WITHDRAWAL',
      status: 'PENDING',
      date: timestamp
    };

    // 2. Create Request Record
    const newRequest: WithdrawRequest = {
      id: `req_${Date.now()}`,
      userId: user.id,
      userName: user.name,
      mobile: user.mobile,
      upiId: withdrawUpi,
      amount: amount,
      status: 'pending',
      createdAt: timestamp
    };

    // 3. Save to Global DB
    const allTxs = getDB(DB_KEYS.TRANSACTIONS);
    const allReqs = getDB(DB_KEYS.WITHDRAWS);
    
    allTxs.unshift(withdrawTx);
    allReqs.unshift(newRequest);
    
    saveDB(DB_KEYS.TRANSACTIONS, allTxs);
    saveDB(DB_KEYS.WITHDRAWS, allReqs);

    // 4. Update Local State
    setTransactions(prev => [withdrawTx, ...prev]);
    setWithdrawRequests(prev => [newRequest, ...prev]);

    // 5. Deduct Balance
    const updatedUser = {
      ...user,
      walletBalance: user.walletBalance - amount
    };
    updateUserInDB(updatedUser);
    
    setWithdrawLoading(false);
    showNotification('Withdrawal Request Submitted!');
    setWithdrawAmount('');
    setWithdrawUpi('');
  };

  // ADMIN ACTIONS
  const toggleUserStatus = (userId: string) => {
    const users = getDB(DB_KEYS.USERS);
    const targetIndex = users.findIndex((u: User) => u.id === userId);
    
    if (targetIndex !== -1) {
      const currentStatus = users[targetIndex].status || 'active';
      const newStatus = currentStatus === 'active' ? 'blocked' : 'active';
      
      users[targetIndex].status = newStatus;
      saveDB(DB_KEYS.USERS, users);
      setAllUsers([...users]); // Refresh Admin View
      
      showNotification(`User status updated to ${newStatus}`);
    }
  };

  const initiateReject = (id: string) => {
    setSelectedWithdrawId(id);
    setRejectReason('');
    setRejectModalOpen(true);
  };

  const confirmReject = () => {
    if (!selectedWithdrawId || !rejectReason.trim()) return;
    handleAdminWithdrawAction(selectedWithdrawId, 'REJECT', rejectReason);
    setRejectModalOpen(false);
    setSelectedWithdrawId(null);
  };

  const handleAdminWithdrawAction = (withdrawId: string, action: 'APPROVE' | 'REJECT', reason?: string) => {
    const timestamp = new Date().toLocaleString();
    const reqs = getDB(DB_KEYS.WITHDRAWS);
    const index = reqs.findIndex((w: WithdrawRequest) => w.id === withdrawId);

    if (index !== -1) {
      reqs[index].status = action === 'APPROVE' ? 'approved' : 'rejected';
      reqs[index].processedAt = timestamp;
      if (reason) reqs[index].rejectionReason = reason;

      saveDB(DB_KEYS.WITHDRAWS, reqs);
      setWithdrawRequests([...reqs]); // Updates admin view

      if (action === 'REJECT') {
        // Refund User
        const request = reqs[index];
        const users = getDB(DB_KEYS.USERS);
        const uIndex = users.findIndex((u: User) => u.id === request.userId);
        
        if (uIndex !== -1) {
          users[uIndex].walletBalance += request.amount;
          saveDB(DB_KEYS.USERS, users);
          setAllUsers([...users]);
          
          // Log Refund TX
          const refundTx: Transaction = {
            id: `tx_refund_${Date.now()}`,
            userId: request.userId,
            amount: request.amount,
            type: 'CREDIT',
            source: 'REFUND',
            status: 'SUCCESS',
            date: timestamp
          };
          const txs = getDB(DB_KEYS.TRANSACTIONS);
          txs.unshift(refundTx);
          saveDB(DB_KEYS.TRANSACTIONS, txs);
        }
        showNotification(`Request Rejected. Amount Refunded.`);
      } else {
        showNotification(`Request Approved Successfully.`);
      }
    }
  };

  const NavItem = ({ icon: Icon, label, onClick, isActive }: { icon: any, label: string, onClick: () => void, isActive: boolean }) => (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 w-full rounded-xl transition-colors ${isActive ? 'bg-brand-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100'}`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  // Splash Screen Logic
  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (activeGame) {
    return <GameArena gameType={activeGame} onExit={() => setActiveGame(null)} onComplete={handleGameComplete} />;
  }

  // Auth View
  if (view === 'AUTH') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-6 relative overflow-hidden">
        {/* Decorative Background */}
        <div className="absolute top-0 left-0 w-full h-1/2 bg-slate-900 rounded-b-[4rem] z-0 shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-900 via-slate-900 to-slate-950 opacity-90"></div>
          {/* Animated Particles */}
          <div className="absolute top-10 right-10 w-32 h-32 bg-brand-500 rounded-full blur-[60px] animate-pulse opacity-40"></div>
        </div>
        
        <div className="z-10 bg-white w-full max-w-sm rounded-3xl shadow-2xl border border-slate-100 overflow-hidden mt-10">
          
          <div className="p-8 pb-4 text-center">
             <div className="w-16 h-16 bg-slate-900 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-xl transform rotate-3 border border-slate-700">
              <Gamepad2 className="text-brand-400 w-10 h-10" />
            </div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">SKILL PLAY <span className="text-brand-600">ARENA</span></h1>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-widest mt-2">Play Games. Win Rewards.</p>
          </div>

          {authMode === 'USER' && (
            <div className="mx-6 bg-gradient-to-r from-accent-500 to-brand-500 rounded-xl p-4 shadow-lg shadow-brand-500/20 transform hover:scale-[1.02] transition">
              <div className="flex items-center gap-3 text-white">
                <div className="bg-white/20 p-2 rounded-lg">
                  <Gift size={24} className="animate-bounce" />
                </div>
                <div>
                  <p className="font-bold text-sm leading-tight">Join Skill Play</p>
                  <p className="text-xs font-medium opacity-90">Get ₹1 Instant Bonus on Signup!</p>
                </div>
              </div>
            </div>
          )}

          <div className="p-8 pt-6">
            <form onSubmit={handleLogin} className="space-y-4">
              
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  {authMode === 'ADMIN' ? 'Admin Access ID' : 'Mobile Number'}
                </label>
                <div className="relative">
                  {authMode === 'ADMIN' ? (
                     <Smartphone className="absolute left-3 top-3 text-slate-400" size={16} />
                  ) : (
                     <span className="absolute left-3 top-3 text-slate-400 font-bold font-mono">+91</span>
                  )}
                  <input 
                    type="tel" 
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition font-medium text-slate-900 placeholder-slate-400 caret-slate-900"
                    placeholder={authMode === 'ADMIN' ? "Enter Admin ID" : "9876543210"}
                    value={loginMobile}
                    onChange={(e) => setLoginMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    disabled={isOtpSent && authMode === 'USER'}
                  />
                </div>
              </div>

              {authMode === 'USER' && (
                <>
                  {isOtpSent ? (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">One Time Password</label>
                        <input 
                          type="text" 
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-center tracking-[0.5em] font-bold text-lg text-slate-900 placeholder-slate-400 caret-slate-900"
                          placeholder="••••"
                          maxLength={4}
                          value={loginOtp}
                          onChange={(e) => setLoginOtp(e.target.value)}
                        />
                      </div>
                      
                      {/* Optional Referral Code Input */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Referral Code (Optional)</label>
                        <input 
                          type="text" 
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-center uppercase font-mono tracking-wider text-slate-900 placeholder-slate-400 caret-slate-900"
                          placeholder="e.g. SPA1234"
                          value={referralInput}
                          onChange={(e) => setReferralInput(e.target.value)}
                        />
                      </div>
                    </div>
                  ) : null}
                </>
              )}

              {authMode === 'ADMIN' && (
                <>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Secure Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3.5 text-slate-400" size={16} />
                      <input 
                        type="password" 
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition text-slate-900 placeholder-slate-400 caret-slate-900"
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                      />
                    </div>
                  </div>
                </>
              )}

              <button 
                type="submit"
                className={`w-full text-white font-bold py-3.5 rounded-xl shadow-xl transition-all active:scale-95 ${authMode === 'ADMIN' ? 'bg-slate-800 hover:bg-slate-900 shadow-slate-900/30' : 'bg-brand-600 hover:bg-brand-700 shadow-brand-500/40'}`}
              >
                {authMode === 'USER' ? (isOtpSent ? 'Verify & Enter' : 'Get OTP') : 'Authenticate'}
              </button>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-4 text-center">
              {authMode === 'USER' ? (
                <button 
                  onClick={() => { setAuthMode('ADMIN'); setLoginMobile(''); setIsOtpSent(false); }}
                  className="text-[10px] font-bold text-slate-400 hover:text-slate-600 transition flex items-center justify-center gap-1 mx-auto uppercase tracking-wider"
                >
                  <ShieldCheck size={12} /> Admin Portal
                </button>
              ) : (
                <button 
                  onClick={() => { setAuthMode('USER'); setLoginMobile(''); setLoginPassword(''); }}
                  className="text-[10px] font-bold text-brand-500 hover:text-brand-600 transition flex items-center justify-center gap-1 mx-auto uppercase tracking-wider"
                >
                  <Smartphone size={12} /> Player Login
                </button>
              )}
            </div>
          </div>
        </div>
        
        <p className="absolute bottom-4 text-[10px] text-slate-400">v2.1.0 • SKILL PLAY ARENA • Secure</p>
      </div>
    );
  }

  // App Layout
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[70] bg-slate-900 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-2 animate-in slide-in-from-top-4 fade-in border border-slate-700">
          <CheckCircle size={18} className="text-green-400" />
          <span className="text-sm font-medium tracking-wide">{notification}</span>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl animate-in zoom-in-95">
            <h3 className="text-lg font-bold text-slate-800 mb-2">Reject Withdrawal</h3>
            <p className="text-sm text-slate-500 mb-4">Please provide a reason for rejecting this request.</p>
            <textarea
              className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500 min-h-[100px] text-sm"
              placeholder="e.g., Invalid UPI ID, Suspicious Activity..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            ></textarea>
            <div className="flex justify-end gap-3 mt-4">
              <button 
                onClick={() => setRejectModalOpen(false)}
                className="px-4 py-2 text-slate-600 font-bold text-sm hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button 
                onClick={confirmReject}
                disabled={!rejectReason.trim()}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-lg disabled:opacity-50"
              >
                Reject Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 h-full p-6 shadow-xl z-20">
        <div className="flex items-center gap-3 px-2 mb-10">
          <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center shadow-lg">
            <Gamepad2 className="text-brand-400" size={24} />
          </div>
          <div>
            <span className="font-black text-lg tracking-tight text-slate-800 block leading-none">SKILL PLAY</span>
            <span className="text-[10px] font-bold text-brand-600 uppercase tracking-widest">ARENA</span>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {user?.isAdmin ? (
            <>
              <NavItem icon={LayoutDashboard} label="Dashboard" isActive={adminView === 'DASHBOARD'} onClick={() => setAdminView('DASHBOARD')} />
              <NavItem icon={Users} label="User Management" isActive={adminView === 'USERS'} onClick={() => setAdminView('USERS')} />
              <NavItem icon={CreditCard} label="Withdraw Requests" isActive={adminView === 'WITHDRAWS'} onClick={() => setAdminView('WITHDRAWS')} />
            </>
          ) : (
            <>
              <NavItem icon={Home} label="Home" isActive={view === 'HOME'} onClick={() => setView('HOME')} />
              <NavItem icon={Target} label="Missions" isActive={view === 'MISSIONS'} onClick={() => setView('MISSIONS')} />
              <NavItem icon={Wallet} label="Wallet" isActive={view === 'WALLET'} onClick={() => setView('WALLET')} />
              <NavItem icon={Users} label="Refer & Earn" isActive={view === 'REFERRAL'} onClick={() => setView('REFERRAL')} />
            </>
          )}
        </nav>

        <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-red-500 transition-colors mt-auto">
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-white z-30 border-b border-slate-200 px-4 py-3 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center shadow-md">
            <Gamepad2 className="text-brand-400" size={18} />
          </div>
          <span className="font-black text-lg text-slate-800 tracking-tight">SKILL <span className="text-brand-600">PLAY</span></span>
        </div>
        <button onClick={() => setMobileMenuOpen(true)} className="p-2 text-slate-600">
          <Menu size={24} />
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="absolute right-0 top-0 h-full w-72 bg-white p-6 shadow-2xl animate-in slide-in-from-right" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4">
              <span className="font-bold text-lg text-slate-800">Menu</span>
              <button onClick={() => setMobileMenuOpen(false)} className="bg-slate-100 p-2 rounded-full"><X size={20} /></button>
            </div>
            <nav className="space-y-2">
              {user?.isAdmin ? (
                <>
                  <NavItem icon={LayoutDashboard} label="Dashboard" isActive={adminView === 'DASHBOARD'} onClick={() => { setAdminView('DASHBOARD'); setMobileMenuOpen(false); }} />
                  <NavItem icon={Users} label="User Management" isActive={adminView === 'USERS'} onClick={() => { setAdminView('USERS'); setMobileMenuOpen(false); }} />
                  <NavItem icon={CreditCard} label="Withdraw Requests" isActive={adminView === 'WITHDRAWS'} onClick={() => { setAdminView('WITHDRAWS'); setMobileMenuOpen(false); }} />
                </>
              ) : (
                <>
                  <NavItem icon={Home} label="Home" isActive={view === 'HOME'} onClick={() => { setView('HOME'); setMobileMenuOpen(false); }} />
                  <NavItem icon={Target} label="Missions" isActive={view === 'MISSIONS'} onClick={() => { setView('MISSIONS'); setMobileMenuOpen(false); }} />
                  <NavItem icon={Wallet} label="Wallet" isActive={view === 'WALLET'} onClick={() => { setView('WALLET'); setMobileMenuOpen(false); }} />
                  <NavItem icon={Users} label="Refer & Earn" isActive={view === 'REFERRAL'} onClick={() => { setView('REFERRAL'); setMobileMenuOpen(false); }} />
                </>
              )}
            </nav>
            <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-red-500 mt-8 w-full bg-red-50 rounded-xl hover:bg-red-100 transition">
              <LogOut size={20} />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pt-20 md:pt-0 p-4 md:p-8 relative bg-slate-50">
        <div className="max-w-4xl mx-auto pb-20 md:pb-0">
          
          {/* Header Stats Bar */}
          <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-3">
              <img src={user?.avatarUrl} alt="Avatar" className="w-12 h-12 rounded-full border-2 border-slate-100 shadow-sm" />
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Welcome</p>
                <p className="font-bold text-slate-800 leading-none text-lg">{user?.name}</p>
                {user?.isAdmin && <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider mt-1 inline-block">Administrator</span>}
              </div>
            </div>
            {!user?.isAdmin && (
              <div className="flex items-center gap-4">
                <div 
                  onClick={() => setView('WALLET')}
                  className="flex items-center gap-2 bg-slate-900 px-4 py-2 rounded-xl border border-slate-800 cursor-pointer shadow-lg shadow-slate-900/10 hover:shadow-xl transition transform hover:-translate-y-0.5"
                >
                  <div className="w-5 h-5 bg-yellow-500 rounded-full flex items-center justify-center text-slate-900 text-xs font-bold">₹</div>
                  <span className="font-bold text-white">{user?.walletBalance.toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>

          {/* VIEW: HOME */}
          {view === 'HOME' && !user?.isAdmin && (
            <div className="space-y-6">
              {/* Promo Banner */}
              <div className="bg-gradient-to-r from-slate-900 via-brand-900 to-slate-900 rounded-3xl p-6 text-white shadow-2xl shadow-brand-900/20 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="absolute right-0 top-0 opacity-20 transform translate-x-10 -translate-y-10">
                  <Cpu size={180} className="text-brand-400" />
                </div>
                <div className="relative z-10">
                  <h2 className="text-2xl font-black mb-2 italic tracking-wide">DAILY MISSION <span className="text-accent-400">ACTIVE</span></h2>
                  <p className="text-slate-300 mb-6 max-w-xs text-sm font-medium">Complete 10 games to unlock ₹{systemSettings.missionReward10} instantly.</p>
                  <div className="flex gap-3">
                    <button onClick={() => setView('MISSIONS')} className="bg-white text-slate-900 px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg hover:bg-slate-100 transition">View Tasks</button>
                    <button onClick={() => setView('REFERRAL')} className="bg-white/10 text-white border border-white/20 px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-white/20 transition backdrop-blur-md">Invite Friends</button>
                  </div>
                </div>
              </div>

              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <Gamepad2 size={20} className="text-brand-600" /> Select Game Mode
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Ludo Card */}
                <div onClick={() => setActiveGame('LUDO')} className="group bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-xl hover:border-brand-200 transition-all cursor-pointer relative overflow-hidden">
                  <div className="absolute right-4 top-4 bg-pink-50 text-pink-500 p-2 rounded-xl group-hover:bg-pink-500 group-hover:text-white transition-colors">
                    <Dice5 size={28} />
                  </div>
                  <div className="mt-8">
                    <h4 className="font-bold text-xl text-slate-800 group-hover:text-brand-600 transition-colors">Ludo Classic</h4>
                    <p className="text-slate-400 text-sm mt-1 font-medium">2 Player • Quick Match</p>
                    <div className="mt-6 inline-flex items-center text-white bg-slate-900 px-4 py-2 rounded-lg text-xs font-bold opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all">
                      Play Now
                    </div>
                  </div>
                </div>

                {/* Carrom Card */}
                <div onClick={() => setActiveGame('CARROM')} className="group bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-xl hover:border-brand-200 transition-all cursor-pointer relative overflow-hidden">
                  <div className="absolute right-4 top-4 bg-orange-50 text-orange-500 p-2 rounded-xl group-hover:bg-orange-500 group-hover:text-white transition-colors">
                    <Target size={28} />
                  </div>
                  <div className="mt-8">
                    <h4 className="font-bold text-xl text-slate-800 group-hover:text-brand-600 transition-colors">Carrom Pro</h4>
                    <p className="text-slate-400 text-sm mt-1 font-medium">1v1 Strike • Skill Based</p>
                    <div className="mt-6 inline-flex items-center text-white bg-slate-900 px-4 py-2 rounded-lg text-xs font-bold opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all">
                      Play Now
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: MISSIONS */}
          {view === 'MISSIONS' && !user?.isAdmin && (
             <div className="space-y-6">
               <div className="flex items-center justify-between">
                 <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                   <Target className="text-brand-600" /> Daily Tasks
                 </h2>
                 <span className="text-[10px] font-bold text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-full flex items-center gap-1 shadow-sm uppercase tracking-wider">
                   <Clock size={12} /> Resets 12:00 AM
                 </span>
               </div>
               
               <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-center relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-500 to-accent-500"></div>
                 <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Progress Tracker</span>
                 <div className="text-5xl font-black text-slate-800 mt-2 mb-1">{user?.gamesPlayedToday}</div>
                 <p className="text-brand-600 text-sm font-bold">Games Completed</p>
               </div>

               {/* Single Claim Warning */}
               <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex gap-3 text-sm text-orange-900 shadow-sm">
                  <AlertTriangle size={24} className="shrink-0 text-orange-600" />
                  <div>
                    <p className="font-bold">Important: Single Claim Rule</p>
                    <p className="mt-1 leading-relaxed opacity-90 text-xs">
                      You can claim only <span className="font-bold underline">ONE reward per day</span>. 
                      Playing more games unlocks higher rewards. Choose wisely before claiming!
                    </p>
                  </div>
               </div>

               <div className="space-y-4">
                 {[
                   { id: 1, req: 6, reward: systemSettings.missionReward6, desc: "Rookie Task" },
                   { id: 2, req: 8, reward: systemSettings.missionReward8, desc: "Pro Gamer Task" },
                   { id: 3, req: 10, reward: systemSettings.missionReward10, desc: "Champion Task" },
                 ].map((mission) => {
                   const progress = Math.min((user?.gamesPlayedToday || 0) / mission.req * 100, 100);
                   const isCompleted = (user?.gamesPlayedToday || 0) >= mission.req;
                   const isClaimed = user?.missionsClaimed.includes(mission.id);
                   const hasClaimedAnyToday = (user?.missionsClaimed.length || 0) > 0;

                   return (
                     <div key={mission.id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center justify-between gap-4 group hover:border-brand-200 transition">
                       <div className="flex-1">
                         <div className="flex justify-between mb-2">
                           <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wide">{mission.desc} <span className="text-slate-400 text-xs normal-case ml-1">({mission.req} games)</span></h4>
                           <span className="font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded text-sm">₹{mission.reward}</span>
                         </div>
                         <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                           <div className="h-full bg-gradient-to-r from-brand-500 to-accent-500 transition-all duration-500" style={{ width: `${progress}%` }}></div>
                         </div>
                       </div>
                       
                       <button
                         onClick={() => !hasClaimedAnyToday && isCompleted && claimMission(mission.id, mission.reward)}
                         disabled={!isCompleted || (hasClaimedAnyToday && !isClaimed)}
                         className={`px-4 py-2 rounded-xl text-xs font-bold min-w-[90px] transition border uppercase tracking-wider ${
                           isClaimed 
                             ? 'bg-green-100 text-green-700 border-green-200 cursor-default' 
                             : hasClaimedAnyToday
                               ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                               : isCompleted 
                                 ? 'bg-brand-600 text-white border-brand-600 hover:bg-brand-700 shadow-lg shadow-brand-500/30' 
                                 : 'bg-slate-50 text-slate-400 border-slate-100 cursor-not-allowed'
                         }`}
                       >
                         {isClaimed ? 'Done' : (hasClaimedAnyToday ? 'Locked' : 'Claim')}
                       </button>
                     </div>
                   );
                 })}
               </div>
             </div>
          )}

          {/* VIEW: WALLET */}
          {view === 'WALLET' && !user?.isAdmin && (
            <div className="space-y-6">
               <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                 <Wallet className="text-brand-600" /> My Wallet
               </h2>
               
               <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden group">
                 <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-950"></div>
                 <div className="absolute -right-10 -bottom-10 opacity-10 group-hover:scale-110 transition duration-700">
                   <IndianRupee size={200} />
                 </div>
                 <div className="relative z-10">
                   <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Total Balance</p>
                   <h1 className="text-5xl font-black mt-3 mb-6 tracking-tight">₹ {user?.walletBalance.toFixed(2)}</h1>
                   
                   <div className="border-t border-slate-800 pt-4 flex gap-8">
                     <div>
                       <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Winnings</p>
                       <p className="font-bold text-lg text-green-400">₹ {(user?.walletBalance || 0).toFixed(2)}</p>
                     </div>
                   </div>
                 </div>
               </div>

               {/* Withdraw Form */}
               <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                 <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                   <CreditCard size={20} className="text-brand-500" /> Withdraw Funds
                 </h3>
                 <form onSubmit={handleWithdraw} className="space-y-4">
                   <div>
                     <label className="block text-xs font-bold text-slate-500 mb-1">Amount (₹{systemSettings.minWithdraw} - ₹{systemSettings.maxWithdraw})</label>
                     <input 
                       type="number" 
                       value={withdrawAmount}
                       onChange={e => setWithdrawAmount(e.target.value)}
                       className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-slate-800"
                       placeholder="Enter amount"
                     />
                   </div>
                   <div>
                     <label className="block text-xs font-bold text-slate-500 mb-1">UPI ID</label>
                     <input 
                       type="text" 
                       value={withdrawUpi}
                       onChange={e => setWithdrawUpi(e.target.value)}
                       className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium text-slate-900 caret-slate-900 placeholder-slate-400"
                       placeholder="e.g., mobile@upi"
                     />
                   </div>
                   <button 
                     disabled={withdrawLoading}
                     type="submit" 
                     className="w-full bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-brand-500/20"
                   >
                     {withdrawLoading ? 'Processing Request...' : 'Withdraw Securely'}
                   </button>
                   <p className="text-[10px] text-center text-slate-400 font-medium">Limits: 1 Request/Day • Processing time: ~30 mins</p>
                 </form>
               </div>

               {/* Withdrawal History (Requests) */}
               <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                 <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                   <History size={20} className="text-slate-500" /> Request History
                 </h3>
                 
                 {withdrawRequests.length === 0 ? (
                   <div className="text-center py-8 text-slate-400 text-sm">No withdrawal history found.</div>
                 ) : (
                   <div className="space-y-3">
                     {withdrawRequests.map(req => (
                       <div key={req.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                         <div>
                           <div className="flex items-center gap-2">
                             <span className="font-bold text-slate-800">₹{req.amount}</span>
                             <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                               req.status === 'approved' ? 'bg-green-100 text-green-700' : 
                               req.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                             }`}>
                               {req.status}
                             </span>
                           </div>
                           <p className="text-xs text-slate-400 mt-1">{req.createdAt}</p>
                           {req.status === 'rejected' && req.rejectionReason && (
                             <p className="text-xs text-red-500 mt-1 font-medium">Reason: {req.rejectionReason}</p>
                           )}
                         </div>
                         <div className="text-right text-xs text-slate-500 font-mono">
                           ID: {req.id.slice(-6)}
                         </div>
                       </div>
                     ))}
                   </div>
                 )}
               </div>
            </div>
          )}

          {/* VIEW: REFERRAL */}
          {view === 'REFERRAL' && !user?.isAdmin && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-center">
                 <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-4">
                   <Users className="text-brand-500" size={32} />
                 </div>
                 <h2 className="text-2xl font-black text-slate-800">Refer & Earn</h2>
                 <p className="text-slate-500 text-sm mt-2 max-w-sm mx-auto">
                   Invite your friends to Skill Play Arena. When they sign up using your code, you earn bonus cash!
                 </p>
                 
                 <div className="mt-8 bg-slate-50 rounded-xl p-4 border border-dashed border-brand-300 relative">
                   <p className="text-xs text-slate-400 uppercase font-bold tracking-widest mb-1">Your Referral Code</p>
                   <p className="text-3xl font-mono font-bold text-slate-800 tracking-wider">{user?.referralCode}</p>
                   <button 
                     onClick={() => { navigator.clipboard.writeText(user?.referralCode || ''); showNotification('Code Copied!'); }}
                     className="absolute right-4 top-1/2 -translate-y-1/2 p-2 hover:bg-slate-200 rounded-lg text-slate-500 transition"
                   >
                     <Copy size={20} />
                   </button>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm text-center">
                   <p className="text-3xl font-black text-brand-600">{user?.referralCount || 0}</p>
                   <p className="text-xs font-bold text-slate-400 uppercase mt-1">Total Referrals</p>
                 </div>
                 <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm text-center">
                   <p className="text-3xl font-black text-green-500">₹{user?.referralEarnings || 0}</p>
                   <p className="text-xs font-bold text-slate-400 uppercase mt-1">Total Earnings</p>
                 </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <h4 className="font-bold text-blue-900 mb-2 flex items-center gap-2"><CheckCircle size={16}/> How it works</h4>
                <ul className="text-sm text-blue-800 space-y-2 pl-4 list-disc marker:text-blue-500">
                  <li>Share your unique code with friends.</li>
                  <li>They must enter your code during signup.</li>
                  <li>You get ₹{systemSettings.referralBonus} instantly per verified user.</li>
                </ul>
              </div>
            </div>
          )}

          {/* VIEW: ADMIN PANEL */}
          {view === 'ADMIN' && user?.isAdmin && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <ShieldCheck className="text-brand-600" /> Admin Panel
              </h2>

              {/* DASHBOARD TAB */}
              {adminView === 'DASHBOARD' && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                    <p className="text-slate-400 text-xs font-bold uppercase">Total Users</p>
                    <p className="text-2xl font-bold text-slate-800">{allUsers.length}</p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                    <p className="text-slate-400 text-xs font-bold uppercase">Pending Withdrawals</p>
                    <p className="text-2xl font-bold text-orange-500">
                      {withdrawRequests.filter(r => r.status === 'pending').length}
                    </p>
                  </div>
                </div>
              )}

              {/* USERS TAB */}
              {adminView === 'USERS' && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                  <div className="p-4 border-b border-slate-100 font-bold text-slate-700">Registered Users</div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-600">
                      <thead className="text-xs text-slate-400 uppercase bg-slate-50">
                        <tr>
                          <th className="px-4 py-3">Name</th>
                          <th className="px-4 py-3">Mobile</th>
                          <th className="px-4 py-3">Wallet</th>
                          <th className="px-4 py-3">Ref Count</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allUsers.map(u => (
                          <tr key={u.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-slate-800">{u.name}</td>
                            <td className="px-4 py-3">{u.mobile}</td>
                            <td className="px-4 py-3 font-mono">₹{u.walletBalance}</td>
                            <td className="px-4 py-3">{u.referralCount || 0}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${u.status === 'blocked' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                {u.status || 'active'}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              {!u.isAdmin && (
                                <button 
                                  onClick={() => toggleUserStatus(u.id)}
                                  className="text-xs text-blue-600 hover:underline font-bold"
                                >
                                  {u.status === 'blocked' ? 'Unblock' : 'Block'}
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* WITHDRAWS TAB */}
              {adminView === 'WITHDRAWS' && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                  <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                    <span className="font-bold text-slate-700">Withdrawal Requests</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-600">
                      <thead className="text-xs text-slate-400 uppercase bg-slate-50">
                        <tr>
                          <th className="px-4 py-3">User</th>
                          <th className="px-4 py-3">Mobile</th>
                          <th className="px-4 py-3">UPI ID</th>
                          <th className="px-4 py-3">Amount</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Time</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {withdrawRequests.length === 0 ? (
                           <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No requests found</td></tr>
                        ) : (
                          withdrawRequests.map(req => (
                            <tr key={req.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                              <td className="px-4 py-3 font-medium text-slate-800">{req.userName}</td>
                              <td className="px-4 py-3">{req.mobile}</td>
                              <td className="px-4 py-3 font-mono text-xs">{req.upiId}</td>
                              <td className="px-4 py-3 font-bold text-slate-800">₹{req.amount}</td>
                              <td className="px-4 py-3">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                  req.status === 'approved' ? 'bg-green-100 text-green-700' : 
                                  req.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                }`}>
                                  {req.status}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-xs">{req.createdAt}</td>
                              <td className="px-4 py-3 text-right">
                                {req.status === 'pending' && (
                                  <div className="flex justify-end gap-2">
                                    <button 
                                      onClick={() => handleAdminWithdrawAction(req.id, 'APPROVE')}
                                      className="p-1.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition"
                                      title="Approve"
                                    >
                                      <Check size={16} />
                                    </button>
                                    <button 
                                      onClick={() => initiateReject(req.id)}
                                      className="p-1.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition"
                                      title="Reject"
                                    >
                                      <X size={16} />
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default App;