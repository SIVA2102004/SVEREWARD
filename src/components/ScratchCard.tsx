'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Sparkles, Eye } from 'lucide-react';

interface ScratchCardProps {
  couponCode: string;
  rewardText: string;
  isRevealed: boolean;
  expiresAt: string;
  onReveal: () => Promise<void> | void;
  thresholdPercent?: number;
}

export function ScratchCard({
  couponCode,
  rewardText,
  isRevealed,
  expiresAt,
  onReveal,
  thresholdPercent = 45,
}: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [revealed, setRevealed] = useState(isRevealed);
  const [isDrawing, setIsDrawing] = useState(false);
  const [scratchPercent, setScratchPercent] = useState(0);

  useEffect(() => {
    setRevealed(isRevealed);
  }, [isRevealed]);

  useEffect(() => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Gold-navy metallic foil overlay
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#D4AF37');
    grad.addColorStop(0.5, '#F3E5AB');
    grad.addColorStop(1, '#B8860B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#0A192F';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCRATCH HERE TO REVEAL', width / 2, height / 2 - 6);
    ctx.font = '12px sans-serif';
    ctx.fillText('SVE REWARDS • SRI VASAVI ENTERPRISE', width / 2, height / 2 + 16);
  }, [revealed]);

  const checkScratchPercentage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    let transparent = 0;
    const total = pixels.length / 4;

    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] === 0) transparent++;
    }

    const percent = Math.round((transparent / total) * 100);
    setScratchPercent(percent);

    if (percent >= thresholdPercent && !revealed) {
      setRevealed(true);
      onReveal();
    }
  }, [onReveal, revealed, thresholdPercent]);

  const scratchAt = (clientX: number, clientY: number) => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
  };

  return (
    <div className="relative w-full max-w-sm mx-auto rounded-2xl overflow-hidden border-2 border-[#D4AF37] bg-[#0A192F] text-white shadow-xl">
      <div className="p-6 text-center min-h-[180px] flex flex-col items-center justify-center">
        <Sparkles className="w-8 h-8 text-[#D4AF37] mb-2" />
        <p className="text-xs uppercase tracking-widest text-slate-300">Your Reward</p>
        <p className="text-3xl font-extrabold text-[#D4AF37] mt-1">{rewardText}</p>
        <p className="text-xs text-slate-300 mt-2 font-mono">Code: {couponCode}</p>
        <p className="text-[11px] text-slate-400 mt-1">
          Valid until {new Date(expiresAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
        </p>
      </div>

      {!revealed && (
        <canvas
          ref={canvasRef}
          width={360}
          height={180}
          className="absolute inset-0 w-full h-full cursor-pointer touch-none"
          onMouseDown={(e) => {
            setIsDrawing(true);
            scratchAt(e.clientX, e.clientY);
          }}
          onMouseMove={(e) => {
            if (!isDrawing) return;
            scratchAt(e.clientX, e.clientY);
          }}
          onMouseUp={() => {
            setIsDrawing(false);
            checkScratchPercentage();
          }}
          onMouseLeave={() => {
            if (isDrawing) {
              setIsDrawing(false);
              checkScratchPercentage();
            }
          }}
          onTouchStart={(e) => {
            setIsDrawing(true);
            const t = e.touches[0];
            scratchAt(t.clientX, t.clientY);
          }}
          onTouchMove={(e) => {
            const t = e.touches[0];
            scratchAt(t.clientX, t.clientY);
          }}
          onTouchEnd={() => {
            setIsDrawing(false);
            checkScratchPercentage();
          }}
        />
      )}

      {!revealed && (
        <div className="bg-[#0F2442] px-4 py-2 flex items-center justify-between text-xs text-slate-300">
          <span>Scratched: {scratchPercent}%</span>
          <button
            type="button"
            onClick={() => {
              setRevealed(true);
              onReveal();
            }}
            className="inline-flex items-center gap-1 text-[#D4AF37] hover:underline font-medium"
          >
            <Eye className="w-3.5 h-3.5" /> Reveal Now
          </button>
        </div>
      )}
    </div>
  );
}
