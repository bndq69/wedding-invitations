import React, { useEffect, useRef } from 'react';
import type { ThemeConfig } from '../../themes/themes';

interface RosePetal {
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

function drawCurvedRosePetal(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  alpha: number,
  rot: number,
  flip: number
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.rotate(rot);
  // Simulate 3D tumbling flutter in the air
  const scaleY = Math.max(0.28, Math.abs(Math.cos(flip)));
  ctx.scale(1, scaleY);

  ctx.fillStyle = color;
  ctx.beginPath();
  // Realistic curved rose petal silhouette
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(size * 0.95, -size * 0.85, size * 1.05, size * 0.45, 0, size * 0.95);
  ctx.bezierCurveTo(-size * 1.05, size * 0.45, -size * 0.95, -size * 0.85, 0, -size);
  ctx.closePath();
  ctx.fill();

  // Soft highlight vein on one side of petal
  ctx.globalAlpha = alpha * 0.28;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(-size * 0.2, -size * 0.15, size * 0.25, size * 0.5, 0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

const burstCallbacks = new Set<(palette?: string[]) => void>();

export function triggerJoyBurst(colors?: string[]) {
  burstCallbacks.forEach((cb) => cb(colors));
}

export const CelebrationEffects: React.FC<{ theme: ThemeConfig }> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstPetalsRef = useRef<RosePetal[]>([]);

  useEffect(() => {
    const palette = getThemeRosePalette(theme);

    const addShower = (customColors?: string[]) => {
      const colors = customColors && customColors.length > 0 ? customColors : palette;
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Shower rose petals thrown from top & upper sides like wedding guests showering the bride
      for (let i = 0; i < 75; i++) {
        const fromLeft = i % 3 === 0;
        const fromRight = i % 3 === 1;
        const startX = fromLeft
          ? Math.random() * w * 0.3
          : fromRight
            ? w * (0.7 + Math.random() * 0.3)
            : w * (0.15 + Math.random() * 0.7);
        const startY = fromLeft || fromRight ? h * (0.05 + Math.random() * 0.25) : -20 - Math.random() * 80;
        const vx = fromLeft
          ? 2 + Math.random() * 3.5
          : fromRight
            ? -(2 + Math.random() * 3.5)
            : (Math.random() - 0.5) * 3;
        const vy = 1.6 + Math.random() * 2.8;

        burstPetalsRef.current.push({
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
  }, [theme]);

  useEffect(() => {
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
    const ambientCount = width < 640 ? 20 : 34;

    const ambientPetals: RosePetal[] = Array.from({ length: ambientCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: 0.9 + Math.random() * 1.1,
      size: 6.5 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.03,
      flip: Math.random() * Math.PI * 2,
      vFlip: 0.03 + Math.random() * 0.04,
      swayPhase: Math.random() * Math.PI * 2,
      color: palette[i % palette.length],
      alpha: 0.48 + Math.random() * 0.32,
      isBurst: false,
      life: 1,
    }));

    let t = 0;
    let rafId = 0;

    const draw = () => {
      t += 0.025;
      ctx.clearRect(0, 0, width, height);

      // Continuous falling rose petals across the invitation
      for (const p of ambientPetals) {
        p.x += p.vx + Math.sin(t + p.swayPhase) * 0.65;
        p.y += p.vy;
        p.rot += p.vRot;
        p.flip += p.vFlip;

        if (p.y > height + 20) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 20) p.x = -16;
        if (p.x < -20) p.x = width + 16;

        ctx.save();
        ctx.translate(p.x, p.y);
        drawCurvedRosePetal(ctx, p.size, p.color, p.alpha, p.rot, p.flip);
        ctx.restore();
      }

      // Bridal shower burst petals
      const remaining: RosePetal[] = [];
      for (const b of burstPetalsRef.current) {
        b.x += b.vx + Math.sin(t * 1.4 + b.swayPhase) * 0.75;
        b.y += b.vy;
        b.vy = Math.min(3.4, b.vy + 0.025);
        b.vx *= 0.992;
        b.rot += b.vRot;
        b.flip += b.vFlip;
        if (b.y > height * 0.8) {
          b.life -= 0.02;
        }
        if (b.life <= 0 || b.y > height + 30) continue;

        ctx.save();
        ctx.translate(b.x, b.y);
        drawCurvedRosePetal(ctx, b.size, b.color, Math.max(0, b.alpha * b.life), b.rot, b.flip);
        ctx.restore();
        remaining.push(b);
      }
      burstPetalsRef.current = remaining;

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[49] pointer-events-none"
    />
  );
};
