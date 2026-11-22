import React, { useEffect, useRef } from 'react';
import { HandLandmarker, DrawingUtils } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/+esm';

interface RemoteHandProps {
  landmarksData: any[]; // Receive raw landmarks data
}

const RemoteHand: React.FC<RemoteHandProps> = ({ landmarksData }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Always clear canvas first
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (landmarksData && landmarksData.length > 0) {
        const drawingUtils = new DrawingUtils(ctx);
        
        for (const landmarks of landmarksData) {
            // Basic validation to ensure landmarks structure is correct
            if (Array.isArray(landmarks)) {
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
        }
    }

  }, [landmarksData]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-ink-black border-4 border-double border-slayer-red rounded-sm shadow-xl">
      <div className="absolute inset-0 bg-black opacity-90"></div> {/* Dark background for remote */}
      <canvas
        ref={canvasRef}
        width={640}
        height={480}
        className="absolute w-full h-full object-contain transform -scale-x-100" 
      />
       <div className="absolute top-0 right-0 p-1 text-[10px] text-slayer-red font-serif bg-black/50">
        ENEMY
      </div>
    </div>
  );
};

export default RemoteHand;

