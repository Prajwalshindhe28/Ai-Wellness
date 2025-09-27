import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RefreshCw, ArrowLeft, CheckCircle } from 'lucide-react';

interface MindfulTapProps {
  onBack: () => void;
}

const GAME_DURATION = 30; // seconds
const TARGET_LIFESPAN = 1500; // ms

const MindfulTap: React.FC<MindfulTapProps> = ({ onBack }) => {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'ended'>('idle');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [target, setTarget] = useState<{ x: number; y: number; id: number } | null>(null);
  
  const timerRef = useRef<number | null>(null);
  const targetTimerRef = useRef<number | null>(null);

  const spawnTarget = () => {
    if (targetTimerRef.current) clearTimeout(targetTimerRef.current);
    const x = Math.floor(Math.random() * 90) + 5; // 5% to 95%
    const y = Math.floor(Math.random() * 90) + 5;
    setTarget({ x, y, id: Date.now() });

    targetTimerRef.current = window.setTimeout(() => {
        setTarget(null); // Target disappears
        spawnTarget();
    }, TARGET_LIFESPAN);
  };

  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && gameState === 'playing') {
      setGameState('ended');
      setTarget(null);
      if (targetTimerRef.current) clearTimeout(targetTimerRef.current);
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState, timeLeft]);

  const startGame = () => {
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setGameState('playing');
    spawnTarget();
  };

  const resetGame = () => {
    setGameState('idle');
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setTarget(null);
    if (targetTimerRef.current) clearTimeout(targetTimerRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
  };
  
  const handleTap = (tappedOnTarget: boolean) => {
      if (gameState !== 'playing') return;
      if (tappedOnTarget) {
          setScore(prev => prev + 10);
          setTarget(null);
          spawnTarget();
      } else {
          setScore(prev => Math.max(0, prev - 5));
      }
  };

  const renderContent = () => {
    switch(gameState) {
      case 'ended':
        return (
          <div className="text-center animate-fadeIn">
            <CheckCircle className="h-12 w-12 mx-auto text-emerald-400 mb-4"/>
            <h3 className="text-2xl font-bold text-white mb-2">Session Complete</h3>
            <p className="text-4xl font-bold text-primary mb-4">{score}</p>
            <p className="text-muted-foreground mb-6">You've sharpened your focus. Well done.</p>
            <button onClick={resetGame} className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-lg font-semibold text-white bg-primary hover:bg-violet-700 transition-colors">
              <RefreshCw className="h-5 w-5"/> Play Again
            </button>
          </div>
        );
      case 'idle':
        return (
          <div className="text-center animate-fadeIn">
            <h3 className="text-2xl font-bold text-white mb-2">Mindful Tap</h3>
            <p className="text-muted-foreground mb-6">Tap the dots as they appear. Stay present and focus your mind.</p>
            <button onClick={startGame} className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-lg font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors">
              <Play className="h-5 w-5"/> Start Session
            </button>
          </div>
        );
      case 'playing':
        return (
            <div className="relative w-full h-full bg-secondary rounded-xl cursor-pointer" onClick={() => handleTap(false)}>
                {target && (
                    <div 
                        key={target.id}
                        onClick={(e) => { e.stopPropagation(); handleTap(true); }}
                        className="absolute w-12 h-12 bg-primary rounded-full animate-fadeIn"
                        style={{ left: `${target.x}%`, top: `${target.y}%`, transform: 'translate(-50%, -50%)' }}
                    />
                )}
            </div>
        )
    }
  }

  return (
    <div className="glass-card h-full rounded-2xl p-4 sm:p-6 flex flex-col animate-fadeIn max-w-2xl mx-auto">
       <button onClick={onBack} className="self-start mb-4 text-primary hover:text-violet-300 font-semibold transition-colors flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Mini Games
        </button>
      <div className="w-full flex justify-between items-center mb-4">
        <div>
          <span className="text-muted-foreground">Score</span>
          <p className="text-2xl font-bold text-emerald-400">{score}</p>
        </div>
        <div>
          <span className="text-muted-foreground">Time Left</span>
          <p className="text-2xl font-bold text-amber-400">{timeLeft}s</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center w-full aspect-video">
        {renderContent()}
      </div>
    </div>
  );
};

export default MindfulTap;
