import type { CSSProperties } from 'react';
import { PALETTES, type PaletteId } from '../themes';

interface SkyLanternsProps {
  paletteId: PaletteId;
}

const LANTERNS = [
  { left: '7%', size: 22, duration: '26s', delay: '-4s', drift: '28px', opacity: 0.72 },
  { left: '19%', size: 15, duration: '31s', delay: '-17s', drift: '-22px', opacity: 0.56 },
  { left: '34%', size: 18, duration: '28s', delay: '-9s', drift: '18px', opacity: 0.52 },
  { left: '63%', size: 16, duration: '29s', delay: '-13s', drift: '-24px', opacity: 0.58 },
  { left: '78%', size: 25, duration: '24s', delay: '-2s', drift: '24px', opacity: 0.78 },
  { left: '89%', size: 19, duration: '27s', delay: '-20s', drift: '-18px', opacity: 0.64 },
  { left: '49%', size: 13, duration: '34s', delay: '-24s', drift: '20px', opacity: 0.44 },
];

const EMBERS = [
  { left: '12%', bottom: '12%', duration: '8s', delay: '-1s', x: '22px' },
  { left: '28%', bottom: '8%', duration: '10s', delay: '-4s', x: '-16px' },
  { left: '44%', bottom: '14%', duration: '9s', delay: '-6s', x: '18px' },
  { left: '58%', bottom: '10%', duration: '11s', delay: '-2s', x: '-20px' },
  { left: '73%', bottom: '15%', duration: '8.5s', delay: '-5s', x: '14px' },
  { left: '86%', bottom: '9%', duration: '9.5s', delay: '-3s', x: '-18px' },
];

export function SkyLanterns({ paletteId }: SkyLanternsProps) {
  const palette = PALETTES[paletteId];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {LANTERNS.map((lantern, idx) => {
        const style = {
          left: lantern.left,
          bottom: '-48px',
          width: `${lantern.size}px`,
          height: `${Math.round(lantern.size * 1.28)}px`,
          opacity: lantern.opacity,
          '--duration': lantern.duration,
          '--delay': lantern.delay,
          '--drift-x': lantern.drift,
        } as CSSProperties;

        return (
          <div
            key={idx}
            style={style}
            className="animate-lantern-rise absolute flex flex-col items-center"
          >
            <div
              className="animate-lantern-flicker h-full w-full rounded-[42%_42%_28%_28%]"
              style={{
                background: `radial-gradient(circle at 50% 62%, #fff8e7 0%, ${palette.lanternCore} 38%, ${palette.accent} 82%, rgba(20,8,4,0.4) 100%)`,
                boxShadow: `0 0 ${Math.round(lantern.size * 1.4)}px ${palette.lanternGlow}`,
              }}
            />
            <div
              className="-mt-0.5 h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: '#fff3cc',
                boxShadow: `0 0 8px ${palette.accent}`,
              }}
            />
          </div>
        );
      })}

      {EMBERS.map((ember, idx) => {
        const style = {
          left: ember.left,
          bottom: ember.bottom,
          '--duration': ember.duration,
          '--delay': ember.delay,
          '--ember-x': ember.x,
          backgroundColor: palette.accentBright,
          boxShadow: `0 0 8px ${palette.accent}`,
        } as CSSProperties;

        return (
          <span
            key={idx}
            style={style}
            className="animate-ember-float absolute h-1 w-1 rounded-full"
          />
        );
      })}
    </div>
  );
}
