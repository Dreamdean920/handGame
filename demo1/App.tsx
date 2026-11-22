
import React, { useState, useRef, useCallback } from 'react';
import HandDetector from './components/HandDetector';
import ParticleSystem, { ParticleSystemHandle } from './components/ParticleSystem';
import HelpModal from './components/HelpModal';
import { ElementType, SKILLS, CombatLog } from './types';
import { audioService } from './services/audioService';
import { generateCombatReport } from './services/geminiService';

const App: React.FC = () => {
  const [activeSkill, setActiveSkill] = useState<ElementType>(ElementType.NONE);
  const [logs, setLogs] = useState<CombatLog[]>([]);
  const [screenShake, setScreenShake] = useState(false);
  const [impactFlash, setImpactFlash] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const particleSystemRef = useRef<ParticleSystemHandle>(null);

  const handleSkillDetected = useCallback(async (skillType: ElementType, xNorm: number, yNorm: number) => {
    const skill = SKILLS[skillType];
    
    // Anime Impact Effects
    setScreenShake(true);
    setImpactFlash(true); 
    setTimeout(() => setScreenShake(false), 800);
    setTimeout(() => setImpactFlash(false), 150);

    // Particles
    particleSystemRef.current?.emit(window.innerWidth / 2, window.innerHeight / 2, skillType);

    // Audio
    if (skillType === ElementType.FIRE) audioService.playFireSound();
    if (skillType === ElementType.LIGHTNING) audioService.playLightningSound();
    if (skillType === ElementType.THUNDER_FALL) audioService.playThunderFallSound();
    if (skillType === ElementType.VOID) audioService.playVoidSound();
    if (skillType === ElementType.WIND) audioService.playWindSound();
    if (skillType === ElementType.EARTH) audioService.playEarthSound();

    // State
    setActiveSkill(skillType);
    setTimeout(() => setActiveSkill(ElementType.NONE), 3000);

    // Combat Log
    const newLog: CombatLog = {
      id: Date.now().toString(),
      skillName: skill.name,
      timestamp: Date.now(),
      aiCommentary: "BREATH DETECTED...",
      damage: Math.floor(Math.random() * 50000) + 5000 
    };
    
    setLogs(prev => [newLog, ...prev].slice(0, 3));

    const aiText = await generateCombatReport(skill, 100);
    setLogs(prev => prev.map(log => 
      log.id === newLog.id ? { ...log, aiCommentary: aiText } : log
    ));

  }, []);

  return (
    <div className={`relative w-screen h-screen overflow-hidden bg-ink-black font-sans select-none ${screenShake ? 'animate-shake' : ''}`}>
      
      {/* Impact Frame (White Flash) */}
      <div className={`absolute inset-0 bg-white z-[60] pointer-events-none transition-opacity duration-75 ${impactFlash ? 'opacity-80' : 'opacity-0'}`}></div>

      {/* Background Layers */}
      <div className="absolute inset-0 z-0 bg-neutral-900">
         {/* Checkered Pattern (Tanjiro style hint) */}
         <div className="absolute inset-0 opacity-5 bg-[linear-gradient(45deg,#111_25%,transparent_25%,transparent_75%,#111_75%,#111),linear-gradient(45deg,#111_25%,transparent_25%,transparent_75%,#111_75%,#111)] bg-[length:40px_40px] bg-[position:0_0,20px_20px]"></div>
      </div>
      <ParticleSystem ref={particleSystemRef} />

      {/* Main Impact Text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-30 pointer-events-none">
         {activeSkill !== ElementType.NONE && (
           <div className="relative flex flex-col items-center">
             <div className="absolute -top-32 text-8xl text-white/10 font-display animate-pulse whitespace-nowrap">
               {SKILLS[activeSkill].japaneseName}
             </div>
             {/* Brush Stroke Background Effect for Text */}
             <h1 className="text-7xl md:text-9xl font-display text-white text-center font-outline-4 drop-shadow-2xl z-10"
                 style={{ 
                   textShadow: `0 0 30px ${SKILLS[activeSkill].color}`,
                   transform: 'rotate(-5deg)'
                 }}>
               {SKILLS[activeSkill].name.split(':')[1] || SKILLS[activeSkill].name}
             </h1>
             <div className="text-3xl text-white font-serif tracking-[1em] mt-4 bg-black px-4 py-1">
                {SKILLS[activeSkill].name.split(':')[0]}
             </div>
           </div>
         )}
      </div>

      {/* HUD: Combat Logs (Vertical Calligraphy Style) */}
      <div className="absolute top-10 left-6 z-20 flex flex-col space-y-4 w-96 pointer-events-none">
        {logs.map((log, idx) => (
            <div key={log.id} 
                 className={`transition-all duration-500 ${idx === 0 ? 'opacity-100 translate-x-0' : 'opacity-50 -translate-x-4'}`}>
               <div className="relative bg-white/90 text-black p-4 border-l-8 shadow-xl"
                    style={{ borderColor: activeSkill !== ElementType.NONE && idx === 0 ? SKILLS[activeSkill].color : '#000' }}>
                 <div className="flex justify-between items-baseline border-b border-black/20 pb-2 mb-2">
                    <span className="font-display text-xl">{log.skillName}</span>
                    <span className="font-bold text-red-700">DMG: {log.damage}</span>
                 </div>
                 <div className="text-sm font-serif italic text-gray-800">
                   "{log.aiCommentary}"
                 </div>
               </div>
            </div>
        ))}
      </div>

      {/* HUD: Camera Widget */}
      <div className="absolute bottom-8 right-8 w-56 h-40 z-40 group shadow-[0_0_20px_rgba(0,0,0,0.8)] border-4 border-double border-gray-600 bg-black">
         <HandDetector onSkillDetected={handleSkillDetected} activeSkill={activeSkill} isPaused={isHelpOpen} />
         <div className="absolute -bottom-6 right-0 text-white font-display text-lg tracking-widest">
            SPIRIT VISION
         </div>
      </div>

      {/* HUD: Menu Button */}
      <div className="absolute top-6 right-6 z-50">
        <button 
          onClick={() => setIsHelpOpen(true)}
          className="bg-slayer-red hover:bg-red-700 text-white border-2 border-white px-6 py-2 rounded-sm shadow-lg transition-transform hover:scale-105"
        >
          <span className="font-display text-xl tracking-widest">SCROLLS</span>
        </button>
      </div>

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

    </div>
  );
};

export default App;