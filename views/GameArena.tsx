import React, { useState, useEffect, useRef } from 'react';
import { GameType, GameSession } from '../types';
import { AdModal } from '../components/AdModal';
import { getRandomOpponentName } from '../services/mockService';
import { Dice5, Target, Trophy, User, Clock, AlertTriangle } from 'lucide-react';

interface GameArenaProps {
  gameType: GameType;
  onExit: () => void;
  onComplete: (winner: 'USER' | 'OPPONENT') => void;
}

export const GameArena: React.FC<GameArenaProps> = ({ gameType, onExit, onComplete }) => {
  const [session, setSession] = useState<GameSession>({
    id: Date.now().toString(),
    type: gameType,
    status: 'MATCHMAKING',
    opponentName: 'Searching...',
    opponentAvatar: '',
  });

  const [gameState, setGameState] = useState<'INITIALIZING' | 'PRE_AD' | 'PLAYING' | 'POST_AD' | 'RESULT'>('INITIALIZING');
  const [adOpen, setAdOpen] = useState(false);
  const [gameProgress, setGameProgress] = useState(0);
  const [userScore, setUserScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);

  // Simulation Refs
  const gameInterval = useRef<any>(null);

  useEffect(() => {
    // Start sequence
    const timer = setTimeout(() => {
      setSession(prev => ({
        ...prev,
        opponentName: getRandomOpponentName(),
        opponentAvatar: `https://picsum.photos/100/100?random=${Math.floor(Math.random() * 50)}`,
        status: 'MATCHMAKING'
      }));
      
      // Found opponent, trigger PRE_AD
      setTimeout(() => {
        setGameState('PRE_AD');
        setAdOpen(true);
      }, 1500);

    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const handleAdClose = () => {
    setAdOpen(false);
    if (gameState === 'PRE_AD') {
      setGameState('PLAYING');
      startGameLoop();
    } else if (gameState === 'POST_AD') {
      setGameState('RESULT');
      onComplete(userScore > oppScore ? 'USER' : 'OPPONENT');
    }
  };

  const startGameLoop = () => {
    setSession(prev => ({ ...prev, status: 'PLAYING' }));
    
    // Simulate game duration (e.g., 5 seconds for demo speed)
    let progress = 0;
    gameInterval.current = setInterval(() => {
      progress += 2;
      setGameProgress(progress);
      
      // Random score updates
      if (Math.random() > 0.7) setUserScore(s => s + 10);
      if (Math.random() > 0.7) setOppScore(s => s + 10);

      if (progress >= 100) {
        if (gameInterval.current) clearInterval(gameInterval.current);
        setSession(prev => ({ ...prev, status: 'FINISHED' }));
        setGameState('POST_AD');
        setAdOpen(true);
      }
    }, 100); // Fast ticks
  };

  // Cleanup
  useEffect(() => {
    return () => {
      if (gameInterval.current) clearInterval(gameInterval.current);
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-slate-900 text-white flex flex-col z-40">
      <AdModal isOpen={adOpen} onClose={handleAdClose} type={gameState === 'PRE_AD' ? 'VIDEO' : 'INTERSTITIAL'} />

      {/* Header */}
      <div className="flex justify-between items-center p-4 bg-slate-800 shadow-md">
        <div className="flex items-center gap-2">
          {gameType === 'LUDO' ? <Dice5 className="text-pink-500" /> : <Target className="text-orange-500" />}
          <span className="font-bold">{gameType === 'LUDO' ? 'Ludo Master' : 'Carrom Striker'}</span>
        </div>
        <button onClick={onExit} className="text-xs bg-red-500/20 text-red-400 px-3 py-1 rounded-full">
          Forfeit
        </button>
      </div>

      {/* Main Arena Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        
        {/* Background Visuals */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-10 left-10 w-32 h-32 bg-blue-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-32 h-32 bg-purple-500 rounded-full blur-3xl"></div>
        </div>

        {gameState === 'INITIALIZING' && (
          <div className="text-center animate-pulse">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-400">Searching for players...</p>
          </div>
        )}

        {/* Players HUD */}
        {(gameState === 'PLAYING' || gameState === 'PRE_AD' || gameState === 'POST_AD' || gameState === 'RESULT') && (
          <div className="w-full max-w-md flex justify-between items-center mb-8 px-4">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full border-2 border-green-500 overflow-hidden bg-slate-700">
                 <img src="https://picsum.photos/100/100?random=1" className="w-full h-full object-cover" alt="You" />
              </div>
              <span className="mt-2 font-bold text-sm">You</span>
              <span className="text-xl font-mono text-green-400">{userScore}</span>
            </div>
            
            <div className="text-slate-500 font-bold text-xl">VS</div>

            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full border-2 border-red-500 overflow-hidden bg-slate-700">
                {session.opponentAvatar && <img src={session.opponentAvatar} className="w-full h-full object-cover" alt="Opp" />}
              </div>
              <span className="mt-2 font-bold text-sm">{session.opponentName}</span>
              <span className="text-xl font-mono text-red-400">{oppScore}</span>
            </div>
          </div>
        )}

        {/* Game Board Simulation */}
        {gameState === 'PLAYING' && (
          <div className="w-full max-w-xs aspect-square bg-slate-800 rounded-xl border-4 border-slate-700 relative flex items-center justify-center shadow-2xl">
            {gameType === 'LUDO' ? (
              <div className="grid grid-cols-2 gap-2 p-4 w-full h-full">
                <div className="bg-red-500/20 rounded-lg flex items-center justify-center border border-red-500/50">
                  <Dice5 className="text-red-500 w-12 h-12 animate-pulse" />
                </div>
                <div className="bg-green-500/20 rounded-lg flex items-center justify-center border border-green-500/50">
                   <div className="w-4 h-4 rounded-full bg-green-500 animate-bounce"></div>
                </div>
                <div className="bg-blue-500/20 rounded-lg flex items-center justify-center border border-blue-500/50"></div>
                <div className="bg-yellow-500/20 rounded-lg flex items-center justify-center border border-yellow-500/50"></div>
              </div>
            ) : (
              <div className="w-full h-full relative p-4 bg-[#f0d9b5] rounded-lg">
                 <div className="absolute top-4 left-4 w-6 h-6 bg-black rounded-full shadow-inner"></div>
                 <div className="absolute top-4 right-4 w-6 h-6 bg-black rounded-full shadow-inner"></div>
                 <div className="absolute bottom-4 left-4 w-6 h-6 bg-black rounded-full shadow-inner"></div>
                 <div className="absolute bottom-4 right-4 w-6 h-6 bg-black rounded-full shadow-inner"></div>
                 <div className="absolute inset-0 flex items-center justify-center">
                    <Target className="text-red-600 w-16 h-16 opacity-50" />
                 </div>
                 {/* Striker Animation */}
                 <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border-2 border-slate-400 shadow-xl animate-pulse"></div>
              </div>
            )}
            
            {/* Progress Bar */}
            <div className="absolute -bottom-12 left-0 right-0">
               <div className="flex justify-between text-xs text-slate-400 mb-1">
                 <span>Time Remaining</span>
                 <span>{(10 - (gameProgress / 10)).toFixed(1)}s</span>
               </div>
               <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                 <div className="h-full bg-blue-500 transition-all duration-100 ease-linear" style={{ width: `${100 - gameProgress}%` }}></div>
               </div>
            </div>
          </div>
        )}

        {/* Result Screen */}
        {gameState === 'RESULT' && (
          <div className="absolute inset-0 bg-slate-900/95 flex flex-col items-center justify-center z-50 animate-in fade-in zoom-in duration-300">
            {userScore > oppScore ? (
               <>
                <Trophy className="w-24 h-24 text-yellow-500 mb-4 animate-bounce" />
                <h2 className="text-3xl font-bold text-white mb-2">YOU WON!</h2>
                <p className="text-green-400 mb-8">+1 Win added to stats</p>
               </>
            ) : (
               <>
                <AlertTriangle className="w-24 h-24 text-red-500 mb-4" />
                <h2 className="text-3xl font-bold text-white mb-2">DEFEAT</h2>
                <p className="text-slate-400 mb-8">Better luck next time!</p>
               </>
            )}
            
            <button 
              onClick={onExit}
              className="bg-brand-500 hover:bg-brand-600 text-white px-8 py-3 rounded-xl font-bold text-lg shadow-lg shadow-brand-500/30 transition-all transform hover:scale-105"
            >
              Continue
            </button>
          </div>
        )}

      </div>
    </div>
  );
};