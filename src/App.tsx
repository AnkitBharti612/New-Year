import { useState, useEffect, useCallback, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  FireworksCanvas,
  type LaunchRequest,
} from './components/FireworksCanvas';
import { SkyLanterns } from './components/SkyLanterns';
import { CelebrationBurst } from './components/CelebrationBurst';
import { PALETTES, PALETTE_LIST, type PaletteId } from './themes';
import { fireworkAudio } from './utils/fireworkAudio';
import heroImage from './assets/images/hero_kesar_fireworks_1798716009978.jpg';

const MIDNIGHT_2027 = new Date('2027-01-01T00:00:00').getTime();

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  arrived: boolean;
}

function computeTimeTo2027(): TimeParts {
  const diff = MIDNIGHT_2027 - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true };
  }
  const totalSec = Math.ceil(diff / 1000);
  return {
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
    arrived: false,
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export default function App() {
  const [paletteId, setPaletteId] = useState<PaletteId>(() => {
    try {
      const saved = window.localStorage.getItem('kesar-2027-palette');
      if (
        saved === 'kesar' ||
        saved === 'peacock' ||
        saved === 'rose' ||
        saved === 'emerald'
      ) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'kesar';
  });

  const [time, setTime] = useState<TimeParts>(() => computeTimeTo2027());
  const [celebrating, setCelebrating] = useState<boolean>(() => computeTimeTo2027().arrived);
  const [soundOn, setSoundOn] = useState(false);
  const [launchRequest, setLaunchRequest] = useState<LaunchRequest | null>(null);
  const [confettiTrigger, setConfettiTrigger] = useState(1);
  const [heroImgError, setHeroImgError] = useState(false);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-palette', paletteId);
    try {
      window.localStorage.setItem('kesar-2027-palette', paletteId);
    } catch {
      // ignore storage errors
    }
  }, [paletteId]);

  useEffect(() => {
    if (celebrating) return;
    const id = window.setInterval(() => {
      const next = computeTimeTo2027();
      setTime(next);
      if (next.arrived) {
        setCelebrating(true);
        setConfettiTrigger((prev) => prev + 1);
        requestSeqRef.current += 1;
        setLaunchRequest({ id: requestSeqRef.current, kind: 'finale' });
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [celebrating]);

  const handleToggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      fireworkAudio.setEnabled(next);
      return next;
    });
  }, []);

  const handlePaletteChange = useCallback((next: PaletteId) => {
    setPaletteId(next);
    requestSeqRef.current += 1;
    setLaunchRequest({ id: requestSeqRef.current, kind: 'finale' });
    setConfettiTrigger((prev) => prev + 1);
  }, []);

  // Before 12:00: Pure black screen with ONLY the live countdown timer
  if (!celebrating) {
    const units =
      time.days > 0
        ? [
            { label: 'Days', value: pad2(time.days) },
            { label: 'Hours', value: pad2(time.hours) },
            { label: 'Min', value: pad2(time.minutes) },
            { label: 'Sec', value: pad2(time.seconds) },
          ]
        : [
            { label: 'Hours', value: pad2(time.hours) },
            { label: 'Min', value: pad2(time.minutes) },
            { label: 'Sec', value: pad2(time.seconds) },
          ];

    return (
      <main
        aria-live="polite"
        className="flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-black text-white select-none"
      >
        <div className="flex items-baseline justify-center gap-5 px-6 sm:gap-10">
          {units.map((unit, idx) => (
            <div key={unit.label} className="flex items-baseline gap-5 sm:gap-10">
              <div className="flex flex-col items-center">
                <span className="font-mono-tabular text-5xl font-medium tracking-tight text-white sm:text-8xl md:text-9xl">
                  {unit.value}
                </span>
                <span className="mt-2 text-xs text-white/40 sm:text-sm">
                  {unit.label}
                </span>
              </div>
              {idx < units.length - 1 && (
                <span
                  aria-hidden="true"
                  className="text-3xl text-white/30 sm:text-6xl md:text-7xl"
                >
                  :
                </span>
              )}
            </div>
          ))}
        </div>
      </main>
    );
  }

  // At 12:00: Full celebration bursts to life with all effects
  const activePalette = PALETTES[paletteId];

  return (
    <main
      id="top"
      className="relative isolate flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#07050c] text-[var(--ink-primary)]"
    >
      {/* Background photography with resilient CSS fallback */}
      {!heroImgError ? (
        <img
          src={heroImage}
          alt="Golden saffron fireworks illuminating a midnight sky above calm water"
          referrerPolicy="no-referrer"
          onError={() => setHeroImgError(true)}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-50 transition-opacity duration-1000"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 25%, rgba(255,153,51,0.28), transparent 60%), linear-gradient(180deg, #090710 0%, #160d22 60%, #09070e 100%)',
          }}
        />
      )}

      {/* Measured contrast scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#07050c]/60 via-[#09070e]/35 to-[#07050c]/88"
      />

      {/* Ambient color glow tied to selected palette */}
      <div
        aria-hidden="true"
        className="animate-gentle-glow pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full blur-[120px]"
        style={{ backgroundColor: 'var(--accent-glow)' }}
      />

      {/* Rising sky lanterns & warm embers */}
      <SkyLanterns paletteId={paletteId} />

      {/* Interactive click/tap fireworks canvas */}
      <FireworksCanvas
        paletteId={paletteId}
        autoPlay={true}
        launchRequest={launchRequest}
        className="absolute inset-0 z-10 h-full w-full"
      />

      {/* Multi-wave confetti & marigold petal cannons */}
      <CelebrationBurst paletteId={paletteId} triggerId={confettiTrigger} />

      <div aria-hidden="true" className="h-6 shrink-0" />

      {/* Centered Midnight Reveal Message */}
      <section
        aria-live="polite"
        className="pointer-events-none relative z-20 mx-auto flex max-w-4xl flex-col items-center px-6 text-center"
      >
        <div className="animate-hero-reveal flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--ink-secondary)] sm:text-sm">
          <span style={{ color: 'var(--accent-bright)' }}>
            New Year Celebration
          </span>
          <span aria-hidden="true">·</span>
          <span>{activePalette.label}</span>
          <span aria-hidden="true">·</span>
          <span>January 1, 2027</span>
        </div>

        <h1
          className="animate-hero-reveal font-display mt-4 text-[clamp(2.9rem,8.5vw,6.5rem)] font-semibold leading-[1.02] tracking-tight text-[var(--ink-primary)] drop-shadow-[0_10px_40px_rgba(0,0,0,0.65)]"
          style={{ textWrap: 'balance', animationDelay: '60ms' }}
        >
          Happy New Year,{' '}
          <span className="italic" style={{ color: 'var(--accent-bright)' }}>
            2027.
          </span>
        </h1>

        <p
          className="animate-hero-reveal mt-5 max-w-lg text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base"
          style={{ animationDelay: '140ms' }}
        >
          Wishing you bright kesar light, joyful celebrations, and a year filled with warmth and peace.
        </p>
      </section>

      {/* Bottom Dock: Color Themes & Sound */}
      <footer className="pointer-events-auto relative z-20 mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 pb-5 pt-3 sm:px-10 sm:pb-6">
        <div
          role="radiogroup"
          aria-label="Choose celebration color theme"
          className="flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[#09070e]/65 p-1 backdrop-blur-md"
        >
          {PALETTE_LIST.map((palette) => {
            const active = palette.id === paletteId;
            return (
              <button
                key={palette.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handlePaletteChange(palette.id)}
                className={`flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                  active
                    ? 'bg-white/12 text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: palette.swatch }}
                  aria-hidden="true"
                />
                <span>{palette.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleToggleSound}
          className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--border-hairline)] bg-[#09070e]/65 px-3.5 py-2 text-xs font-medium text-[var(--ink-secondary)] backdrop-blur-md transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          {soundOn ? (
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{soundOn ? 'Sound On' : 'Sound Off'}</span>
        </button>
      </footer>
    </main>
  );
}
