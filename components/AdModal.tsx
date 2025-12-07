import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface AdModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'VIDEO' | 'INTERSTITIAL';
}

export const AdModal: React.FC<AdModalProps> = ({ isOpen, onClose, type }) => {
  const [timer, setTimer] = useState(5);
  const [canSkip, setCanSkip] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTimer(5);
      setCanSkip(false);
      const interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setCanSkip(true);
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90 p-4">
      <div className="bg-white rounded-lg w-full max-w-sm overflow-hidden relative shadow-2xl">
        {/* Fake Ad Content */}
        <div className="h-64 bg-slate-200 flex flex-col items-center justify-center text-center p-6 relative">
          <div className="absolute top-2 right-2 bg-black/50 text-white px-2 py-1 text-xs rounded">
            Ad
          </div>
          
          <img 
            src={`https://picsum.photos/400/300?random=${Math.floor(Math.random() * 100)}`} 
            alt="Ad" 
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          />
          
          <div className="relative z-10 bg-white/90 p-4 rounded-xl shadow-lg">
            <h3 className="font-bold text-lg text-slate-800">Super Brand Promotion!</h3>
            <p className="text-slate-600 text-sm mt-2">Buy one get one free on all mock items.</p>
            <button className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-blue-700 transition">
              Shop Now
            </button>
          </div>
        </div>

        {/* Footer / Controls */}
        <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
          <span className="text-xs text-slate-400">
            {type === 'VIDEO' ? 'Video Ad' : 'Sponsored Content'}
          </span>
          
          {canSkip ? (
            <button 
              onClick={onClose}
              className="flex items-center gap-1 text-sm font-bold bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded transition"
            >
              Skip Ad <X size={16} />
            </button>
          ) : (
            <span className="text-sm font-mono text-slate-300">
              Reward in {timer}s
            </span>
          )}
        </div>
      </div>
    </div>
  );
};