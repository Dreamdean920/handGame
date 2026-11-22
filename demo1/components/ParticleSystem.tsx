
import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import { ElementType } from '../types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  type: ElementType;
  angle?: number;
  radius?: number;
}

export interface ParticleSystemHandle {
  emit: (x: number, y: number, type: ElementType) => void;
}

const ParticleSystem = forwardRef<ParticleSystemHandle, {}>((props, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const animationFrameId = useRef<number>(0);

  const createParticles = (x: number, y: number, type: ElementType) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;

    const count = type === ElementType.THUNDER_FALL ? 150 : 200; 
    
    for (let i = 0; i < count; i++) {
      let size = Math.random() * 10 + 5;
      let color = '#fff';
      let vx = 0;
      let vy = 0;
      let px = cx;
      let py = cy;
      let life = 1.0;
      let angle = 0;
      let radius = 0;

      if (type === ElementType.FIRE) {
        const a = Math.random() * Math.PI * 2;
        const s = Math.random() * 20 + 5;
        vx = Math.cos(a) * s;
        vy = Math.sin(a) * s;
        color = `hsl(${Math.random() * 40}, 100%, 60%)`;
        life = 1.0 + Math.random() * 0.5;
      } else if (type === ElementType.LIGHTNING) {
        const a = Math.random() * Math.PI * 2;
        const s = Math.random() * 30 + 10;
        vx = Math.cos(a) * s;
        vy = Math.sin(a) * s;
        color = `hsl(${50 + Math.random() * 20}, 100%, 80%)`; // Yellow/Gold
        size = Math.random() * 5 + 2;
        life = 0.4 + Math.random() * 0.2;
      } else if (type === ElementType.THUNDER_FALL) {
        // Vertical column
        px = cx + (Math.random() - 0.5) * 100;
        py = Math.random() * window.innerHeight;
        vy = Math.random() * 50; // Falling fast
        vx = (Math.random() - 0.5) * 2;
        color = '#ffffaa'; // Very bright yellow/white
        size = Math.random() * 8 + 2;
        life = 0.6;
      } else if (type === ElementType.VOID) {
        px = Math.random() * window.innerWidth;
        py = Math.random() * window.innerHeight;
        color = `hsl(${270 + Math.random() * 50}, 100%, 70%)`;
        size = Math.random() * 15 + 5;
        life = 1.5;
      } else if (type === ElementType.WIND) {
        angle = Math.random() * Math.PI * 2;
        radius = 10 + Math.random() * 100;
        color = `hsl(${140 + Math.random() * 40}, 100%, 90%)`;
        size = Math.random() * 3 + 1;
        life = 1.0;
      } else if (type === ElementType.EARTH) {
        px = Math.random() * window.innerWidth;
        py = window.innerHeight;
        vy = -(Math.random() * 25 + 10);
        vx = (Math.random() - 0.5) * 5;
        color = `hsl(${25 + Math.random() * 15}, 70%, ${20 + Math.random() * 30}%)`;
        size = Math.random() * 40 + 10;
        life = 1.5;
      }

      particles.current.push({
        x: px,
        y: py,
        vx,
        vy,
        life,
        maxLife: life,
        color,
        size,
        type,
        angle,
        radius
      });
    }
  };

  useImperativeHandle(ref, () => ({
    emit: (x, y, type) => {
      createParticles(x, y, type);
    }
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const update = () => {
      if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'lighter'; 

      const centerW = canvas.width / 2;
      const centerH = canvas.height / 2;

      for (let i = particles.current.length - 1; i >= 0; i--) {
        const p = particles.current[i];

        if (p.type === ElementType.VOID) {
          const dx = centerW - p.x;
          const dy = centerH - p.y;
          p.x += dx * 0.15;
          p.y += dy * 0.15;
          p.life -= 0.02;
        } else if (p.type === ElementType.WIND) {
          p.angle += 0.2;
          p.radius += 5;
          p.x = centerW + Math.cos(p.angle) * p.radius;
          p.y = centerH + Math.sin(p.angle) * p.radius;
          p.life -= 0.015;
        } else if (p.type === ElementType.THUNDER_FALL) {
           p.y += 40; // Fall extremely fast
           p.x += (Math.random() - 0.5) * 10; // Jitter
           p.life -= 0.05;
        } else if (p.type === ElementType.EARTH) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 1.0;
          p.life -= 0.01;
          ctx.globalCompositeOperation = 'source-over';
        } else {
          p.x += p.vx;
          p.y += p.vy;
          if (p.type === ElementType.FIRE) p.vy += 0.2; 
          p.life -= 0.02;
        }

        p.size *= 0.98;

        if (p.life <= 0 || p.size < 0.5) {
          particles.current.splice(i, 1);
        } else {
          ctx.beginPath();
          if (p.type === ElementType.EARTH) {
             ctx.rect(p.x - p.size/2, p.y - p.size/2, p.size, p.size);
          } else if (p.type === ElementType.THUNDER_FALL) {
             // Draw jagged lines for thunder
             ctx.moveTo(p.x, p.y - 20);
             ctx.lineTo(p.x + (Math.random()-0.5)*10, p.y + 20);
             ctx.lineWidth = 3;
             ctx.strokeStyle = p.color;
             ctx.stroke();
             continue; 
          } else {
             ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          }
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.life / p.maxLife;
          if (p.type !== ElementType.EARTH) {
             ctx.shadowBlur = 10;
             ctx.shadowColor = p.color;
          }
          ctx.fill();
        }
      }
      
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      animationFrameId.current = requestAnimationFrame(update);
    };

    update();

    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full pointer-events-none z-40" />;
});

export default ParticleSystem;