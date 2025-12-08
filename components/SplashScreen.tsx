import React, { useEffect, useState } from 'react';
import { Brain, Zap, Coins, Gamepad2 } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [loading, setLoading] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setLoading(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onFinish, 500); // Slight delay after 100%
          return 100;
        }
        return prev + 2;
      });
    }, 40); // 2 seconds total roughly

    return () => clearInterval(interval);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900 flex flex-col items-center justify-center overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950"></div>
      
      {/* Animated Circuit/Particle Overlay */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-10 left-10 w-64 h-64 bg-brand-500 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-64 h-64 bg-accent-500 rounded-full blur-[100px] animate-pulse delay-1000"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center">
        
        {/* Logo Container */}
        <div className="relative mb-8 animate-float">
          <div className="absolute inset-0 bg-brand-500 blur-2xl opacity-40 rounded-full"></div>
          <div className="w-32 h-32 bg-slate-800/80 backdrop-blur-xl border border-slate-700 rounded-2xl flex items-center justify-center shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-500/10 to-transparent"></div>
            
            {/* Custom Composite Icon */}
            <div className="relative flex items-center justify-center">
              <Gamepad2 className="text-brand-400 w-16 h-16 absolute opacity-20" />
              <div className="relative">
                <Coins className="text-yellow-400 w-12 h-12 relative z-10 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]" />
                <Zap className="text-accent-400 w-6 h-6 absolute -top-1 -right-1 z-20 animate-bounce drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
              </div>
            </div>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-brand-100 to-slate-400 tracking-wider mb-2 drop-shadow-lg text-center">
          SKILL PLAY <span className="text-brand-500">ARENA</span>
        </h1>

        {/* Tagline */}
        <p className="text-accent-400 font-medium tracking-widest text-xs uppercase mb-12">
          Play Games. Win Rewards.
        </p>

        {/* Loading Bar */}
        <div className="w-64 h-1 bg-slate-800 rounded-full overflow-hidden relative">
          <div 
            className="h-full bg-gradient-to-r from-brand-600 to-accent-500 shadow-[0_0_10px_rgba(139,92,246,0.5)] transition-all duration-100 ease-out"
            style={{ width: `${loading}%` }}
          ></div>
        </div>
        
        <p className="text-slate-500 text-[10px] mt-2 font-mono">LOADING RESOURCES... {loading}%</p>

      </div>

      {/* Bottom Footer */}
      <div className="absolute bottom-8 text-center opacity-60">
        <p className="text-[10px] text-slate-400 uppercase tracking-widest">Powered by Skill Play Tech</p>
      </div>
    </div>
  );
};