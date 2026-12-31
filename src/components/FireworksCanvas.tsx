import { useEffect, useRef } from 'react';
import { PALETTES, type PaletteId } from '../themes';
import { fireworkAudio } from '../utils/fireworkAudio';

type BurstStyle = 'chrysanthemum' | 'willow' | 'ring' | 'crown';

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  secondaryColor: string;
  style: BurstStyle;
  trail: Array<{ x: number; y: number }>;
  size: number;
}

interface Spark {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  decay: number;
  gravity: number;
  friction: number;
  radius: number;
  twinkle: boolean;
  canCrack?: boolean;
}

interface SkyFlash {
  x: number;
  y: number;
  color: string;
  alpha: number;
  radius: number;
}

export interface LaunchRequest {
  id: number;
  kind: 'single' | 'finale' | 'wish';
  xRatio?: number;
  yRatio?: number;
}

interface FireworksCanvasProps {
  paletteId: PaletteId;
  autoPlay: boolean;
  launchRequest: LaunchRequest | null;
  className?: string;
  onManualBurst?: () => void;
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function FireworksCanvas({
  paletteId,
  autoPlay,
  launchRequest,
  className = '',
  onManualBurst,
}: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paletteRef = useRef<PaletteId>(paletteId);
  const autoPlayRef = useRef<boolean>(autoPlay);
  const rocketsRef = useRef<Rocket[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const flashesRef = useRef<SkyFlash[]>([]);
  const timersRef = useRef<number[]>([]);
  const reducedMotionRef = useRef<boolean>(false);
  const sizeRef = useRef({ width: 1280, height: 720 });

  useEffect(() => {
    paletteRef.current = paletteId;
  }, [paletteId]);

  useEffect(() => {
    autoPlayRef.current = autoPlay;
  }, [autoPlay]);

  const spawnBurstAt = (
    x: number,
    y: number,
    color: string,
    secondaryColor: string,
    style: BurstStyle,
    scale = 1
  ) => {
    const sparks = sparksRef.current;
    flashesRef.current.push({
      x,
      y,
      color,
      alpha: 0.24,
      radius: 170 * scale,
    });

    fireworkAudio.playBurst(scale);

    const count =
      style === 'willow'
        ? Math.round(78 * scale)
        : style === 'ring'
          ? Math.round(52 * scale)
          : Math.round(92 * scale);

    for (let i = 0; i < count; i++) {
      const baseAngle = (Math.PI * 2 * i) / count;
      const angle =
        style === 'ring'
          ? baseAngle + randomBetween(-0.025, 0.025)
          : baseAngle + randomBetween(-0.08, 0.08);

      let speed = randomBetween(2.3, 6.8) * scale;
      let gravity = 0.056;
      let friction = 0.972;
      let decay = randomBetween(0.0068, 0.013);
      let radius = randomBetween(1.8, 3.0);
      let sparkColor = i % 3 === 0 ? secondaryColor : color;

      if (style === 'ring') {
        speed = randomBetween(4.2, 4.75) * scale;
        gravity = 0.036;
        friction = 0.975;
        decay = randomBetween(0.008, 0.013);
      } else if (style === 'willow') {
        speed = randomBetween(1.6, 5.6) * scale;
        gravity = 0.075;
        friction = 0.962;
        decay = randomBetween(0.0052, 0.0095);
        radius = randomBetween(1.6, 2.6);
        sparkColor = i % 4 === 0 ? '#FFF7E0' : color;
      } else if (style === 'crown') {
        speed = randomBetween(2.6, 6.4) * scale;
        gravity = 0.048;
        friction = 0.97;
        decay = randomBetween(0.0078, 0.013);
      }

      sparks.push({
        x,
        y,
        prevX: x,
        prevY: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: sparkColor,
        alpha: 1,
        decay,
        gravity,
        friction,
        radius,
        twinkle: style !== 'ring' && Math.random() > 0.42,
        canCrack: style === 'crown' && i % 9 === 0,
      });
    }

    // Inner bright core shimmer
    const coreCount = Math.round(22 * scale);
    for (let i = 0; i < coreCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = randomBetween(0.6, 2.4) * scale;
      sparks.push({
        x,
        y,
        prevX: x,
        prevY: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color: '#FFF9EC',
        alpha: 0.95,
        decay: randomBetween(0.02, 0.032),
        gravity: 0.035,
        friction: 0.95,
        radius: randomBetween(1.1, 1.9),
        twinkle: true,
      });
    }
  };

  const launchRocket = (
    targetXRatio?: number,
    targetYRatio?: number,
    preferredStyle?: BurstStyle,
    size = 1
  ) => {
    const { width, height } = sizeRef.current;
    const palette = PALETTES[paletteRef.current];
    const styles: BurstStyle[] = ['chrysanthemum', 'willow', 'ring', 'crown'];
    const tx =
      targetXRatio !== undefined
        ? width * targetXRatio
        : width * randomBetween(0.14, 0.86);
    const ty =
      targetYRatio !== undefined
        ? height * targetYRatio
        : height * randomBetween(0.14, 0.44);

    const startX = tx + randomBetween(-width * 0.07, width * 0.07);
    const startY = height + 10;
    const travelFrames = randomBetween(34, 46);
    const gravity = 0.085;
    const vx = (tx - startX) / travelFrames;
    const vy = (ty - startY - 0.5 * gravity * travelFrames * travelFrames) / travelFrames;

    const color = pick(palette.fireworkColors);
    const secondaryColor =
      pick(palette.fireworkColors.filter((c) => c !== color)) || '#FFF5D6';

    rocketsRef.current.push({
      x: startX,
      y: startY,
      vx,
      vy,
      targetY: ty,
      color,
      secondaryColor,
      style: preferredStyle || pick(styles),
      trail: [],
      size,
    });

    fireworkAudio.playLaunch();
  };

  const triggerFinale = () => {
    fireworkAudio.playChime();
    const volleys = [
      { delay: 0, x: 0.24, y: 0.28, style: 'chrysanthemum' as BurstStyle, size: 1.1 },
      { delay: 140, x: 0.76, y: 0.25, style: 'willow' as BurstStyle, size: 1.15 },
      { delay: 320, x: 0.5, y: 0.2, style: 'crown' as BurstStyle, size: 1.28 },
      { delay: 560, x: 0.16, y: 0.34, style: 'ring' as BurstStyle, size: 1.0 },
      { delay: 720, x: 0.84, y: 0.33, style: 'ring' as BurstStyle, size: 1.0 },
      { delay: 980, x: 0.38, y: 0.24, style: 'willow' as BurstStyle, size: 1.18 },
      { delay: 1120, x: 0.62, y: 0.22, style: 'chrysanthemum' as BurstStyle, size: 1.2 },
      { delay: 1480, x: 0.5, y: 0.17, style: 'crown' as BurstStyle, size: 1.35 },
      { delay: 1620, x: 0.28, y: 0.31, style: 'chrysanthemum' as BurstStyle, size: 1.1 },
      { delay: 1740, x: 0.72, y: 0.3, style: 'willow' as BurstStyle, size: 1.15 },
    ];

    volleys.forEach((v) => {
      const tid = window.setTimeout(() => {
        launchRocket(v.x, v.y, v.style, v.size);
      }, v.delay);
      timersRef.current.push(tid);
    });
  };

  useEffect(() => {
    if (!launchRequest) return;
    if (launchRequest.kind === 'finale') {
      triggerFinale();
    } else if (launchRequest.kind === 'wish') {
      const xR = launchRequest.xRatio ?? randomBetween(0.32, 0.68);
      const yR = launchRequest.yRatio ?? randomBetween(0.18, 0.34);
      launchRocket(xR, yR, 'willow', 1.15);
      const tid = window.setTimeout(() => {
        launchRocket(
          Math.min(0.86, Math.max(0.14, xR + randomBetween(-0.18, 0.18))),
          randomBetween(0.2, 0.38),
          'ring',
          0.95
        );
      }, 240);
      timersRef.current.push(tid);
    } else {
      launchRocket(launchRequest.xRatio, launchRequest.yRatio, undefined, 1.05);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [launchRequest?.id]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = media.matches;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    media.addEventListener('change', onMotionChange);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      sizeRef.current = { width: w, height: h };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Immediate grand celebration bursts right as the user enters the page
    {
      const palette = PALETTES[paletteRef.current];
      const { width, height } = sizeRef.current;
      const c1 = palette.fireworkColors[0] || '#FF9933';
      const c2 = palette.fireworkColors[2] || '#FFD166';
      const c3 = palette.fireworkColors[5] || '#FB7185';
      const c4 = palette.fireworkColors[1] || '#FFB703';

      // Frame-1 mid-air explosions for instant arrival impact
      spawnBurstAt(width * 0.22, height * 0.28, c1, c2, 'chrysanthemum', 1.2);
      spawnBurstAt(width * 0.78, height * 0.25, c2, c3, 'willow', 1.25);
      spawnBurstAt(width * 0.5, height * 0.19, c4, '#FFF6DC', 'crown', 1.32);

      // Multi-wave rapid celebration volley across the first 2.5 seconds
      const t1 = window.setTimeout(() => {
        spawnBurstAt(sizeRef.current.width * 0.34, sizeRef.current.height * 0.32, c3, '#FFF6DC', 'ring', 1.08);
        spawnBurstAt(sizeRef.current.width * 0.66, sizeRef.current.height * 0.3, c1, c2, 'ring', 1.08);
      }, 380);
      const t2 = window.setTimeout(() => {
        launchRocket(0.16, 0.3, 'willow', 1.15);
        launchRocket(0.84, 0.28, 'chrysanthemum', 1.18);
      }, 720);
      const t3 = window.setTimeout(() => {
        launchRocket(0.5, 0.18, 'crown', 1.3);
        launchRocket(0.32, 0.24, 'chrysanthemum', 1.1);
        launchRocket(0.68, 0.23, 'willow', 1.12);
      }, 1250);
      timersRef.current.push(t1, t2, t3);
    }

    let rafId = 0;
    let lastAutoTime = performance.now();
    let nextAutoGap = randomBetween(950, 1550);

    const render = (now: number) => {
      const { width, height } = sizeRef.current;

      // Clear with softer fade trail so luminous firework streaks linger vividly
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.13)';
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = 'lighter';

      // Draw sky ambient bloom flashes
      const flashes = flashesRef.current;
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
        grad.addColorStop(0, `${f.color}${Math.round(f.alpha * 255).toString(16).padStart(2, '0')}`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
        f.alpha *= 0.88;
        if (f.alpha < 0.01) {
          flashes.splice(i, 1);
        }
      }

      // Auto ambient launches
      if (
        autoPlayRef.current &&
        !document.hidden &&
        now - lastAutoTime >= nextAutoGap
      ) {
        launchRocket(undefined, undefined, undefined, randomBetween(0.95, 1.24));
        if (Math.random() > 0.42) {
          const tid = window.setTimeout(() => {
            if (autoPlayRef.current) {
              launchRocket(undefined, undefined, undefined, randomBetween(0.88, 1.14));
            }
          }, randomBetween(160, 340));
          timersRef.current.push(tid);
        }
        lastAutoTime = now;
        nextAutoGap = randomBetween(950, 1750);
      }

      // Update rockets
      const rockets = rocketsRef.current;
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.085;

        // Draw rocket trail
        if (r.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let j = 1; j < r.trail.length; j++) {
            ctx.lineTo(r.trail[j].x, r.trail[j].y);
          }
          ctx.strokeStyle = 'rgba(255, 224, 168, 0.72)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Rocket head glow
        ctx.fillStyle = '#FFF5DC';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
        ctx.fill();

        if (r.vy >= -0.25 || r.y <= r.targetY) {
          spawnBurstAt(r.x, r.y, r.color, r.secondaryColor, r.style, r.size);
          rockets.splice(i, 1);
        }
      }

      // Update sparks
      const sparks = sparksRef.current;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.prevX = s.x;
        s.prevY = s.y;
        s.vx *= s.friction;
        s.vy *= s.friction;
        s.vy += s.gravity;
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.canCrack && s.alpha < 0.42) {
          s.canCrack = false;
          for (let k = 0; k < 6; k++) {
            const a = (Math.PI * 2 * k) / 6 + Math.random() * 0.4;
            const spd = randomBetween(0.9, 1.9);
            sparks.push({
              x: s.x,
              y: s.y,
              prevX: s.x,
              prevY: s.y,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              color: '#FFF6D6',
              alpha: 0.9,
              decay: 0.036,
              gravity: 0.05,
              friction: 0.93,
              radius: 1.1,
              twinkle: true,
            });
          }
        }

        if (s.alpha <= 0.01) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle ? (Math.random() > 0.2 ? 1 : 0.45) : 1;
        ctx.globalAlpha = Math.max(0, Math.min(1, s.alpha * flicker));

        // Motion streak
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.radius * 1.15;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Crisp glowing tip
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      timersRef.current.forEach((tid) => window.clearTimeout(tid));
      timersRef.current = [];
      ro.disconnect();
      media.removeEventListener('change', onMotionChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / Math.max(1, rect.width);
    const yRatio = Math.min(0.75, Math.max(0.08, (e.clientY - rect.top) / Math.max(1, rect.height)));
    const palette = PALETTES[paletteRef.current];
    const color = pick(palette.fireworkColors);
    const secondary = pick(palette.fireworkColors.filter((c) => c !== color)) || '#FFF5D6';
    const styles: BurstStyle[] = ['chrysanthemum', 'willow', 'ring', 'crown'];

    spawnBurstAt(
      xRatio * sizeRef.current.width,
      yRatio * sizeRef.current.height,
      color,
      secondary,
      pick(styles),
      1.06
    );
    onManualBurst?.();
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      aria-label="Interactive fireworks night sky canvas"
      className={`cursor-crosshair touch-manipulation ${className}`}
    />
  );
}
