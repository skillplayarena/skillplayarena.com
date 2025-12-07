
import React, { useState, useEffect } from 'react';
import { ViewState, User, GameType, Transaction, WithdrawRequest } from './types';
import { GameArena } from './views/GameArena';
import { INITIAL_USER, DAILY_MISSIONS, MOCK_LEADERBOARD, MOCK_TRANSACTIONS, MOCK_WITHDRAW_REQUESTS, getLeaderboard, processWithdrawal } from './services/mockService';
import { AdModal } from './components/AdModal';
import { 
  Home, 
  Gamepad2, 
  Wallet, 
  Trophy, 
  Users, 
  LogOut, 
  ShieldCheck, 
  LayoutDashboard, 
  ChevronRight,
  Target,
  Dice5,
  IndianRupee,
  CheckCircle,
  Clock,
  Menu,
  X,
  CreditCard,
  History,
  AlertCircle,
  Gift,
  Lock,
  Mail,
  Smartphone,
  AlertTriangle,
  Ban,
  Check,
  Search,
  Settings,
  Save,
  FileText
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const App = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<ViewState>('AUTH');
  
  // Admin Sub-Views
  const [adminView, setAdminView] = useState<'DASHBOARD' | 'USERS' | 'WITHDRAWS' | 'SETTINGS'>('DASHBOARD');

  const [activeGame, setActiveGame] = useState<GameType | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
  const [withdrawRequests, setWithdrawRequests] = useState<WithdrawRequest[]>(MOCK_WITHDRAW_REQUESTS);

  // Form States
  const [authMode, setAuthMode] = useState<'USER' | 'ADMIN'>('USER');
  const [loginMobile, setLoginMobile] = useState('');
  const [loginOtp, setLoginOtp] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawUpi, setWithdrawUpi] = useState('');
  const [withdrawLoading, setWithdrawLoading] = useState(false);

  // Rejection Logic State
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedWithdrawId, setSelectedWithdrawId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // --- ADMIN STATE MANAGEMENT ---
  const [adminStats] = useState([
    { name: 'Mon', users: 400 },
    { name: 'Tue', users: 300 },
    { name: 'Wed', users: 550 },
    { name: 'Thu', users: 450 },
    { name: 'Fri', users: 600 },
    { name: 'Sat', users: 800 },
    { name: 'Sun', users: 750 },
  ]);

  const [adminUsers, setAdminUsers] = useState([
    { id: 'u1', name: 'Rahul Sharma', mobile: '9876543210', balance: 45, status: 'ACTIVE', games: 154, referralCount: 12 },
    { id: 'u2', name: 'Amit Verma', mobile: '9812345678', balance: 120, status: 'BLOCKED', games: 23, referralCount: 0 },
    { id: 'u3', name: 'Priya Singh', mobile: '7894561230', balance: 15, status: 'ACTIVE', games: 89, referralCount: 5 },
    { id: 'u4', name: 'Vikram Das', mobile: '8855223366', balance: 250, status: 'ACTIVE', games: 312, referralCount: 45 },
    { id: 'u5', name: 'Sneha Gupta', mobile: '9988776655', balance: 5, status: 'ACTIVE', games: 4, referralCount: 1 },
    { id: 'u6', name: 'Mohit Kumar', mobile: '8877665544', balance: 0, status: 'ACTIVE', games: 0, referralCount: 0 },
  ]);

  const [systemSettings, setSystemSettings] = useState({
    missionReward6: 2,
    missionReward8: 3,
    missionReward10: 5,
    minWithdraw: 5,
    maxWithdraw: 250,
    leaderboardPool: 200,
  });

  const [withdrawFilter, setWithdrawFilter] = useState<'PENDING' | 'HISTORY'>('PENDING');

  useEffect(() => {
    // Check local storage for persistent login
    const storedUser = localStorage.getItem('skillplay_user');
    if (storedUser) {
      let parsedUser = JSON.parse(storedUser);
      
      // DAILY RESET LOGIC
      const today = new Date().toDateString();
      if (parsedUser.role !== 'admin' && parsedUser.lastActiveDate !== today) {
        parsedUser = {
          ...parsedUser,
          gamesPlayedToday: 0,
          missionsClaimed: [], // Reset claimed rewards
          lastActiveDate: today
        };
        localStorage.setItem('skillplay_user', JSON.stringify(parsedUser));
        setTimeout(() => showNotification('Daily Missions Reset! New day started.'), 1000);
      }

      setUser(parsedUser);
      // Redirect based on role
      if (parsedUser.isAdmin || parsedUser.role === 'admin') {
        setView('ADMIN');
        setAdminView('DASHBOARD');
      } else {
        setView('HOME');
      }
    }
  }, []);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    if (authMode === 'ADMIN') {
      // Admin Login Logic (Mobile + Password)
      // Strict Check for Specific Admin Mobile Number 9315487676
      if (loginMobile === '9315487676' && loginPassword === 'Rohit73092@') {
        const adminUser: User = {
          ...INITIAL_USER,
          id: 'admin_primary',
          name: 'Admin', // Set as Admin
          email: '',
          mobile: '9315487676',
          role: 'admin', // Explicitly set as 'admin'
          isAdmin: true, // Explicitly set isAdmin true
          status: 'active', // Set status to active
          walletBalance: 0,
          avatarUrl: 'https://ui-avatars.com/api/?name=Admin&background=0f172a&color=fff'
        };
        setUser(adminUser);
        localStorage.setItem('skillplay_user', JSON.stringify(adminUser));
        
        // Redirect to Admin Panel
        setView('ADMIN');
        setAdminView('DASHBOARD');
        
        showNotification('Welcome Super Admin');
      } else {
        showNotification('Invalid Admin Credentials');
      }
      return;
    }

    // User Login Logic
    if (!isOtpSent) {
      if (loginMobile.length === 10) setIsOtpSent(true);
      else showNotification('Invalid mobile number');
    } else {
      if (loginOtp === '1234') {
        // Mock DB Check for New vs Returning User
        const registeredUsers = JSON.parse(localStorage.getItem('skillplay_registered_users') || '[]');
        const isNewUser = !registeredUsers.includes(loginMobile);
        
        let currentUser: User;
        const today = new Date().toDateString();

        if (isNewUser) {
          // SIGNUP FLOW - Give Bonus
          // Create real user profile (No Demo Text)
          currentUser = { 
            ...INITIAL_USER, 
            id: `user_${loginMobile}`,
            name: `Player ${loginMobile.slice(-4)}`, // Generate realistic player name
            mobile: loginMobile, 
            walletBalance: 1, 
            role: 'user', 
            isAdmin: false,
            status: 'active',
            referralCode: `REF${loginMobile.slice(-4)}${Math.floor(Math.random()*99)}`,
            lastActiveDate: today 
          };
          
          // Add Bonus Transaction
          const bonusTx: Transaction = {
            id: `tx_${Date.now()}`,
            userId: currentUser.id,
            amount: 1,
            type: 'CREDIT',
            source: 'SIGNUP_BONUS',
            status: 'SUCCESS',
            date: new Date().toLocaleString()
          };
          setTransactions(prev => [bonusTx, ...prev]);
          
          // Register user
          localStorage.setItem('skillplay_registered_users', JSON.stringify([...registeredUsers, loginMobile]));
          showNotification('Welcome! ₹1 Signup Bonus Added.');
        } else {
          // Returning User
           currentUser = { 
            ...INITIAL_USER, 
            id: `user_${loginMobile}`,
            name: `Player ${loginMobile.slice(-4)}`,
            mobile: loginMobile, 
            walletBalance: 0, 
            role: 'user', 
            isAdmin: false,
            status: 'active',
            lastActiveDate: today
          };
          showNotification(`Welcome Back, Player ${loginMobile.slice(-4)}`);
        }

        setUser(currentUser);
        localStorage.setItem('skillplay_user', JSON.stringify(currentUser));
        setView('HOME');
      } else {
        showNotification('Invalid OTP (Use 1234)');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('skillplay_user');
    setUser(null);
    setView('AUTH');
    setLoginMobile('');
    setLoginOtp('');
    setLoginPassword('');
    setIsOtpSent(false);
    setAuthMode('USER');
    setAdminView('DASHBOARD');
  };

  const handleGameComplete = (winner: 'USER' | 'OPPONENT') => {
    if (user && winner === 'USER') {
      const updatedUser = {
        ...user,
        gamesPlayedToday: user.gamesPlayedToday + 1
      };
      setUser(updatedUser);
      localStorage.setItem('skillplay_user', JSON.stringify(updatedUser));
      showNotification('Game Finished! Stats Updated.');
    } else {
       if (user) {
        const updatedUser = {
            ...user,
            gamesPlayedToday: user.gamesPlayedToday + 1
        };
        setUser(updatedUser);
        localStorage.setItem('skillplay_user', JSON.stringify(updatedUser));
        showNotification('Game Finished! +1 Game Count');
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
    setTransactions(prev => [rewardTx, ...prev]);

    const updatedUser = {
      ...user,
      walletBalance: user.walletBalance + reward,
      missionsClaimed: [...user.missionsClaimed, missionId]
    };
    setUser(updatedUser);
    localStorage.setItem('skillplay_user', JSON.stringify(updatedUser));
    showNotification(`₹${reward} Added to Wallet!`);
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(withdrawAmount);
    if (!user) return;
    
    if (amount < systemSettings.minWithdraw || amount > systemSettings.maxWithdraw) {
      showNotification(`Amount must be between ₹${systemSettings.minWithdraw} and ₹${systemSettings.maxWithdraw}`);
      return;
    }
    if (amount > user.walletBalance) {
      showNotification('Insufficient balance');
      return;
    }
    
    setWithdrawLoading(true);
    await processWithdrawal(amount);
    
    const timestamp = new Date().toLocaleString();

    // 1. Create Transaction (Debit)
    const withdrawTx: Transaction = {
      id: `tx_withdraw_${Date.now()}`,
      userId: user.id,
      amount: amount,
      type: 'DEBIT',
      source: 'WITHDRAWAL',
      status: 'PENDING',
      date: timestamp
    };
    setTransactions(prev => [withdrawTx, ...prev]);

    // 2. Create Withdraw Request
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
    setWithdrawRequests(prev => [newRequest, ...prev]);

    // 3. Update User Wallet
    const updatedUser = {
      ...user,
      walletBalance: user.walletBalance - amount
    };
    setUser(updatedUser);
    localStorage.setItem('skillplay_user', JSON.stringify(updatedUser));
    
    setWithdrawLoading(false);
    showNotification('Withdrawal Request Submitted!');
    setWithdrawAmount('');
    setWithdrawUpi('');
  };

  // --- ADMIN ACTIONS ---
  const toggleUserStatus = (userId: string) => {
    setAdminUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const newStatus = u.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
        showNotification(`User ${u.name} is now ${newStatus}`);
        return { ...u, status: newStatus };
      }
      return u;
    }));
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

    setWithdrawRequests(prev => prev.map(w => {
      if (w.id === withdrawId) {
        return { 
          ...w, 
          status: action === 'APPROVE' ? 'approved' : 'rejected',
          processedAt: timestamp,
          rejectionReason: reason
        };
      }
      return w;
    }));

    // If REJECTED, Refund the amount to the user
    if (action === 'REJECT') {
      const request = withdrawRequests.find(w => w.id === withdrawId);
      if (request) {
        // Find if this is the currently logged in user (unlikely for admin, but good for local simulation if testing)
        // In a real app, backend would update the user balance. Here we just log the transaction.
        
        // Add Refund Transaction
        const refundTx: Transaction = {
          id: `tx_refund_${Date.now()}`,
          userId: request.userId,
          amount: request.amount,
          type: 'CREDIT',
          source: 'REFUND',
          status: 'SUCCESS',
          date: timestamp
        };
        setTransactions(prev => [refundTx, ...prev]);

        // Note: In this local simulation, we can't easily update the localStorage of another user without complex logic.
        // We assume the backend handles the balance update. 
        // However, if we were the user, we would see the transaction.
        showNotification(`Request Rejected. Refund processed.`);
      }
    } else {
      showNotification(`Request Approved Successfully.`);
    }
  };

  const NavItem = ({ icon: Icon, label, onClick, isActive }: { icon: any, label: string, onClick: () => void, isActive: boolean }) => (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 w-full rounded-xl transition-colors ${isActive ? 'bg-brand-500 text-white shadow-lg' : 'text-slate-600 hover:bg-slate-100'}`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  // --- Views ---

  if (activeGame) {
    return <GameArena gameType={activeGame} onExit={() => setActiveGame(null)} onComplete={handleGameComplete} />;
  }

  if (view === 'AUTH') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-6 relative overflow-hidden">
        {/* Decorative Background */}
        <div className="absolute top-0 left-0 w-full h-64 bg-brand-600 rounded-b-[3rem] z-0 shadow-xl"></div>
        
        <div className="z-10 bg-white w-full max-w-sm rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
          
          <div className="p-8 pb-4 text-center">
             <div className="w-16 h-16 bg-brand-500 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg transform rotate-3">
              <Gamepad2 className="text-white w-10 h-10" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">SkillPlay Arena</h1>
            <p className="text-slate-500 text-sm mt-1">Play Fair. Win Real.</p>
          </div>

          {authMode === 'USER' && (
            <div className="mx-6 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl p-3 shadow-lg shadow-orange-200 transform hover:scale-[1.02] transition">
              <div className="flex items-center gap-3 text-white">
                <div className="bg-white/20 p-2 rounded-lg">
                  <Gift size={24} className="animate-bounce" />
                </div>
                <div>
                  <p className="font-bold text-sm leading-tight">New User Offer</p>
                  <p className="text-xs font-medium opacity-90">Signup Now & Get ₹1 Real Bonus in Wallet!</p>
                </div>
              </div>
            </div>
          )}

          <div className="p-8 pt-6">
            <form onSubmit={handleLogin} className="space-y-4">
              
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                  {authMode === 'ADMIN' ? 'Admin Mobile Number' : 'Mobile Number'}
                </label>
                <div className="relative">
                  {authMode === 'ADMIN' ? (
                     <Smartphone className="absolute left-3 top-3 text-slate-400" size={16} />
                  ) : (
                     <span className="absolute left-3 top-3 text-slate-400 font-bold">+91</span>
                  )}
                  <input 
                    type="tel" 
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                    placeholder={authMode === 'ADMIN' ? "9315487676" : "9876543210"}
                    value={loginMobile}
                    onChange={(e) => setLoginMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    disabled={isOtpSent && authMode === 'USER'}
                  />
                </div>
              </div>

              {authMode === 'USER' && (
                <>
                  {isOtpSent ? (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                      <label className="block text-xs font-bold text-slate-600 uppercase mb-1">OTP</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-center tracking-widest font-bold text-lg"
                        placeholder="• • • •"
                        maxLength={4}
                        value={loginOtp}
                        onChange={(e) => setLoginOtp(e.target.value)}
                      />
                      <p className="text-xs text-center text-slate-400 mt-2">Enter '1234' to verify</p>
                    </div>
                  ) : null}
                </>
              )}

              {authMode === 'ADMIN' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3.5 text-slate-400" size={16} />
                      <input 
                        type="password" 
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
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
                className={`w-full text-white font-bold py-3.5 rounded-xl shadow-lg transition-all active:scale-95 ${authMode === 'ADMIN' ? 'bg-slate-800 hover:bg-slate-900 shadow-slate-800/30' : 'bg-brand-600 hover:bg-brand-700 shadow-brand-500/30'}`}
              >
                {authMode === 'USER' ? (isOtpSent ? 'Verify & Login' : 'Get OTP') : 'Login Securely'}
              </button>

              {authMode === 'USER' && (
                <div className="mt-4 flex items-start gap-2 text-[10px] text-green-700 bg-green-50 p-2 rounded-lg border border-green-100">
                  <CheckCircle size={14} className="shrink-0 mt-0.5" />
                  <p>Successful registration ke baad ₹1 signup bonus turant wallet me credit ho jayega.</p>
                </div>
              )}
            </form>

            <div className="mt-6 border-t border-slate-100 pt-4 text-center">
              {authMode === 'USER' ? (
                <button 
                  onClick={() => { setAuthMode('ADMIN'); setLoginMobile(''); setIsOtpSent(false); }}
                  className="text-xs font-bold text-slate-400 hover:text-slate-600 transition flex items-center justify-center gap-1 mx-auto"
                >
                  <ShieldCheck size={14} /> Admin Login
                </button>
              ) : (
                <button 
                  onClick={() => { setAuthMode('USER'); setLoginMobile(''); setLoginPassword(''); }}
                  className="text-xs font-bold text-brand-500 hover:text-brand-600 transition flex items-center justify-center gap-1 mx-auto"
                >
                  <Smartphone size={14} /> Back to User Login
                </button>
              )}
            </div>

            {authMode === 'USER' && (
              <div className="mt-4 space-y-4">
                 <div className="text-[10px] text-slate-400 text-center leading-relaxed">
                   <span className="font-bold text-slate-500">Note:</span> Signup bonus sirf new users ke liye valid hai. One user, one bonus. Fraud activity par bonus cancel ho sakta hai.
                 </div>
                 
                 <div className="text-[10px] text-slate-500 text-center bg-slate-50 p-2 rounded-lg border border-slate-100 italic">
                   "₹1 signup bonus real hai, wallet me directly credit hota hai — koi tricks nahi, koi hidden condition nahi."
                 </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // App Layout
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-2 animate-in slide-in-from-top-4 fade-in">
          <CheckCircle size={18} className="text-green-400" />
          <span className="text-sm font-medium">{notification}</span>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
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
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 h-full p-6">
        <div className="flex items-center gap-3 px-2 mb-10">
          <div className="w-10 h-10 bg-brand-600 rounded-lg flex items-center justify-center">
            <Gamepad2 className="text-white" size={24} />
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-800">SkillPlay</span>
        </div>

        <nav className="flex-1 space-y-2">
          {user?.isAdmin ? (
            <>
              <NavItem 
                icon={LayoutDashboard} 
                label="Dashboard" 
                isActive={adminView === 'DASHBOARD'}
                onClick={() => setAdminView('DASHBOARD')} 
              />
              <NavItem 
                icon={Users} 
                label="User Management" 
                isActive={adminView === 'USERS'}
                onClick={() => setAdminView('USERS')} 
              />
              <NavItem 
                icon={CreditCard} 
                label="Withdrawals" 
                isActive={adminView === 'WITHDRAWS'}
                onClick={() => setAdminView('WITHDRAWS')} 
              />
              <NavItem 
                icon={Settings} 
                label="System Settings" 
                isActive={adminView === 'SETTINGS'}
                onClick={() => setAdminView('SETTINGS')} 
              />
            </>
          ) : (
            <>
              <NavItem icon={Home} label="Home" isActive={view === 'HOME'} onClick={() => setView('HOME')} />
              <NavItem icon={Target} label="Missions" isActive={view === 'MISSIONS'} onClick={() => setView('MISSIONS')} />
              <NavItem icon={Wallet} label="Wallet" isActive={view === 'WALLET'} onClick={() => setView('WALLET')} />
              <NavItem icon={Trophy} label="Leaderboard" isActive={view === 'LEADERBOARD'} onClick={() => setView('LEADERBOARD')} />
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
      <div className="md:hidden fixed top-0 w-full bg-white z-30 border-b border-slate-200 px-4 py-3 flex justify-between items-center">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
            <Gamepad2 className="text-white" size={18} />
          </div>
          <span className="font-bold text-lg text-slate-800">SkillPlay</span>
        </div>
        <button onClick={() => setMobileMenuOpen(true)} className="p-2 text-slate-600">
          <Menu size={24} />
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm md:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="absolute right-0 top-0 h-full w-64 bg-white p-6 shadow-2xl animate-in slide-in-from-right" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-8">
              <span className="font-bold text-lg">Menu</span>
              <button onClick={() => setMobileMenuOpen(false)}><X size={24} /></button>
            </div>
            <nav className="space-y-2">
              {user?.isAdmin ? (
                <>
                  <NavItem 
                    icon={LayoutDashboard} 
                    label="Dashboard" 
                    isActive={adminView === 'DASHBOARD'}
                    onClick={() => { setAdminView('DASHBOARD'); setMobileMenuOpen(false); }} 
                  />
                  <NavItem 
                    icon={Users} 
                    label="User Management" 
                    isActive={adminView === 'USERS'}
                    onClick={() => { setAdminView('USERS'); setMobileMenuOpen(false); }} 
                  />
                  <NavItem 
                    icon={CreditCard} 
                    label="Withdrawals" 
                    isActive={adminView === 'WITHDRAWS'}
                    onClick={() => { setAdminView('WITHDRAWS'); setMobileMenuOpen(false); }} 
                  />
                   <NavItem 
                    icon={Settings} 
                    label="System Settings" 
                    isActive={adminView === 'SETTINGS'}
                    onClick={() => { setAdminView('SETTINGS'); setMobileMenuOpen(false); }} 
                  />
                </>
              ) : (
                <>
                  <NavItem icon={Home} label="Home" isActive={view === 'HOME'} onClick={() => { setView('HOME'); setMobileMenuOpen(false); }} />
                  <NavItem icon={Target} label="Missions" isActive={view === 'MISSIONS'} onClick={() => { setView('MISSIONS'); setMobileMenuOpen(false); }} />
                  <NavItem icon={Wallet} label="Wallet" isActive={view === 'WALLET'} onClick={() => { setView('WALLET'); setMobileMenuOpen(false); }} />
                  <NavItem icon={Trophy} label="Leaderboard" isActive={view === 'LEADERBOARD'} onClick={() => { setView('LEADERBOARD'); setMobileMenuOpen(false); }} />
                  <NavItem icon={Users} label="Refer & Earn" isActive={view === 'REFERRAL'} onClick={() => { setView('REFERRAL'); setMobileMenuOpen(false); }} />
                </>
              )}
            </nav>
            <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-red-500 mt-8 w-full">
              <LogOut size={20} />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pt-16 md:pt-0 p-4 md:p-8 relative">
        <div className="max-w-4xl mx-auto pb-20 md:pb-0">
          
          {/* Header Stats Bar */}
          <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-3">
              <img src={user?.avatarUrl} alt="Avatar" className="w-10 h-10 rounded-full border border-slate-200" />
              <div>
                <p className="text-sm text-slate-500 font-medium">Hello,</p>
                <p className="font-bold text-slate-800 leading-none">{user?.name}</p>
                {user?.isAdmin && <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Admin</span>}
              </div>
            </div>
            {!user?.isAdmin && (
              <div className="flex items-center gap-4">
                <div 
                  onClick={() => setView('WALLET')}
                  className="flex items-center gap-2 bg-green-50 px-3 py-1.5 rounded-lg border border-green-100 cursor-pointer hover:bg-green-100 transition"
                >
                  <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">₹</div>
                  <span className="font-bold text-green-700">{user?.walletBalance.toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>

          {/* VIEW: HOME */}
          {view === 'HOME' && !user?.isAdmin && (
            <div className="space-y-6">
              {/* Promo Banner */}
              <div className="bg-gradient-to-r from-brand-600 to-indigo-600 rounded-3xl p-6 text-white shadow-xl shadow-brand-500/20 relative overflow-hidden">
                <div className="absolute right-0 top-0 opacity-10 transform translate-x-10 -translate-y-10">
                  <Gamepad2 size={150} />
                </div>
                <h2 className="text-2xl font-bold mb-2">Daily Mission Active!</h2>
                <p className="opacity-90 mb-4 max-w-xs text-sm">Play 10 games today to unlock ₹{systemSettings.missionReward10} instantly.</p>
                <div className="flex gap-3">
                  <button onClick={() => setView('MISSIONS')} className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-semibold backdrop-blur-sm transition">View Status</button>
                  <button onClick={() => setView('REFERRAL')} className="bg-white text-brand-700 px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition hover:bg-brand-50">Invite Friends</button>
                </div>
              </div>

              <h3 className="font-bold text-lg text-slate-800">Play Now</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Ludo Card */}
                <div onClick={() => setActiveGame('LUDO')} className="group bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md transition cursor-pointer relative overflow-hidden">
                  <div className="absolute right-4 top-4 bg-pink-100 text-pink-600 p-2 rounded-full group-hover:bg-pink-600 group-hover:text-white transition-colors">
                    <Dice5 size={24} />
                  </div>
                  <div className="mt-8">
                    <h4 className="font-bold text-xl text-slate-800">Ludo Classic</h4>
                    <p className="text-slate-500 text-sm mt-1">2 Player • Quick Match</p>
                    <div className="mt-4 inline-flex items-center text-brand-600 font-semibold text-sm">
                      Start Game <ChevronRight size={16} />
                    </div>
                  </div>
                </div>

                {/* Carrom Card */}
                <div onClick={() => setActiveGame('CARROM')} className="group bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md transition cursor-pointer relative overflow-hidden">
                  <div className="absolute right-4 top-4 bg-orange-100 text-orange-600 p-2 rounded-full group-hover:bg-orange-600 group-hover:text-white transition-colors">
                    <Target size={24} />
                  </div>
                  <div className="mt-8">
                    <h4 className="font-bold text-xl text-slate-800">Carrom Pro</h4>
                    <p className="text-slate-500 text-sm mt-1">1v1 Strike • Skill Based</p>
                    <div className="mt-4 inline-flex items-center text-brand-600 font-semibold text-sm">
                      Start Game <ChevronRight size={16} />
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
                 <h2 className="text-2xl font-bold text-slate-800">Daily Missions</h2>
                 <span className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full flex items-center gap-1">
                   <Clock size={14} /> Resets Daily
                 </span>
               </div>
               
               <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-center">
                 <span className="text-sm text-slate-500 uppercase font-bold tracking-wider">Games Played Today</span>
                 <div className="text-5xl font-bold text-brand-600 mt-2 mb-1">{user?.gamesPlayedToday}</div>
                 <p className="text-slate-400 text-sm">Keep playing to unlock rewards</p>
               </div>

               {/* Single Claim Warning */}
               <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex gap-3 text-sm text-orange-800">
                  <AlertTriangle size={24} className="shrink-0 text-orange-600" />
                  <div>
                    <p className="font-bold text-orange-900">Important: One Claim Per Day</p>
                    <p className="mt-1 leading-relaxed opacity-90">
                      You can claim only <span className="font-bold">ONE reward per day</span>. 
                      If you claim a lower amount now, you cannot claim a higher reward later today.
                    </p>
                  </div>
               </div>

               <div className="space-y-4">
                 {[
                   { id: 1, req: 6, reward: systemSettings.missionReward6, desc: "Play 6 Games" },
                   { id: 2, req: 8, reward: systemSettings.missionReward8, desc: "Play 8 Games" },
                   { id: 3, req: 10, reward: systemSettings.missionReward10, desc: "Play 10 Games" },
                 ].map((mission) => {
                   const progress = Math.min((user?.gamesPlayedToday || 0) / mission.req * 100, 100);
                   const isCompleted = (user?.gamesPlayedToday || 0) >= mission.req;
                   const isClaimed = user?.missionsClaimed.includes(mission.id);
                   const hasClaimedAnyToday = (user?.missionsClaimed.length || 0) > 0;

                   return (
                     <div key={mission.id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center justify-between gap-4">
                       <div className="flex-1">
                         <div className="flex justify-between mb-2">
                           <h4 className="font-bold text-slate-800">{mission.desc}</h4>
                           <span className="font-bold text-green-600">₹{mission.reward}</span>
                         </div>
                         <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                           <div className="h-full bg-brand-500 transition-all duration-500" style={{ width: `${progress}%` }}></div>
                         </div>
                         <p className="text-xs text-slate-400 mt-2">{user?.gamesPlayedToday} / {mission.req} completed</p>
                       </div>
                       
                       <button
                         onClick={() => !hasClaimedAnyToday && isCompleted && claimMission(mission.id, mission.reward)}
                         disabled={!isCompleted || (hasClaimedAnyToday && !isClaimed)}
                         className={`px-4 py-2 rounded-xl text-sm font-bold min-w-[100px] transition border ${
                           isClaimed 
                             ? 'bg-green-100 text-green-700 border-green-200 cursor-default' 
                             : hasClaimedAnyToday
                               ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed' // Locked because daily limit reached
                               : isCompleted 
                                 ? 'bg-brand-600 text-white border-brand-600 hover:bg-brand-700 shadow-lg shadow-brand-500/30' 
                                 : 'bg-slate-50 text-slate-400 border-slate-100 cursor-not-allowed'
                         }`}
                       >
                         {isClaimed ? 'Claimed' : (hasClaimedAnyToday ? 'Locked' : 'Claim')}
                       </button>
                     </div>
                   );
                 })}
               </div>
               
               <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex gap-3 text-sm text-yellow-800">
                 <AlertCircle size={20} className="shrink-0" />
                 <p>Rewards must be claimed manually. Missions reset every 24 hours.</p>
               </div>
             </div>
          )}

          {/* VIEW: WALLET */}
          {view === 'WALLET' && !user?.isAdmin && (
            <div className="space-y-6">
               <h2 className="text-2xl font-bold text-slate-800">My Wallet</h2>
               
               <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
                 <div className="absolute right-0 bottom-0 opacity-10">
                   <IndianRupee size={200} />
                 </div>
                 <p className="text-slate-400 text-sm font-medium">Total Balance</p>
                 <h1 className="text-4xl font-bold mt-2">₹ {user?.walletBalance.toFixed(2)}</h1>
                 
                 <div className="mt-8 border-t border-slate-700 pt-4 flex gap-8">
                   <div>
                     <p className="text-xs text-slate-400">Winnings</p>
                     <p className="font-bold">₹ {(user?.walletBalance || 0) * 0.8}</p>
                   </div>
                   <div>
                     <p className="text-xs text-slate-400">Bonus</p>
                     <p className="font-bold">₹ {(user?.walletBalance || 0) * 0.2}</p>
                   </div>
                 </div>
               </div>

               {/* Withdraw Form */}
               <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                 <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                   <CreditCard size={20} className="text-brand-500" /> Withdraw Money
                 </h3>
                 <form onSubmit={handleWithdraw} className="space-y-4">
                   <div>
                     <label className="block text-xs font-bold text-slate-500 mb-1">Amount (₹{systemSettings.minWithdraw} - ₹{systemSettings.maxWithdraw})</label>
                     <input 
                       type="number" 
                       value={withdrawAmount}
                       onChange={e => setWithdrawAmount(e.target.value)}
                       className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                       placeholder="Enter amount"
                     />
                   </div>
                   <div>
                     <label className="block text-xs font-bold text-slate-500 mb-1">UPI ID</label>
                     <input 
                       type="text" 
                       value={withdrawUpi}
                       onChange={e => setWithdrawUpi(e.target.value)}
                       className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                       placeholder="example@upi"
                     />
                   </div>
                   <button 
                     disabled={withdrawLoading}
                     type="submit" 
                     className="w-full bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl transition"
                   >
                     {withdrawLoading ? 'Processing...' : 'Withdraw Now'}
                   </button>
                   <p className="text-xs text-center text-slate-400">1 Withdraw per day allowed. Credits in 30 mins.</p>
                 </form>
               </div>

               {/* Withdrawal History (Requests) */}
               <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                   <FileText size={20} className="text-slate-500" /> Withdrawal History
                  </h3>
                  <div className="space-y-4">
                    {withdrawRequests.filter(w => w.userId === user?.id).map(w => (
                      <div key={w.id} className="flex justify-between items-center border-b border-slate-50 pb-3 last:border-0 last:pb-0">
                        <div>
                           <p className="font-bold text-sm text-slate-700">Withdraw to {w.upiId}</p>
                           <p className="text-xs text-slate-400">{w.createdAt}</p>
                           {w.rejectionReason && <p className="text-[10px] text-red-500 mt-1">Reason: {w.rejectionReason}</p>}
                        </div>
                        <div className="text-right">
                           <p className="font-bold text-slate-800">₹{w.amount}</p>
                           <span className={`text-[10px] font-bold uppercase ${
                              w.status === 'approved' ? 'text-green-600' :
                              w.status === 'rejected' ? 'text-red-600' : 'text-orange-500'
                           }`}>
                              {w.status}
                           </span>
                        </div>
                      </div>
                    ))}
                    {withdrawRequests.filter(w => w.userId === user?.id).length === 0 && (
                       <p className="text-center text-slate-400 text-sm py-2">No withdrawal requests found.</p>
                    )}
                  </div>
               </div>

               {/* Transaction History */}
               <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                   <History size={20} className="text-slate-500" /> Wallet Activity
                  </h3>
                  <div className="space-y-4">
                    {transactions.map(t => (
                      <div key={t.id} className="flex justify-between items-center border-b border-slate-50 pb-3 last:border-0 last:pb-0">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${t.type === 'CREDIT' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                            {t.type === 'CREDIT' ? '+' : '-'}
                          </div>
                          <div>
                            <p className="font-bold text-sm text-slate-700">{t.source.replace('_', ' ')}</p>
                            <p className="text-xs text-slate-400">{t.date}</p>
                          </div>
                        </div>
                        <span className={`font-bold ${t.type === 'CREDIT' ? 'text-green-600' : 'text-slate-800'}`}>
                          {t.type === 'CREDIT' ? '+' : '-'} ₹{t.amount}
                        </span>
                      </div>
                    ))}
                    {transactions.length === 0 && (
                      <p className="text-center text-slate-400 text-sm py-4">No transactions yet.</p>
                    )}
                  </div>
               </div>
            </div>
          )}

          {/* VIEW: LEADERBOARD */}
          {view === 'LEADERBOARD' && !user?.isAdmin && (
             <div className="space-y-6">
               <div className="bg-purple-600 text-white p-6 rounded-3xl relative overflow-hidden shadow-xl shadow-purple-500/20">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500 rounded-full blur-3xl"></div>
                 <h2 className="text-2xl font-bold mb-1">Daily Champions</h2>
                 <p className="text-purple-200 text-sm">Top 10 players win ₹{systemSettings.leaderboardPool} pool daily!</p>
                 <div className="mt-4 flex gap-4 text-sm font-medium">
                   <div className="bg-white/10 px-3 py-1 rounded-lg">Ends in: 04h 20m</div>
                 </div>
               </div>

               <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                 <div className="flex items-center p-4 bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider">
                   <div className="w-12 text-center">Rank</div>
                   <div className="flex-1">Player</div>
                   <div className="w-16 text-center">Wins</div>
                   <div className="w-16 text-right">Prize</div>
                 </div>
                 {MOCK_LEADERBOARD.map((entry) => (
                   <div key={entry.rank} className={`flex items-center p-4 border-b border-slate-50 ${entry.userId === user?.id ? 'bg-yellow-50' : ''}`}>
                     <div className="w-12 text-center font-bold text-slate-400">
                       {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : `#${entry.rank}`}
                     </div>
                     <div className="flex-1 flex items-center gap-3">
                       <img src={entry.avatarUrl} className="w-8 h-8 rounded-full bg-slate-200" alt="" />
                       <span className="font-semibold text-slate-700">{entry.name} {entry.userId === user?.id && '(You)'}</span>
                     </div>
                     <div className="w-16 text-center font-mono text-slate-600">{entry.wins}</div>
                     <div className="w-16 text-right font-bold text-green-600">₹{entry.prize}</div>
                   </div>
                 ))}
               </div>
             </div>
          )}

           {/* VIEW: REFERRAL */}
           {view === 'REFERRAL' && !user?.isAdmin && (
            <div className="space-y-6 text-center">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <img src="https://picsum.photos/400/200?blur=5" className="w-full h-32 object-cover rounded-xl mb-6 opacity-80" alt="Refer" />
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Invite Friends & Earn</h2>
                <p className="text-slate-500 mb-6">Get ₹2 for every friend who plays 5 games.</p>
                
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 border-dashed mb-6 relative">
                  <p className="text-xs text-slate-400 uppercase font-bold mb-1">Your Referral Code</p>
                  <p className="text-2xl font-bold tracking-widest text-brand-600">{user?.referralCode}</p>
                </div>

                <button 
                  onClick={() => showNotification('Link copied to clipboard!')}
                  className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-brand-500/30 transition"
                >
                  Share via WhatsApp
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-white p-4 rounded-2xl shadow-sm">
                    <p className="text-3xl font-bold text-slate-800">12</p>
                    <p className="text-xs text-slate-400 uppercase font-bold">Total Refers</p>
                 </div>
                 <div className="bg-white p-4 rounded-2xl shadow-sm">
                    <p className="text-3xl font-bold text-green-600">₹24</p>
                    <p className="text-xs text-slate-400 uppercase font-bold">Earned</p>
                 </div>
              </div>
            </div>
           )}

          {/* VIEW: ADMIN PANEL */}
          {view === 'ADMIN' && user?.isAdmin && (
            <div className="space-y-6">
               <div className="bg-slate-800 text-slate-200 p-4 rounded-xl flex items-center justify-between border border-slate-700">
                  <div className="flex items-center gap-3">
                    <img src={user?.avatarUrl} className="w-10 h-10 rounded-full border-2 border-slate-500" alt="Admin" />
                    <div>
                      <p className="text-xs text-slate-400 uppercase font-bold">Logged in as:</p>
                      <p className="text-sm font-bold text-white">{user?.name} ({user?.role === 'admin' ? 'Super Admin' : 'Admin'})</p>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 italic">
                    This panel is only accessible to authorized administrators.
                  </div>
               </div>

               {/* ADMIN: DASHBOARD VIEW */}
               {adminView === 'DASHBOARD' && (
                 <>
                   <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                     <ShieldCheck className="text-brand-600" /> Admin Dashboard
                   </h2>

                   <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                     {[
                       { label: 'Total Users', val: adminUsers.length.toString(), color: 'bg-blue-100 text-blue-700' },
                       { label: 'Pending Withdraw', val: withdrawRequests.filter(w => w.status === 'pending').length.toString(), color: 'bg-orange-100 text-orange-700' },
                       { label: 'Total Payout', val: `₹${withdrawRequests.filter(w=>w.status === 'approved').reduce((sum, w) => sum + w.amount, 0)}`, color: 'bg-green-100 text-green-700' },
                       { label: 'Blocked Users', val: adminUsers.filter(u=>u.status === 'BLOCKED').length.toString(), color: 'bg-red-100 text-red-700' },
                     ].map((stat, i) => (
                       <div key={i} className={`p-4 rounded-2xl ${stat.color}`}>
                         <p className="text-2xl font-bold">{stat.val}</p>
                         <p className="text-xs uppercase font-bold opacity-70">{stat.label}</p>
                       </div>
                     ))}
                   </div>

                   <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-64">
                     <h3 className="font-bold text-sm mb-4">User Growth (Last 7 Days)</h3>
                     <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={adminStats}>
                          <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                          <Tooltip />
                          <Bar dataKey="users" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                        </BarChart>
                     </ResponsiveContainer>
                   </div>
                 </>
               )}

               {/* ADMIN: USERS VIEW */}
               {adminView === 'USERS' && (
                 <>
                    <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                       <Users className="text-brand-600" /> User Management
                    </h2>
                    
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                       <div className="p-4 border-b border-slate-100 flex gap-2">
                         <div className="relative flex-1">
                            <Search className="absolute left-3 top-3 text-slate-400" size={16} />
                            <input 
                              type="text" 
                              placeholder="Search users by name or mobile..."
                              className="w-full pl-10 pr-4 py-2 bg-slate-50 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-500"
                            />
                         </div>
                       </div>
                       <table className="w-full text-sm text-left">
                         <thead className="bg-slate-50 text-slate-500 font-bold">
                           <tr>
                             <th className="p-4">User Details</th>
                             <th className="p-4">Stats</th>
                             <th className="p-4">Wallet</th>
                             <th className="p-4">Status</th>
                             <th className="p-4 text-right">Actions</th>
                           </tr>
                         </thead>
                         <tbody>
                           {adminUsers.map(u => (
                             <tr key={u.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50">
                               <td className="p-4">
                                 <p className="font-bold text-slate-800">{u.name}</p>
                                 <p className="text-xs text-slate-400">{u.mobile}</p>
                                 <p className="text-[10px] text-slate-400">ID: {u.id}</p>
                               </td>
                               <td className="p-4">
                                 <p className="text-xs">Games: <span className="font-bold">{u.games}</span></p>
                                 <p className="text-xs">Refers: <span className="font-bold">{u.referralCount}</span></p>
                               </td>
                               <td className="p-4 font-mono text-green-700 font-bold">₹{u.balance}</td>
                               <td className="p-4">
                                 <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${u.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                   {u.status}
                                 </span>
                               </td>
                               <td className="p-4 text-right">
                                 {u.status === 'ACTIVE' ? (
                                   <button 
                                      onClick={() => toggleUserStatus(u.id)} 
                                      className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition" 
                                      title="Block User"
                                   >
                                     <Ban size={16} />
                                   </button>
                                 ) : (
                                   <button 
                                      onClick={() => toggleUserStatus(u.id)} 
                                      className="text-green-500 hover:bg-green-50 p-2 rounded-lg transition" 
                                      title="Unblock User"
                                   >
                                     <CheckCircle size={16} />
                                   </button>
                                 )}
                               </td>
                             </tr>
                           ))}
                         </tbody>
                       </table>
                    </div>
                 </>
               )}

               {/* ADMIN: WITHDRAWS VIEW */}
               {adminView === 'WITHDRAWS' && (
                 <>
                   <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                     <CreditCard className="text-brand-600" /> Withdraw Requests
                   </h2>
                   
                   <div className="flex gap-2 mb-2">
                     <button 
                      onClick={() => setWithdrawFilter('PENDING')}
                      className={`px-4 py-2 rounded-lg text-sm font-bold ${withdrawFilter === 'PENDING' ? 'bg-slate-800 text-white' : 'bg-white text-slate-600'}`}
                     >
                       Pending Requests
                     </button>
                     <button 
                      onClick={() => setWithdrawFilter('HISTORY')}
                      className={`px-4 py-2 rounded-lg text-sm font-bold ${withdrawFilter === 'HISTORY' ? 'bg-slate-800 text-white' : 'bg-white text-slate-600'}`}
                     >
                       History (All)
                     </button>
                   </div>

                   <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                     <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                       <h3 className="font-bold text-sm text-slate-600 uppercase">{withdrawFilter === 'PENDING' ? 'Action Required' : 'Past Transactions'}</h3>
                       <span className="text-xs bg-brand-100 text-brand-700 px-2 py-1 rounded font-bold">
                         {withdrawRequests.filter(w => withdrawFilter === 'PENDING' ? w.status === 'pending' : w.status !== 'pending').length} Items
                       </span>
                     </div>
                     
                     <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                          <thead className="bg-slate-50 text-slate-500 font-bold">
                            <tr>
                              <th className="p-4">User</th>
                              <th className="p-4">UPI ID</th>
                              <th className="p-4">Amount</th>
                              <th className="p-4">Time</th>
                              <th className="p-4">Status</th>
                              <th className="p-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {withdrawRequests
                              .filter(w => withdrawFilter === 'PENDING' ? w.status === 'pending' : w.status !== 'pending')
                              .map(w => (
                              <tr key={w.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50">
                                <td className="p-4">
                                  <p className="font-bold text-slate-800">{w.userName}</p>
                                  <p className="text-xs text-slate-500">{w.mobile}</p>
                                </td>
                                <td className="p-4 font-mono text-slate-600">{w.upiId}</td>
                                <td className="p-4 font-bold text-slate-800">₹{w.amount}</td>
                                <td className="p-4 text-xs text-slate-500">{w.createdAt}</td>
                                <td className="p-4">
                                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                                    w.status === 'approved' ? 'bg-green-100 text-green-700' :
                                    w.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                                  }`}>
                                    {w.status}
                                  </span>
                                  {w.rejectionReason && <p className="text-[10px] text-red-500 mt-1 max-w-[150px]">{w.rejectionReason}</p>}
                                </td>
                                <td className="p-4 text-right">
                                  {w.status === 'pending' && (
                                    <div className="flex justify-end gap-2">
                                      <button 
                                        onClick={() => handleAdminWithdrawAction(w.id, 'APPROVE')} 
                                        className="bg-green-100 text-green-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-green-200 flex items-center gap-1 transition"
                                      >
                                        <Check size={14} /> Approve
                                      </button>
                                      <button 
                                        onClick={() => initiateReject(w.id)} 
                                        className="bg-red-100 text-red-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-red-200 flex items-center gap-1 transition"
                                      >
                                        <X size={14} /> Reject
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {withdrawRequests.filter(w => withdrawFilter === 'PENDING' ? w.status === 'pending' : w.status !== 'pending').length === 0 && (
                          <div className="p-8 text-center text-slate-400 text-sm">No requests found.</div>
                        )}
                     </div>
                   </div>
                 </>
               )}

               {/* ADMIN: SETTINGS VIEW */}
               {adminView === 'SETTINGS' && (
                 <>
                   <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                     <Settings className="text-brand-600" /> System Settings
                   </h2>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Reward Configuration */}
                      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                         <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                            <Gift className="text-orange-500" size={20} /> Mission Rewards
                         </h3>
                         <div className="space-y-4">
                           {[
                             { label: 'Reward for 6 Games', key: 'missionReward6' },
                             { label: 'Reward for 8 Games', key: 'missionReward8' },
                             { label: 'Reward for 10 Games', key: 'missionReward10' }
                           ].map((item, idx) => (
                             <div key={idx}>
                               <label className="block text-xs font-bold text-slate-500 mb-1">{item.label} (₹)</label>
                               <input 
                                 type="number" 
                                 value={systemSettings[item.key as keyof typeof systemSettings]}
                                 onChange={(e) => setSystemSettings({...systemSettings, [item.key]: parseInt(e.target.value) || 0})}
                                 className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                               />
                             </div>
                           ))}
                         </div>
                      </div>

                      {/* Withdraw & Leaderboard Config */}
                      <div className="space-y-6">
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                           <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                              <CreditCard className="text-blue-500" size={20} /> Withdraw Limits
                           </h3>
                           <div className="grid grid-cols-2 gap-4">
                             <div>
                               <label className="block text-xs font-bold text-slate-500 mb-1">Min Withdraw</label>
                               <input 
                                 type="number" 
                                 value={systemSettings.minWithdraw}
                                 onChange={(e) => setSystemSettings({...systemSettings, minWithdraw: parseInt(e.target.value) || 0})}
                                 className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                               />
                             </div>
                             <div>
                               <label className="block text-xs font-bold text-slate-500 mb-1">Max Withdraw</label>
                               <input 
                                 type="number" 
                                 value={systemSettings.maxWithdraw}
                                 onChange={(e) => setSystemSettings({...systemSettings, maxWithdraw: parseInt(e.target.value) || 0})}
                                 className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                               />
                             </div>
                           </div>
                        </div>

                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                           <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                              <Trophy className="text-yellow-500" size={20} /> Leaderboard
                           </h3>
                           <div>
                             <label className="block text-xs font-bold text-slate-500 mb-1">Daily Prize Pool (₹)</label>
                             <input 
                               type="number" 
                               value={systemSettings.leaderboardPool}
                               onChange={(e) => setSystemSettings({...systemSettings, leaderboardPool: parseInt(e.target.value) || 0})}
                               className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                             />
                           </div>
                        </div>
                      </div>

                   </div>

                   <button 
                     onClick={() => showNotification('System Settings Saved Successfully!')}
                     className="w-full md:w-auto bg-slate-800 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-slate-500/30 hover:bg-slate-900 transition flex items-center justify-center gap-2"
                   >
                     <Save size={18} /> Save Changes
                   </button>
                 </>
               )}
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default App;
