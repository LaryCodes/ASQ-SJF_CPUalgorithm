'use client';

import React, { useEffect, useRef } from 'react';

interface Point {
  x: number;
  y: number;
}

interface Path {
  points: Point[];
  speed: number;
  progress: number;
  color: string;
  width: number;
}

export default function MotherboardBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Check for reduced motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = mediaQuery.matches;

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
    };
    mediaQuery.addEventListener('change', handleMotionChange);

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Grid coordinates
    const gridSize = 40;
    const paths: Path[] = [];

    // Generate fixed circuit lines & packets
    const generatePaths = () => {
      paths.length = 0;
      const cols = Math.floor(width / gridSize);
      const rows = Math.floor(height / gridSize);

      // Limit paths based on screen size to optimize performance
      const maxPaths = Math.min(30, Math.floor((cols * rows) / 8));

      for (let i = 0; i < maxPaths; i++) {
        // Start from a random grid node
        const startX = Math.floor(Math.random() * cols) * gridSize;
        const startY = Math.floor(Math.random() * rows) * gridSize;

        const points: Point[] = [{ x: startX, y: startY }];
        let currentX = startX;
        let currentY = startY;

        // Create a multi-segment orthogonal path (circuit trace)
        const segments = 2 + Math.floor(Math.random() * 3);
        for (let j = 0; j < segments; j++) {
          const horizontal = Math.random() > 0.5;
          const dir = Math.random() > 0.5 ? 1 : -1;
          const len = (1 + Math.floor(Math.random() * 4)) * gridSize;

          if (horizontal) {
            currentX += dir * len;
            // Bound check
            currentX = Math.max(0, Math.min(width, currentX));
          } else {
            currentY += dir * len;
            // Bound check
            currentY = Math.max(0, Math.min(height, currentY));
          }
          points.push({ x: currentX, y: currentY });
        }

        const isASQ = Math.random() > 0.6;
        paths.push({
          points,
          speed: 0.005 + Math.random() * 0.008,
          progress: Math.random(),
          color: isASQ ? 'rgba(13, 242, 118, 0.4)' : 'rgba(255, 200, 0, 0.35)', // Emerald or Gold
          width: Math.random() > 0.7 ? 1.5 : 1,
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

    // Keep track of tab state
    let isTabVisible = true;
    const handleVisibilityChange = () => {
      isTabVisible = document.visibilityState === 'visible';
      if (isTabVisible && !prefersReducedMotion) {
        tick();
      } else {
        cancelAnimationFrame(animationFrameId);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Render loop
    const tick = () => {
      if (!isTabVisible || prefersReducedMotion) return;

      // Draw very faint motherboard traces
      ctx.clearRect(0, 0, width, height);

      // 1. Draw subtle background grid nodes (dots)
      ctx.fillStyle = 'rgba(13, 242, 118, 0.015)';
      const skipRows = 2; // draw every N grid items to stay efficient
      for (let x = 0; x < width; x += gridSize * 2) {
        for (let y = 0; y < height; y += gridSize * 2) {
          ctx.beginPath();
          ctx.arc(x, y, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Draw static trace lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.012)';
      ctx.lineWidth = 0.5;
      paths.forEach((p) => {
        ctx.beginPath();
        ctx.moveTo(p.points[0].x, p.points[0].y);
        for (let i = 1; i < p.points.length; i++) {
          ctx.lineTo(p.points[i].x, p.points[i].y);
        }
        ctx.stroke();
      });

      // 3. Draw moving electrical pulses (particles)
      paths.forEach((p) => {
        p.progress += p.speed;
        if (p.progress >= 1) {
          p.progress = 0;
        }

        // Find position of the pulse along the path
        const totalSegments = p.points.length - 1;
        const segmentProgress = p.progress * totalSegments;
        const currentSegmentIndex = Math.floor(segmentProgress);
        const localProgress = segmentProgress - currentSegmentIndex;

        if (currentSegmentIndex < totalSegments) {
          const start = p.points[currentSegmentIndex];
          const end = p.points[currentSegmentIndex + 1];

          const pulseX = start.x + (end.x - start.x) * localProgress;
          const pulseY = start.y + (end.y - start.y) * localProgress;

          // Draw Glowing Packet
          const gradient = ctx.createRadialGradient(pulseX, pulseY, 0, pulseX, pulseY, 6);
          gradient.addColorStop(0, p.color);
          gradient.addColorStop(0.3, p.color.replace('0.4', '0.25'));
          gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(pulseX, pulseY, 6, 0, Math.PI * 2);
          ctx.fill();

          // Small bright core dot
          ctx.fillStyle = p.color.replace('0.4', '0.9');
          ctx.beginPath();
          ctx.arc(pulseX, pulseY, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      animationFrameId = requestAnimationFrame(tick);
    };

    // If reduced motion is requested, render just the static lines and stop
    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.008)';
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
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none -z-10 bg-[#030806]"
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
