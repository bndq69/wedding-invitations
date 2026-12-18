import React, { useEffect, useRef } from 'react';
import type { ThemeConfig } from '../../themes/themes';
import type { ParticleEffect } from '../../types/wedding';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  flip: number;
  vFlip: number;
  swayPhase: number;
  color: string;
  alpha: number;
  isBurst: boolean;
  life: number;
}

function getThemeRosePalette(theme: ThemeConfig): string[] {
  switch (theme.ornamentKind) {
    case 'royal':
      return ['#D4AF37', '#B91C1C', '#F7E7CE', '#9F1239', '#F3D06B'];
    case 'floral':
      return ['#E18AAA', '#F4C2C2', '#FFFFFF', '#D8A7B1', '#C95D7E'];
    case 'islamic':
      return ['#C49A3B', '#E5989B', '#FAF0CA', '#198754', '#F4ACB7'];
    case 'boho':
      return ['#C06C52', '#E29578', '#F8EDEB', '#D4A373', '#BC4749'];
    case 'midnight':
      return ['#E2E8F0', '#F4ACB7', '#C0C7D6', '#FFFFFF', '#FDE2E4'];
    case 'minimal':
    default:
      return ['#E5989B', '#F8EDEB', '#84A98C', '#D8A7B1', '#FFFFFF'];
  }
}

function drawParticle(
  ctx: CanvasRenderingContext2D,
  kind: ParticleEffect,
  p: Particle
) {
  ctx.save();
  ctx.globalAlpha = p.isBurst ? Math.max(0, p.alpha * p.life) : p.alpha;
  ctx.rotate(p.rot);
  ctx.fillStyle = p.color;

  if (kind === 'hearts') {
    const s = p.size * 0.7;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(s, -s * 0.6, s * 1.4, s * 0.5, 0, s * 1.3);
    ctx.bezierCurveTo(-s * 1.4, s * 0.5, -s, -s * 0.6, 0, s * 0.35);
    ctx.fill();
  } else if (kind === 'sparkles') {
    const r = p.size * 0.75;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.quadraticCurveTo(0, 0, 0, r);
    ctx.quadraticCurveTo(0, 0, -r, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r);
    ctx.fill();
  } else if (kind === 'bubbles') {
    ctx.beginPath();
    ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const scaleY = Math.max(0.28, Math.abs(Math.cos(p.flip)));
    ctx.scale(1, scaleY);
    ctx.beginPath();
    ctx.moveTo(0, -p.size);
    ctx.bezierCurveTo(p.size * 0.95, -p.size * 0.85, p.size * 1.05, p.size * 0.45, 0, p.size * 0.95);
    ctx.bezierCurveTo(-p.size * 1.05, p.size * 0.45, -p.size * 0.95, -p.size * 0.85, 0, -p.size);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

const burstCallbacks = new Set<(palette?: string[]) => void>();

export function triggerJoyBurst(colors?: string[]) {
  burstCallbacks.forEach((cb) => cb(colors));
}

export const CelebrationEffects: React.FC<{
  theme: ThemeConfig;
  effect?: ParticleEffect;
}> = ({ theme, effect = 'petals' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstRef = useRef<Particle[]>([]);

  useEffect(() => {
    if (effect === 'none') return;
    const palette = getThemeRosePalette(theme);

    const addShower = (customColors?: string[]) => {
      const colors = customColors && customColors.length > 0 ? customColors : palette;
      const w = window.innerWidth;
      const h = window.innerHeight;
      for (let i = 0; i < 70; i++) {
        const fromLeft = i % 3 === 0;
        const fromRight = i % 3 === 1;
        const startX = fromLeft
          ? Math.random() * w * 0.3
          : fromRight
            ? w * (0.7 + Math.random() * 0.3)
            : w * (0.15 + Math.random() * 0.7);
        const startY =
          fromLeft || fromRight ? h * (0.05 + Math.random() * 0.25) : -20 - Math.random() * 80;
        const vx = fromLeft
          ? 2 + Math.random() * 3.5
          : fromRight
            ? -(2 + Math.random() * 3.5)
            : (Math.random() - 0.5) * 3;
        const vy = 1.6 + Math.random() * 2.8;

        burstRef.current.push({
          x: startX,
          y: startY,
          vx,
          vy,
          size: 8 + Math.random() * 7,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.06,
          flip: Math.random() * Math.PI * 2,
          vFlip: 0.05 + Math.random() * 0.06,
          swayPhase: Math.random() * Math.PI * 2,
          color: colors[i % colors.length],
          alpha: 0.85,
          isBurst: true,
          life: 1,
        });
      }
    };

    burstCallbacks.add(addShower);
    return () => {
      burstCallbacks.delete(addShower);
    };
  }, [theme, effect]);

  useEffect(() => {
    if (effect === 'none') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const palette = getThemeRosePalette(theme);
    const ambientCount = width < 640 ? 22 : 34;

    const ambient: Particle[] = Array.from({ length: ambientCount }, (_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.35 + Math.random() * 0.75;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 6.5 + Math.random() * 5.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.03,
        flip: Math.random() * Math.PI * 2,
        vFlip: 0.03 + Math.random() * 0.04,
        swayPhase: Math.random() * Math.PI * 2,
        color: palette[i % palette.length],
        alpha: 0.45 + Math.random() * 0.35,
        isBurst: false,
        life: 1,
      };
    });

    let t = 0;
    let rafId = 0;

    const draw = () => {
      t += 0.025;
      ctx.clearRect(0, 0, width, height);

      for (const p of ambient) {
        // Random multi-directional meandering drift instead of linear top-to-bottom rain
        p.x += p.vx + Math.sin(t + p.swayPhase) * 0.45;
        p.y += p.vy + Math.cos(t * 0.85 + p.swayPhase) * 0.45;
        p.rot += p.vRot;
        p.flip += p.vFlip;

        if (p.y > height + 20) p.y = -18;
        if (p.y < -20) p.y = height + 18;
        if (p.x > width + 20) p.x = -18;
        if (p.x < -20) p.x = width + 18;

        ctx.save();
        ctx.translate(p.x, p.y);
        if (effect === 'sparkles') {
          const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.6 + p.swayPhase));
          drawParticle(ctx, effect, { ...p, alpha: p.alpha * twinkle });
        } else {
          drawParticle(ctx, effect, p);
        }
        ctx.restore();
      }

      const remaining: Particle[] = [];
      for (const b of burstRef.current) {
        b.x += b.vx + Math.sin(t * 1.4 + b.swayPhase) * 0.75;
        b.y += b.vy;
        b.vy = Math.min(3.4, b.vy + 0.025);
        b.vx *= 0.992;
        b.rot += b.vRot;
        b.flip += b.vFlip;
        if (b.y > height * 0.8) b.life -= 0.02;
        if (b.life <= 0 || b.y > height + 30) continue;

        ctx.save();
        ctx.translate(b.x, b.y);
        drawParticle(ctx, effect, b);
        ctx.restore();
        remaining.push(b);
      }
      burstRef.current = remaining;

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [theme, effect]);

  if (effect === 'none') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[49] pointer-events-none"
    />
  );
};
