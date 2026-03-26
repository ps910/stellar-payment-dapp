'use client';

import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  speed: number;
  twinkleSpeed: number;
  twinkleOffset: number;
}

interface ShootingStar {
  x: number;
  y: number;
  length: number;
  speed: number;
  opacity: number;
  angle: number;
  life: number;
  maxLife: number;
  active: boolean;
}

export default function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let time = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resize();
    window.addEventListener('resize', resize);

    // Parallax mouse tracking
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      };
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Generate stars — three layers for parallax depth
    const starsBack: Star[] = Array.from({ length: 120 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 0.8 + 0.2,
      opacity: Math.random() * 0.4 + 0.1,
      speed: Math.random() * 0.05 + 0.01,
      twinkleSpeed: Math.random() * 0.015 + 0.003,
      twinkleOffset: Math.random() * Math.PI * 2,
    }));

    const starsMid: Star[] = Array.from({ length: 60 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 1.2 + 0.5,
      opacity: Math.random() * 0.6 + 0.2,
      speed: Math.random() * 0.1 + 0.03,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
      twinkleOffset: Math.random() * Math.PI * 2,
    }));

    const starsFront: Star[] = Array.from({ length: 30 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 1.8 + 0.8,
      opacity: Math.random() * 0.8 + 0.2,
      speed: Math.random() * 0.15 + 0.05,
      twinkleSpeed: Math.random() * 0.025 + 0.008,
      twinkleOffset: Math.random() * Math.PI * 2,
    }));

    // Shooting stars pool
    const shootingStars: ShootingStar[] = Array.from({ length: 3 }, () => ({
      x: 0,
      y: 0,
      length: 0,
      speed: 0,
      opacity: 0,
      angle: 0,
      life: 0,
      maxLife: 0,
      active: false,
    }));

    let nextShootingStarTime = 100 + Math.random() * 200;

    const spawnShootingStar = (s: ShootingStar) => {
      s.x = Math.random() * canvas.width * 0.8;
      s.y = Math.random() * canvas.height * 0.3;
      s.length = 60 + Math.random() * 80;
      s.speed = 6 + Math.random() * 8;
      s.angle = (Math.PI / 6) + Math.random() * (Math.PI / 6);
      s.life = 0;
      s.maxLife = 40 + Math.random() * 30;
      s.active = true;
    };

    // Nebula positions
    const nebulae = [
      { x: 0.15, y: 0.2, r: 300, color: '79, 195, 247' },
      { x: 0.85, y: 0.7, r: 250, color: '149, 117, 205' },
      { x: 0.5, y: 0.85, r: 200, color: '212, 168, 67' },
    ];

    const drawStarLayer = (stars: Star[], parallaxFactor: number) => {
      const mx = mouseRef.current.x * parallaxFactor;
      const my = mouseRef.current.y * parallaxFactor;

      stars.forEach((star) => {
        const twinkle = Math.sin(time * star.twinkleSpeed + star.twinkleOffset);
        const opacity = star.opacity * (0.6 + twinkle * 0.4);
        const sx = star.x + mx;
        const sy = star.y + my;

        ctx.beginPath();
        ctx.arc(sx, sy, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220, 230, 255, ${opacity})`;
        ctx.fill();

        // Glow for larger stars
        if (star.size > 1.2) {
          const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, star.size * 4);
          glow.addColorStop(0, `rgba(200, 220, 255, ${opacity * 0.3})`);
          glow.addColorStop(1, 'rgba(200, 220, 255, 0)');
          ctx.fillStyle = glow;
          ctx.fillRect(sx - star.size * 4, sy - star.size * 4, star.size * 8, star.size * 8);
        }

        // Drift
        star.y += star.speed * 0.1;
        if (star.y > canvas.height + 10) {
          star.y = -10;
          star.x = Math.random() * canvas.width;
        }
      });
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw nebulae
      nebulae.forEach(({ x, y, r, color }) => {
        const grad = ctx.createRadialGradient(
          x * canvas.width,
          y * canvas.height,
          0,
          x * canvas.width,
          y * canvas.height,
          r
        );
        grad.addColorStop(0, `rgba(${color}, 0.04)`);
        grad.addColorStop(1, `rgba(${color}, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      });

      // Draw star layers with parallax
      drawStarLayer(starsBack, 2);
      drawStarLayer(starsMid, 5);
      drawStarLayer(starsFront, 10);

      // Shooting stars
      time++;
      nextShootingStarTime--;

      if (nextShootingStarTime <= 0) {
        const inactive = shootingStars.find((s) => !s.active);
        if (inactive) spawnShootingStar(inactive);
        nextShootingStarTime = 150 + Math.random() * 300;
      }

      shootingStars.forEach((s) => {
        if (!s.active) return;

        s.life++;
        const progress = s.life / s.maxLife;
        const fadeIn = Math.min(s.life / 5, 1);
        const fadeOut = 1 - Math.max((progress - 0.6) / 0.4, 0);
        const alpha = fadeIn * fadeOut * 0.8;

        const dx = Math.cos(s.angle) * s.speed;
        const dy = Math.sin(s.angle) * s.speed;

        // Draw trail
        const tailX = s.x - Math.cos(s.angle) * s.length * progress;
        const tailY = s.y - Math.sin(s.angle) * s.length * progress;

        const grad = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
        grad.addColorStop(0, `rgba(255, 255, 255, 0)`);
        grad.addColorStop(0.7, `rgba(220, 230, 255, ${alpha * 0.5})`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${alpha})`);

        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Head glow
        const headGlow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 4);
        headGlow.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        headGlow.addColorStop(1, `rgba(255, 255, 255, 0)`);
        ctx.fillStyle = headGlow;
        ctx.fillRect(s.x - 4, s.y - 4, 8, 8);

        s.x += dx;
        s.y += dy;

        if (s.life >= s.maxLife) s.active = false;
      });

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}
