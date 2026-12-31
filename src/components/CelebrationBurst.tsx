import { useEffect, useRef } from 'react';
import { PALETTES, type PaletteId } from '../themes';

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  opacity: number;
  wobble: number;
  wobbleSpeed: number;
  gravity: number;
  shape: 'ribbon' | 'petal' | 'diamond';
}

interface CelebrationBurstProps {
  paletteId: PaletteId;
  triggerId: number;
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function CelebrationBurst({
  paletteId,
  triggerId,
}: CelebrationBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const piecesRef = useRef<ConfettiPiece[]>([]);
  const rafRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);
  const paletteRef = useRef<PaletteId>(paletteId);

  useEffect(() => {
    paletteRef.current = paletteId;
  }, [paletteId]);

  useEffect(() => {
    if (triggerId <= 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const getSize = () => ({
      w: Math.max(window.innerWidth || document.documentElement.clientWidth || 1280, 320),
      h: Math.max(window.innerHeight || document.documentElement.clientHeight || 720, 320),
    });

    const resize = () => {
      const { w, h } = getSize();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const spawnWave = (scale = 1) => {
      const { w, h } = getSize();
      const palette = PALETTES[paletteRef.current];
      const colors = [
        ...palette.fireworkColors,
        '#FFD166',
        '#FF9933',
        '#FFF4D4',
        '#FB7185',
        '#22D3EE',
      ];
      const shapes: ConfettiPiece['shape'][] = ['ribbon', 'petal', 'diamond'];

      // Side cannons blasting brightly across the center
      const fireCannon = (originX: number, originY: number, dirX: number, count: number) => {
        for (let i = 0; i < count; i++) {
          const angle =
            dirX > 0
              ? randomBetween(-Math.PI * 0.46, -Math.PI * 0.14)
              : randomBetween(-Math.PI * 0.86, -Math.PI * 0.54);
          const speed = randomBetween(11, 24) * scale;
          piecesRef.current.push({
            x: originX + randomBetween(-22, 22),
            y: originY + randomBetween(-18, 18),
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - randomBetween(2, 6),
            width: randomBetween(8, 15),
            height: randomBetween(4.5, 8.5),
            rotation: randomBetween(0, Math.PI * 2),
            rotationSpeed: randomBetween(-0.18, 0.18),
            color: colors[Math.floor(Math.random() * colors.length)],
            opacity: 1,
            wobble: randomBetween(0, Math.PI * 2),
            wobbleSpeed: randomBetween(0.06, 0.13),
            gravity: randomBetween(0.16, 0.24),
            shape: shapes[Math.floor(Math.random() * shapes.length)],
          });
        }
      };

      fireCannon(w * 0.04, h * 0.68, 1, Math.round(50 * scale));
      fireCannon(w * 0.96, h * 0.68, -1, Math.round(50 * scale));

      // Center crown fountain rising straight up behind/across the headline
      for (let i = 0; i < Math.round(38 * scale); i++) {
        const angle = randomBetween(-Math.PI * 0.82, -Math.PI * 0.18);
        const speed = randomBetween(9, 18) * scale;
        piecesRef.current.push({
          x: w * 0.5 + randomBetween(-120, 120),
          y: h * 0.62,
          vx: Math.cos(angle) * speed * 0.72,
          vy: Math.sin(angle) * speed,
          width: randomBetween(7, 13),
          height: randomBetween(4.5, 8),
          rotation: randomBetween(0, Math.PI * 2),
          rotationSpeed: randomBetween(-0.16, 0.16),
          color: colors[Math.floor(Math.random() * colors.length)],
          opacity: 1,
          wobble: randomBetween(0, Math.PI * 2),
          wobbleSpeed: randomBetween(0.05, 0.11),
          gravity: randomBetween(0.14, 0.22),
          shape: shapes[Math.floor(Math.random() * shapes.length)],
        });
      }

      // Lush top rain of glowing marigold petals & gold streamers
      for (let i = 0; i < Math.round(56 * scale); i++) {
        piecesRef.current.push({
          x: randomBetween(0, w),
          y: randomBetween(-h * 0.28, h * 0.15),
          vx: randomBetween(-1.8, 1.8),
          vy: randomBetween(2.0, 4.8),
          width: randomBetween(8, 14),
          height: randomBetween(5, 9),
          rotation: randomBetween(0, Math.PI * 2),
          rotationSpeed: randomBetween(-0.1, 0.1),
          color: colors[Math.floor(Math.random() * colors.length)],
          opacity: 0.98,
          wobble: randomBetween(0, Math.PI * 2),
          wobbleSpeed: randomBetween(0.04, 0.1),
          gravity: randomBetween(0.04, 0.08),
          shape: Math.random() > 0.35 ? 'petal' : 'ribbon',
        });
      }
    };

    const startLoop = () => {
      if (rafRef.current !== null) return;
      const animate = () => {
        const { w, h } = getSize();
        ctx.clearRect(0, 0, w, h);

        const pieces = piecesRef.current;
        for (let i = pieces.length - 1; i >= 0; i--) {
          const p = pieces[i];
          p.wobble += p.wobbleSpeed;
          p.vx *= 0.986;
          p.vy = p.vy * 0.992 + p.gravity;
          p.x += p.vx + Math.sin(p.wobble) * 1.25;
          p.y += p.vy;
          p.rotation += p.rotationSpeed;

          if (p.y > h * 0.86) {
            p.opacity -= 0.018;
          }

          if (p.opacity <= 0.01 || p.y > h + 50) {
            pieces.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.scale(1, Math.max(0.28, Math.abs(Math.cos(p.wobble))));
          ctx.globalAlpha = Math.max(0, p.opacity);
          ctx.fillStyle = p.color;

          if (p.shape === 'petal') {
            ctx.beginPath();
            ctx.ellipse(0, 0, p.width * 0.58, p.height * 0.58, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.shape === 'diamond') {
            ctx.beginPath();
            ctx.moveTo(0, -p.height * 0.72);
            ctx.lineTo(p.width * 0.58, 0);
            ctx.lineTo(0, p.height * 0.72);
            ctx.lineTo(-p.width * 0.58, 0);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
          }

          ctx.restore();
        }

        if (pieces.length > 0) {
          rafRef.current = window.requestAnimationFrame(animate);
        } else {
          ctx.clearRect(0, 0, w, h);
          rafRef.current = null;
        }
      };

      rafRef.current = window.requestAnimationFrame(animate);
    };

    // Multi-wave grand welcome celebration immediately on entry
    spawnWave(1.0);
    startLoop();

    const t1 = window.setTimeout(() => {
      spawnWave(0.75);
      startLoop();
    }, 650);
    const t2 = window.setTimeout(() => {
      spawnWave(0.65);
      startLoop();
    }, 1500);
    timersRef.current.push(t1, t2);

    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      timersRef.current.forEach((tid) => window.clearTimeout(tid));
      timersRef.current = [];
    };
  }, [triggerId]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
}
