'use client';

import React, { useEffect, useRef } from 'react';

interface Point { x: number; y: number; }
interface Path {
  points: Point[];
  speed: number;
  progress: number;
  color: string;
  glowColor: string;
  width: number;
}

export default function MotherboardBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = mediaQuery.matches;
    const handleMotionChange = (e: MediaQueryListEvent) => { prefersReducedMotion = e.matches; };
    mediaQuery.addEventListener('change', handleMotionChange);

    let isTabVisible = true;
    const handleVisibilityChange = () => { isTabVisible = document.visibilityState === 'visible'; };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    let animationFrameId: number;
    const paths: Path[] = [];
    const gridSize = 40;

    const generatePaths = () => {
      paths.length = 0;
      const count = Math.min(Math.floor((width * height) / 25000), 40);

      for (let i = 0; i < count; i++) {
        const points: Point[] = [];
        let currentX = Math.random() * width;
        let currentY = Math.random() * height;
        points.push({ x: currentX, y: currentY });

        const numSegments = 4 + Math.floor(Math.random() * 6);
        for (let j = 0; j < numSegments; j++) {
          const dir = Math.random() > 0.5 ? 1 : -1;
          const len = gridSize * (1 + Math.floor(Math.random() * 5));
          if (Math.random() > 0.5) {
            currentX += dir * len;
            currentX = Math.max(0, Math.min(width, currentX));
          } else {
            currentY += dir * len;
            currentY = Math.max(0, Math.min(height, currentY));
          }
          points.push({ x: currentX, y: currentY });
        }

        // Choose color palette: emerald, gold, or coral
        const rng = Math.random();
        let color: string, glowColor: string;
        if (rng > 0.6) {
          color = 'rgba(13, 242, 118, 0.35)';
          glowColor = 'rgba(13, 242, 118, 0.12)';
        } else if (rng > 0.25) {
          color = 'rgba(255, 200, 0, 0.3)';
          glowColor = 'rgba(255, 200, 0, 0.1)';
        } else {
          color = 'rgba(255, 85, 0, 0.25)';
          glowColor = 'rgba(255, 85, 0, 0.08)';
        }

        paths.push({
          points,
          speed: 0.003 + Math.random() * 0.006,
          progress: Math.random(),
          color,
          glowColor,
          width: Math.random() > 0.7 ? 1.5 : 0.8,
        });
      }
    };

    generatePaths();

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      generatePaths();
    };
    window.addEventListener('resize', handleResize);

    const tick = () => {
      if (!isTabVisible || prefersReducedMotion) return;
      ctx.clearRect(0, 0, width, height);

      // Grid nodes
      for (let x = 0; x < width; x += gridSize * 2) {
        for (let y = 0; y < height; y += gridSize * 2) {
          const dist = Math.hypot(x - width / 2, y - height / 2);
          const alpha = Math.max(0.008, 0.03 - dist * 0.00003);
          ctx.fillStyle = `rgba(13, 242, 118, ${alpha})`;
          ctx.beginPath();
          ctx.arc(x, y, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Static trace lines
      ctx.lineWidth = 0.5;
      paths.forEach((p) => {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
        ctx.beginPath();
        ctx.moveTo(p.points[0].x, p.points[0].y);
        for (let i = 1; i < p.points.length; i++) {
          ctx.lineTo(p.points[i].x, p.points[i].y);
        }
        ctx.stroke();
      });

      // Animated electrical pulses
      paths.forEach((p) => {
        p.progress += p.speed;
        if (p.progress >= 1) p.progress = 0;

        const totalSegments = p.points.length - 1;
        const segmentProgress = p.progress * totalSegments;
        const currentSegmentIndex = Math.floor(segmentProgress);
        const localProgress = segmentProgress - currentSegmentIndex;

        if (currentSegmentIndex < totalSegments) {
          const start = p.points[currentSegmentIndex];
          const end = p.points[currentSegmentIndex + 1];
          const pulseX = start.x + (end.x - start.x) * localProgress;
          const pulseY = start.y + (end.y - start.y) * localProgress;

          // Outer glow
          const outerGlow = ctx.createRadialGradient(pulseX, pulseY, 0, pulseX, pulseY, 18);
          outerGlow.addColorStop(0, p.glowColor);
          outerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = outerGlow;
          ctx.beginPath();
          ctx.arc(pulseX, pulseY, 18, 0, Math.PI * 2);
          ctx.fill();

          // Inner glow
          const innerGlow = ctx.createRadialGradient(pulseX, pulseY, 0, pulseX, pulseY, 6);
          innerGlow.addColorStop(0, p.color);
          innerGlow.addColorStop(0.4, p.color.replace(/[\d.]+\)$/, '0.15)'));
          innerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = innerGlow;
          ctx.beginPath();
          ctx.arc(pulseX, pulseY, 6, 0, Math.PI * 2);
          ctx.fill();

          // Bright core
          ctx.fillStyle = p.color.replace(/[\d.]+\)$/, '0.95)');
          ctx.beginPath();
          ctx.arc(pulseX, pulseY, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      animationFrameId = requestAnimationFrame(tick);
    };

    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.01)';
      ctx.lineWidth = 0.5;
      paths.forEach((p) => {
        ctx.beginPath();
        ctx.moveTo(p.points[0].x, p.points[0].y);
        for (let i = 1; i < p.points.length; i++) {
          ctx.lineTo(p.points[i].x, p.points[i].y);
        }
        ctx.stroke();
      });
    } else {
      tick();
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      mediaQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <>
      {/* Mesh gradient layer behind canvas */}
      <div className="fixed inset-0 -z-20 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 20% 10%, rgba(13, 242, 118, 0.07) 0%, transparent 60%),
            radial-gradient(ellipse 60% 80% at 85% 80%, rgba(255, 200, 0, 0.05) 0%, transparent 55%),
            radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255, 85, 0, 0.03) 0%, transparent 60%),
            #020604
          `
        }}
      />
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none -z-10"
        style={{ mixBlendMode: 'screen' }}
      />
    </>
  );
}
