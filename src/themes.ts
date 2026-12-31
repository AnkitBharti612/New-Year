export type PaletteId = 'kesar' | 'peacock' | 'rose' | 'emerald';

export interface PaletteConfig {
  id: PaletteId;
  label: string;
  swatch: string;
  accent: string;
  accentBright: string;
  fireworkColors: string[];
  lanternCore: string;
  lanternGlow: string;
  subtitle: string;
}

export const PALETTES: Record<PaletteId, PaletteConfig> = {
  kesar: {
    id: 'kesar',
    label: 'Kesar',
    swatch: '#FF9933',
    accent: '#FF9933',
    accentBright: '#FFD166',
    fireworkColors: [
      '#FF9933',
      '#FFB703',
      '#FFD166',
      '#FFF3D1',
      '#F97316',
      '#FB7185',
    ],
    lanternCore: '#FFE8B3',
    lanternGlow: 'rgba(255, 153, 51, 0.52)',
    subtitle: 'Saffron gold, marigold amber, and champagne sparks.',
  },
  peacock: {
    id: 'peacock',
    label: 'Peacock',
    swatch: '#22D3EE',
    accent: '#22D3EE',
    accentBright: '#A5F3FC',
    fireworkColors: [
      '#22D3EE',
      '#38BDF8',
      '#34D399',
      '#FFD166',
      '#E0F2FE',
      '#818CF8',
    ],
    lanternCore: '#CFFAFE',
    lanternGlow: 'rgba(34, 211, 238, 0.45)',
    subtitle: 'Cerulean teal, turquoise starlight, and warm gold rims.',
  },
  rose: {
    id: 'rose',
    label: 'Rose',
    swatch: '#FB7185',
    accent: '#FB7185',
    accentBright: '#FDA4AF',
    fireworkColors: [
      '#FB7185',
      '#F43F5E',
      '#FDE047',
      '#FFF1F2',
      '#FF9933',
      '#E879F9',
    ],
    lanternCore: '#FFE4E6',
    lanternGlow: 'rgba(251, 113, 133, 0.5)',
    subtitle: 'Sindoor crimson, rani rose, and warm saffron shimmer.',
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald',
    swatch: '#34D399',
    accent: '#34D399',
    accentBright: '#FDE68A',
    fireworkColors: [
      '#34D399',
      '#10B981',
      '#FDE68A',
      '#FF9933',
      '#ECFDF5',
      '#22D3EE',
    ],
    lanternCore: '#D1FAE5',
    lanternGlow: 'rgba(52, 211, 153, 0.45)',
    subtitle: 'Jade green, bright gold, and crisp midnight mint.',
  },
};

export const PALETTE_LIST: PaletteConfig[] = [
  PALETTES.kesar,
  PALETTES.peacock,
  PALETTES.rose,
  PALETTES.emerald,
];
