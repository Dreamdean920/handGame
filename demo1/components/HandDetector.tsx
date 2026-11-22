
import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker, DrawingUtils } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/+esm';
import { ElementType, SKILLS } from '../types';
import { audioService } from '../services/audioService';

interface HandDetectorProps {
  onSkillDetected: (skillType: ElementType, x: number, y: number) => void;
  activeSkill: ElementType;
  isPaused: boolean;
}

const HandDetector: React.FC<HandDetectorProps> = ({ onSkillDetected, activeSkill, isPaused }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number>(0);
  const lastDetectionTimeRef = useRef<number>(0);
  
  const detectionHistory = useRef<ElementType[]>([]);
  const lastTriggerTime = useRef<number>(0);

  useEffect(() => {
    const initMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );
        handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 2 
        });
        setIsLoaded(true);
        startWebcam();
      } catch (error) {
        console.error("Error loading MediaPipe:", error);
      }
    };

    initMediaPipe();

    return () => {
        if(requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  const startWebcam = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: "user" }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.addEventListener("loadeddata", predictWebcam);
        }
      } catch (err) {
        console.error("Webcam error:", err);
      }
    }
  };

  const dist = (p1: any, p2: any) => {
    return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
  };

  const isExtended = (landmarks: any[], tipIdx: number, pipIdx: number) => {
    return landmarks[tipIdx].y < landmarks[pipIdx].y; 
  };

  const detectJutsu = (results: any): ElementType => {
    if (!results.landmarks || results.landmarks.length === 0) return ElementType.NONE;

    const hands = results.landmarks;
    const numHands = hands.length;

    // --- 2 Handed Skills (Priority) ---
    if (numHands === 2) {
      const hand1 = hands[0];
      const hand2 = hands[1];
      const handSize1 = dist(hand1[0], hand1[9]);

      // 1. VOID: Prayer
      const wristsClose = dist(hand1[0], hand2[0]) < handSize1 * 1.5;
      const middlesClose = dist(hand1[12], hand2[12]) < handSize1 * 1.0;
      if (wristsClose && middlesClose) return ElementType.VOID;

      // 2. FIRE: Triangle
      const thumbsClose = dist(hand1[4], hand2[4]) < handSize1 * 0.8;
      const indicesClose = dist(hand1[8], hand2[8]) < handSize1 * 0.8;
      if (thumbsClose && indicesClose) return ElementType.FIRE;

      // 3. LIGHTNING: Fist + Sword
      const handsClose = dist(hand1[0], hand2[0]) < handSize1 * 3.0;
      if (handsClose) {
          const getHandShape = (h: any[]) => {
              const indexExt = isExtended(h, 8, 6);
              const middleExt = isExtended(h, 12, 10);
              const ringFold = !isExtended(h, 16, 14);
              const pinkyFold = !isExtended(h, 20, 18);
              if (!indexExt && !middleExt && ringFold && pinkyFold) return 'FIST';
              if (indexExt && middleExt && ringFold && pinkyFold) return 'SWORD';
              return 'OTHER';
          };
          const s1 = getHandShape(hand1);
          const s2 = getHandShape(hand2);
          if ((s1 === 'FIST' && s2 === 'SWORD') || (s1 === 'SWORD' && s2 === 'FIST')) {
              return ElementType.LIGHTNING;
          }
      }
    }

    // --- Single Handed Skills ---
    const hand = hands[0];
    
    // Check specific fingers
    const indexExt = isExtended(hand, 8, 6);
    const middleExt = isExtended(hand, 12, 10);
    const ringExt = isExtended(hand, 16, 14);
    const pinkyExt = isExtended(hand, 20, 18);
    // Thumb is tricky, usually check distance to palm or index base
    // const thumbExt = dist(hand[4], hand[9]) > dist(hand[2], hand[9]);

    const extendedCount = [indexExt, middleExt, ringExt, pinkyExt].filter(Boolean).length;

    // THUNDER FALL: Sword Finger (Index & Middle Extended, Ring & Pinky Folded)
    if (indexExt && middleExt && !ringExt && !pinkyExt) return ElementType.THUNDER_FALL;

    // WIND: Open Palm (All fingers extended)
    if (extendedCount === 4) return ElementType.WIND;

    // EARTH: Fist (No fingers extended)
    if (extendedCount === 0) return ElementType.EARTH;

    return ElementType.NONE;
  };

  const predictWebcam = () => {
    if (!videoRef.current || !canvasRef.current || !handLandmarkerRef.current) return;
    
    // If paused, just loop but don't process
    if (isPaused) {
       requestRef.current = requestAnimationFrame(predictWebcam);
       return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    
    if (!ctx) return;

    if (video.videoWidth > 0 && video.videoHeight > 0) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        let startTimeMs = performance.now();
        if (lastDetectionTimeRef.current !== video.currentTime) {
            lastDetectionTimeRef.current = video.currentTime;
            const results = handLandmarkerRef.current.detectForVideo(video, startTimeMs);

            ctx.save();
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            if (results.landmarks) {
                for (const landmarks of results.landmarks) {
                    const drawingUtils = new DrawingUtils(ctx);
                    // Demon Slayer Style: Bright White/Red tracking lines
                    drawingUtils.drawConnectors(landmarks, HandLandmarker.HAND_CONNECTIONS, {
                        color: "rgba(255, 255, 255, 0.8)",
                        lineWidth: 3
                    });
                    drawingUtils.drawLandmarks(landmarks, {
                        color: "rgba(231, 76, 60, 0.9)", // Red
                        lineWidth: 2,
                        radius: 4
                    });
                }
                
                const gesture = detectJutsu(results);

                if (gesture !== ElementType.NONE) {
                    detectionHistory.current.push(gesture);
                    if (detectionHistory.current.length > 10) detectionHistory.current.shift(); 

                    const matchCount = detectionHistory.current.filter(g => g === gesture).length;
                    
                    if (matchCount >= 5 && Date.now() - lastTriggerTime.current > SKILLS[gesture].cooldownMs) {
                        onSkillDetected(gesture, 0.5, 0.5);
                        lastTriggerTime.current = Date.now();
                        detectionHistory.current = []; 
                    } else if (matchCount >= 2) {
                         if (matchCount % 5 === 0) audioService.playChargeSound();
                         
                         // Visual Charge - Ink Stroke Effect
                         ctx.strokeStyle = SKILLS[gesture].color;
                         ctx.lineWidth = 10;
                         ctx.globalAlpha = 0.5;
                         ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
                    }
                }
            }
            ctx.restore();
        }
    }

    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-ink-black border-4 border-double border-gray-600 rounded-sm shadow-xl">
      {/* Overlay when paused */}
      {isPaused && (
        <div className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center">
            <span className="text-white font-display text-lg">MEDITATION</span>
        </div>
      )}

      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center z-50 bg-black">
          <div className="text-white text-xl font-display animate-pulse tracking-widest">
            SHARPENING BLADE...
          </div>
        </div>
      )}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="absolute w-full h-full object-cover transform -scale-x-100 opacity-80 mix-blend-luminosity contrast-125"
      />
      <canvas
        ref={canvasRef}
        className="absolute w-full h-full object-cover transform -scale-x-100"
      />
      <div className="absolute top-0 left-0 p-1 text-[10px] text-white font-serif bg-black/50">
        気 (Ki)
      </div>
    </div>
  );
};

export default HandDetector;