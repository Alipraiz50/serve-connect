'use client';

import { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';
import Script from 'next/script'; // Import Script to load MediaPipe from CDN
import { motion } from 'framer-motion';
import { X, Hand, Loader2 } from 'lucide-react';

export default function HandScroll() {
  const [isEnabled, setIsEnabled] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);
  
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  
  // Scroll speed configuration
  const SCROLL_SPEED = 15;
  const ACTIVE_ZONE_TOP = 0.3; 
  const ACTIVE_ZONE_BOTTOM = 0.7; 

  useEffect(() => {
    let hands: any = null;

    if (isEnabled && isScriptLoaded) {
      // 1. Initialize MediaPipe Hands from Window Object (CDN)
      // @ts-ignore
      if (typeof window !== 'undefined' && window.Hands) {
        // @ts-ignore
        hands = new window.Hands({
          locateFile: (file: string) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
          },
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        hands.onResults(onResults);

        // 2. Start the Loop
        const detectHands = async () => {
          if (
            webcamRef.current &&
            webcamRef.current.video &&
            webcamRef.current.video.readyState === 4
          ) {
            await hands?.send({ image: webcamRef.current.video });
            setIsLoaded(true);
          }
          requestRef.current = requestAnimationFrame(detectHands);
        };

        detectHands();
      }
    }

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (hands) hands.close();
      setIsLoaded(false);
    };
  }, [isEnabled, isScriptLoaded]);

  const onResults = (results: any) => {
    if (!canvasRef.current || !webcamRef.current || !webcamRef.current.video) return;

    const videoWidth = webcamRef.current.video.videoWidth;
    const videoHeight = webcamRef.current.video.videoHeight;
    canvasRef.current.width = videoWidth;
    canvasRef.current.height = videoHeight;

    const canvasCtx = canvasRef.current.getContext('2d');
    if (!canvasCtx) return;

    // Draw video frame
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    canvasCtx.drawImage(results.image, 0, 0, canvasRef.current.width, canvasRef.current.height);

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const landmarks = results.multiHandLandmarks[0];
      
      // Index Finger Tip is #8
      const indexFingerTip = landmarks[8];
      const y = indexFingerTip.y; 

      const x = indexFingerTip.x * canvasRef.current.width;
      const py = y * canvasRef.current.height;
      
      // Visual Marker
      canvasCtx.beginPath();
      canvasCtx.arc(x, py, 10, 0, 2 * Math.PI);
      canvasCtx.fillStyle = "#6366f1"; 
      canvasCtx.fill();

      // SCROLL LOGIC
      if (y < ACTIVE_ZONE_TOP) {
        window.scrollBy({ top: -SCROLL_SPEED, behavior: 'auto' });
        drawIndicator(canvasCtx, "SCROLL UP", x, py);
      } else if (y > ACTIVE_ZONE_BOTTOM) {
        window.scrollBy({ top: SCROLL_SPEED, behavior: 'auto' });
        drawIndicator(canvasCtx, "SCROLL DOWN", x, py);
      }
    }
    canvasCtx.restore();
  };

  const drawIndicator = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number) => {
    ctx.font = "bold 20px Arial";
    ctx.fillStyle = "white";
    ctx.shadowColor = "black";
    ctx.shadowBlur = 4;
    ctx.fillText(text, x + 15, y);
  };

  return (
    <>
      {/* Load MediaPipe Library from CDN */}
      <Script 
        src="https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js" 
        strategy="lazyOnload" 
        onLoad={() => setIsScriptLoaded(true)}
      />

      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
        <button
          onClick={() => setIsEnabled(!isEnabled)}
          disabled={!isScriptLoaded}
          className={`p-4 rounded-full shadow-lg transition-all duration-300 flex items-center gap-2 ${
            isEnabled 
              ? 'bg-red-500 hover:bg-red-600 text-white' 
              : 'bg-indigo-600 hover:bg-indigo-500 text-white animate-pulse'
          } ${!isScriptLoaded ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isEnabled ? <X size={24} /> : <Hand size={24} />}
          {!isEnabled && <span className="font-bold hidden md:block">
            {isScriptLoaded ? 'Enable Hand Scroll' : 'Loading AI...'}
          </span>}
        </button>

        {isEnabled && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-64 h-48 rounded-xl overflow-hidden border-2 border-indigo-500 shadow-2xl bg-black"
          >
            <Webcam
              ref={webcamRef}
              mirrored={true}
              className="absolute opacity-0 w-full h-full"
              width={320}
              height={240}
            />
            
            <canvas
              ref={canvasRef}
              className="absolute top-0 left-0 w-full h-full object-cover transform scale-x-[-1]" 
            />
            
            {/* Zones UI */}
            <div className="absolute top-0 left-0 w-full h-[30%] bg-indigo-500/20 border-b border-indigo-500/50 pointer-events-none flex items-start justify-center pt-1">
               <span className="text-[10px] font-bold text-indigo-200">UP ZONE</span>
            </div>
            <div className="absolute bottom-0 left-0 w-full h-[30%] bg-indigo-500/20 border-t border-indigo-500/50 pointer-events-none flex items-end justify-center pb-1">
               <span className="text-[10px] font-bold text-indigo-200">DOWN ZONE</span>
            </div>

            {!isLoaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/90 text-white z-10 flex-col gap-2">
                <Loader2 className="animate-spin text-indigo-500" />
                <span className="text-xs">Initializing Camera...</span>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </>
  );
}