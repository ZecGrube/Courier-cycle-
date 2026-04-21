
import React, { useRef, useEffect } from 'react';

export const AudioVisualizer: React.FC<{ isRecording: boolean }> = ({ isRecording }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (isRecording) {
      startAudio();
    } else {
      stopAudio();
    }
    return () => stopAudio();
  }, [isRecording]);

  const startAudio = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) {
        console.error("AudioContext not supported in this browser.");
        return;
      }
      
      const audioCtx = new AudioContextClass();
      const analyzer = audioCtx.createAnalyser();
      const source = audioCtx.createMediaStreamSource(stream);
      
      source.connect(analyzer);
      analyzer.fftSize = 256;
      
      audioCtxRef.current = audioCtx;
      analyzerRef.current = analyzer;
      
      draw();
    } catch (err) {
      console.error("Mic access denied or error starting audio", err);
    }
  };

  const stopAudio = () => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }

    if (audioCtxRef.current) {
      // Defensive check to prevent "Cannot close a closed AudioContext"
      if (audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(err => console.debug("Error closing context:", err));
      }
      audioCtxRef.current = null;
    }
    
    analyzerRef.current = null;

    // Clear canvas on stop
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const draw = () => {
    if (!canvasRef.current || !analyzerRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const analyzer = analyzerRef.current;
    if (!ctx) return;

    const bufferLength = analyzer.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const renderFrame = () => {
      if (!isRecording || !analyzerRef.current) return;
      
      animationFrameRef.current = requestAnimationFrame(renderFrame);
      analyzer.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const barWidth = (canvas.width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = dataArray[i] / 2;
        ctx.fillStyle = `rgb(0, ${Math.min(255, 160 + barHeight)}, 255)`;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 1;
      }
    };
    renderFrame();
  };

  return (
    <canvas 
      ref={canvasRef} 
      width={300} 
      height={80} 
      className="w-full bg-black/40 rounded-lg border border-white/10" 
    />
  );
};
