import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Play, Loader2, Coins, AlertCircle } from 'lucide-react';
import { ADMOB_CONFIG } from '../config/ads';

interface AdMobContextType {
  isLoaded: boolean;
  showRewarded: (onReward: (coinsAwarded?: number) => void, onClose?: () => void) => void;
  showInterstitial: () => void;
  incrementScreenChanges: () => void;
}

const AdMobContext = createContext<AdMobContextType | undefined>(undefined);

export const AdMobProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoaded, setIsLoaded] = useState(true);
  const [activeAd, setActiveAd] = useState<{ onReward: (coins?: number) => void, onClose?: () => void } | null>(null);
  
  const rewardedUnitId = ADMOB_CONFIG.rewardedUnitId;

  const showRewarded = useCallback((onReward: (coins?: number) => void, onClose?: () => void) => {
    // In a real native environment (e.g., React Native or Capacitor), you would call:
    // AdMob.showRewarded({ id: rewardedUnitId })
    // Since this is a Web Preview, we simulate the native AdMob overlay.
    setActiveAd({ onReward, onClose });
  }, [rewardedUnitId]);

  const showInterstitial = useCallback(() => {
    // Simulated interstitial, does nothing in web view unless implemented
    console.log("Interstitial ad requested");
  }, []);

  const incrementScreenChanges = useCallback(() => {
    console.log("Screen changed, might show interstitial");
  }, []);

  return (
    <AdMobContext.Provider value={{ isLoaded, showRewarded, showInterstitial, incrementScreenChanges }}>
      {children}
      <AnimatePresence>
        {activeAd && (
          <AdMobOverlay 
            unitId={rewardedUnitId}
            onComplete={() => {
              activeAd.onReward(50);
              setActiveAd(null);
            }} 
            onClose={() => {
              if (activeAd.onClose) activeAd.onClose();
              setActiveAd(null);
            }} 
          />
        )}
      </AnimatePresence>
    </AdMobContext.Provider>
  );
};

export const useAdMob = () => {
  const context = useContext(AdMobContext);
  if (context === undefined) {
    throw new Error('useAdMob must be used within an AdMobProvider');
  }
  return context;
};

// Simulated AdMob Video Overlay for Web Previews
const AdMobOverlay: React.FC<{ unitId: string, onComplete: () => void, onClose: () => void }> = ({ unitId, onComplete, onClose }) => {
  const [timeLeft, setTimeLeft] = useState(5);
  const [canClose, setCanClose] = useState(false);
  const [hasRewarded, setHasRewarded] = useState(false);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanClose(true);
      if (!hasRewarded) {
        setHasRewarded(true);
        onComplete();
      }
    }
  }, [timeLeft, hasRewarded, onComplete]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 50 }}
      className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center"
    >
      <div className="absolute top-4 left-4 text-xs font-mono text-slate-500 bg-slate-900/50 px-2 py-1 rounded">
        AdMob Rewarded Unit: {unitId}
      </div>
      
      {canClose && (
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      )}

      <div className="absolute top-4 right-16 flex items-center space-x-2 bg-black/50 px-3 py-1.5 rounded-full border border-white/10">
        <span className="text-white font-medium">
          {timeLeft > 0 ? `Reward in ${timeLeft}s` : 'Reward Granted!'}
        </span>
      </div>

      <div className="text-center space-y-6 max-w-sm px-6">
        <div className="w-20 h-20 mx-auto bg-indigo-500/20 rounded-full flex items-center justify-center animate-pulse">
          {timeLeft > 0 ? (
            <Play className="w-10 h-10 text-indigo-400 ml-1" />
          ) : (
            <Coins className="w-10 h-10 text-yellow-400" />
          )}
        </div>
        
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">
            {timeLeft > 0 ? 'Advertisement Playing...' : 'You Earned A Reward!'}
          </h2>
          <p className="text-slate-400 text-sm">
            {timeLeft > 0 
              ? 'This is a simulation of a native AdMob Rewarded Video Ad. AdMob only supports native iOS and Android apps.' 
              : 'You can now safely close this simulated ad unit.'}
          </p>
        </div>
        
        {timeLeft > 0 && (
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 5, ease: 'linear' }}
              className="h-full bg-indigo-500"
            />
          </div>
        )}
      </div>
    </motion.div>
  );
};

export const BannerAd: React.FC<{ format?: 'banner' | 'large' }> = ({ format = 'banner' }) => {
  const bannerUnitId = ADMOB_CONFIG.bannerUnitId;

  if (!bannerUnitId) {
    return (
      <div className="w-full flex justify-center my-2">
        <div 
          style={{ 
            width: format === 'large' ? '300px' : '320px', 
            height: format === 'large' ? '250px' : '50px' 
          }}
          className="bg-slate-800/80 border border-slate-700 rounded flex flex-col items-center justify-center p-2 text-center"
        >
          <span className="text-[10px] text-slate-400">AdMob Banner Unit ID Missing</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex justify-center my-2">
      <div 
        style={{ 
          width: format === 'large' ? '300px' : '320px', 
          height: format === 'large' ? '250px' : '50px' 
        }}
        className="bg-slate-800/80 border border-slate-700 rounded flex flex-col items-center justify-center p-2 text-center overflow-hidden relative"
      >
        <div className="absolute top-1 left-1 bg-slate-900 text-[9px] text-slate-500 px-1 rounded">AdMob</div>
        <AlertCircle className="w-4 h-4 text-slate-600 mb-1" />
        <span className="text-[10px] text-slate-400 leading-tight">
          Native AdMob Banner<br/>
          <span className="text-slate-500 font-mono text-[8px]">{bannerUnitId}</span>
        </span>
      </div>
    </div>
  );
};
