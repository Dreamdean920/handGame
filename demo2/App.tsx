
import React, { useState, useRef, useEffect, useCallback } from 'react';
import HandDetector from './components/HandDetector';
import ParticleSystem, { ParticleSystemHandle } from './components/ParticleSystem';
import HelpModal from './components/HelpModal';
import { Gesture, SKILLS, Skill, CombatLog, ElementType } from './types';
import { audioService } from './services/audioService';

type GameState = 'IDLE' | 'CHARGING' | 'READY' | 'CASTING' | 'STUNNED';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('IDLE');
  const [candidateSkills, setCandidateSkills] = useState<Skill[]>([]);
  const [primaryCandidate, setPrimaryCandidate] = useState<Skill | null>(null);
  const [lastCastSkill, setLastCastSkill] = useState<Skill | null>(null);
  
  const [logs, setLogs] = useState<CombatLog[]>([]);
  const [chargeProgress, setChargeProgress] = useState(0);
  const [feedbackText, setFeedbackText] = useState("");
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  
  const chargeStartTime = useRef<number>(0);
  const readyStartTime = useRef<number>(0);
  const stunStartTime = useRef<number>(0);
  const currentGestureRef = useRef<Gesture>(Gesture.NONE);
  const particleSystemRef = useRef<ParticleSystemHandle>(null);

  const addLog = (text: string, type: 'info' | 'damage' | 'error' | 'cast' = 'info') => {
    setLogs(prev => [{
      id: Math.random().toString(),
      text,
      type,
      timestamp: Date.now()
    }, ...prev].slice(0, 6));
  };

  const handleGestureUpdate = useCallback((gesture: Gesture, isHandsDetected: boolean) => {
    currentGestureRef.current = gesture;

    if (gameState === 'STUNNED') {
      if (Date.now() - stunStartTime.current > 1000) { // Longer stun penalty visualization
         setGameState('IDLE');
         setFeedbackText("");
      }
      return;
    }

    if ((gameState === 'CHARGING' || gameState === 'READY') && !isHandsDetected) {
      setGameState('IDLE');
      setCandidateSkills([]);
      setPrimaryCandidate(null);
      setChargeProgress(0);
      setFeedbackText("BREATH BROKEN");
      audioService.stopChargingSound();
      particleSystemRef.current?.stopCharging();
      return;
    }

    if (gameState === 'IDLE' && gesture !== Gesture.NONE) {
      const matches = SKILLS.filter(s => s.startGesture === gesture);
      
      if (matches.length > 0) {
        const longest = matches.reduce((prev, current) => (prev.chargeTime > current.chargeTime) ? prev : current);
        
        setCandidateSkills(matches);
        setPrimaryCandidate(longest);
        setGameState('CHARGING');
        
        chargeStartTime.current = Date.now();
        audioService.startChargingSound();
        particleSystemRef.current?.startCharging(longest.element);
        
        setFeedbackText(`CONCENTRATION...`); 
      }
    }

    if (gameState === 'CHARGING' && primaryCandidate) {
      const elapsed = (Date.now() - chargeStartTime.current) / 1000;
      const progress = Math.min((elapsed / primaryCandidate.chargeTime) * 100, 100);
      setChargeProgress(progress);

      const castableSkill = candidateSkills.find(s => 
        s.releaseGesture === gesture && elapsed >= s.chargeTime
      );

      if (castableSkill) {
         executeCast(castableSkill);
         return;
      }

      if (elapsed >= primaryCandidate.chargeTime && gameState !== 'READY') {
        setGameState('READY');
        readyStartTime.current = Date.now();
        setChargeProgress(100);
        setFeedbackText("TOTAL CONCENTRATION CONSTANT");
        audioService.stopChargingSound();
        audioService.playChargeComplete(); 
      }
    }

    if (gameState === 'READY') {
      const castableSkill = candidateSkills.find(s => s.releaseGesture === gesture);

      if (castableSkill) {
        executeCast(castableSkill);
        return;
      }

      if (Date.now() - readyStartTime.current > 3000) {
        setGameState('STUNNED');
        stunStartTime.current = Date.now();
        setFeedbackText("CHOKED!");
        audioService.playFizzle();
        particleSystemRef.current?.stopCharging();
        addLog(`Breath interrupted!`, 'error');
        setCandidateSkills([]);
        setPrimaryCandidate(null);
        setChargeProgress(0);
      }
    }

  }, [gameState, candidateSkills, primaryCandidate]);

  const executeCast = (skill: Skill) => {
    setGameState('CASTING');
    setLastCastSkill(skill);
    setFeedbackText(""); // Clear center text to show the big splash
    particleSystemRef.current?.stopCharging();
    particleSystemRef.current?.emitBurst(window.innerWidth/2, window.innerHeight/2, skill.element);
    audioService.playSkillSound(skill.element);

    const dmg = skill.effects.find(e => e.type === 'damage')?.value || 0;
    addLog(`${skill.name}: ${dmg} DAMAGE`, 'damage');
    
    setTimeout(() => {
      setGameState('IDLE');
      setCandidateSkills([]);
      setPrimaryCandidate(null);
      setLastCastSkill(null);
      setChargeProgress(0);
      setFeedbackText("");
    }, 2000); // Longer cast duration for visual flair
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0a0a0a] text-paper-white select-none font-sans">
      <ParticleSystem ref={particleSystemRef} />
      
      {/* Anime Action Lines Background (Only when Casting) */}
      {gameState === 'CASTING' && (
        <div className="absolute inset-0 z-10 opacity-30 bg-[radial-gradient(circle,transparent_20%,#fff_120%)] animate-pulse-fast"></div>
      )}
      
      {/* Vignette / Ink Borders */}
      <div className="absolute inset-0 pointer-events-none z-30 shadow-[inset_0_0_150px_rgba(0,0,0,0.9)]"></div>

      {/* Main Feedback Text (Center) */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-30 pointer-events-none">
         {/* Charging UI */}
         {gameState !== 'CASTING' && feedbackText && (
           <h1 className={`text-4xl md:text-6xl font-display tracking-widest transition-all duration-200 text-center drop-shadow-[0_0_10px_rgba(0,0,0,1)]
             ${gameState === 'STUNNED' ? 'text-gray-500 shake' : ''}
             ${gameState === 'READY' ? 'text-white scale-110 animate-shake' : ''}
             ${gameState === 'CHARGING' ? 'text-yellow-400 animate-pulse' : 'text-white'}
           `}>
             {feedbackText}
           </h1>
         )}
         
         {/* Charge Bar */}
         {(gameState === 'CHARGING' || gameState === 'READY') && (
           <div className="w-96 h-2 bg-gray-800 border border-white mt-8 rounded-none overflow-hidden relative">
             <div 
               className="h-full bg-slayer-red transition-all duration-75 shadow-[0_0_10px_#e74c3c]"
               style={{ width: `${chargeProgress}%` }}
             ></div>
           </div>
         )}
      </div>

      {/* ANIME ATTACK NAME CALLOUT (Right Side Vertical) */}
      {gameState === 'CASTING' && lastCastSkill && (
        <div className="absolute top-0 right-0 bottom-0 z-50 flex flex-col justify-center items-end pr-8 md:pr-16 animate-in slide-in-from-right duration-300 pointer-events-none">
            <div className="writing-vertical-rl text-8xl md:text-9xl font-display text-white drop-shadow-[4px_4px_0_#000] tracking-widest" style={{ textShadow: `0 0 20px ${lastCastSkill.color}` }}>
              {lastCastSkill.japaneseName}
            </div>
            <div className="writing-vertical-rl text-2xl font-serif text-slayer-red mt-4 bg-black/50 p-2">
               {lastCastSkill.name} Form
            </div>
        </div>
      )}

      {/* Impact Flash - Fixed: Removed bg-white so it doesn't stick */}
      {gameState === 'CASTING' && (
        <div className="absolute inset-0 z-[60] pointer-events-none animate-flash"></div>
      )}

      {/* Combat Log (Left Side, styled like subtitles) */}
      <div className="absolute bottom-32 left-8 z-20 w-96 font-serif text-lg space-y-1 pointer-events-none opacity-80">
        {logs.map(log => (
          <div key={log.id} className={`px-3 py-1 bg-black/60 border-l-2 animate-in slide-in-from-left-4 fade-in duration-300
            ${log.type === 'damage' ? 'border-slayer-red text-red-100' : 
              log.type === 'error' ? 'border-gray-500 text-gray-400' : 'border-slayer-blue text-blue-100'}`}>
            <span className="text-xs opacity-50 mr-2">[{new Date(log.timestamp).toLocaleTimeString().split(' ')[0]}]</span>
            {log.text}
          </div>
        ))}
      </div>

      {/* HUD: Camera & Controls */}
      <div className="absolute bottom-6 right-6 z-40 flex flex-col items-end gap-2">
        {/* Camera Widget */}
        <div className="w-52 h-40 bg-black border-4 border-double border-gray-600 shadow-2xl relative overflow-hidden group">
          <HandDetector onGestureUpdate={handleGestureUpdate} isPaused={isHelpOpen} />
          <div className="absolute top-0 right-0 bg-slayer-red text-white text-[10px] px-2 py-0.5 font-bold tracking-wider pointer-events-none">
            VISION
          </div>
          <div className="absolute bottom-0 inset-x-0 bg-black/80 text-white text-xs text-center py-1 font-mono uppercase tracking-widest border-t border-gray-700 pointer-events-none">
             {currentGestureRef.current !== 'NONE' ? currentGestureRef.current : 'SEARCHING...'}
          </div>
        </div>
        
        {/* Help Button */}
        <button 
          onClick={() => setIsHelpOpen(true)}
          className="bg-black hover:bg-slayer-red text-white font-display text-xl px-8 py-2 border-2 border-white transition-all shadow-lg hover:shadow-red-500/50"
        >
          SCROLL
        </button>
      </div>

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </div>
  );
};

export default App;
