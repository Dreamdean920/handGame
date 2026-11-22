import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker, DrawingUtils } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/+esm';

interface LocalHandProps {
  onFrame: (landmarks: any[]) => void;
}

const LocalHand: React.FC<LocalHandProps> = ({ onFrame }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number>(0);
  const lastDetectionTimeRef = useRef<number>(0);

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

  const predictWebcam = () => {
    if (!videoRef.current || !canvasRef.current || !handLandmarkerRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    
    if (!ctx) return;

    if (video.videoWidth > 0 && video.videoHeight > 0) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        let startTimeMs = performance.now();
        if (video.currentTime !== lastDetectionTimeRef.current) {
             lastDetectionTimeRef.current = video.currentTime;
             const results = handLandmarkerRef.current.detectForVideo(video, startTimeMs);

             // CLEAR CANVAS ONLY IF WE HAVE A NEW FRAME TO DRAW
             // OR IF WE ARE NOT DETECTING ANYTHING (TO CLEAR OLD DRAWINGS)
             ctx.save();
             ctx.clearRect(0, 0, canvas.width, canvas.height);

             if (results.landmarks && results.landmarks.length > 0) {
                onFrame(results.landmarks);

                for (const landmarks of results.landmarks) {
                    const drawingUtils = new DrawingUtils(ctx);
                    drawingUtils.drawConnectors(landmarks, HandLandmarker.HAND_CONNECTIONS, {
                        color: "rgba(255, 255, 255, 0.8)",
                        lineWidth: 3
                    });
                    drawingUtils.drawLandmarks(landmarks, {
                        color: "rgba(231, 76, 60, 0.9)", 
                        lineWidth: 2,
                        radius: 4
                    });
                }
             } else {
                 onFrame([]);
             }
             ctx.restore();
        } else {
            // If video time hasn't advanced, don't clear canvas to avoid flickering
        }
    }

    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-ink-black border-4 border-double border-gray-600 rounded-sm shadow-xl">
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
        muted
        className="absolute w-full h-full object-cover transform -scale-x-100"
      />
      <canvas
        ref={canvasRef}
        className="absolute w-full h-full object-cover transform -scale-x-100"
      />
      <div className="absolute top-0 left-0 p-1 text-[10px] text-white font-serif bg-black/50">
        YOU
      </div>
    </div>
  );
};

export default LocalHand;

