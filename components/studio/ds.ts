// ─── Design System Tokens ──────────────────────────────────────────────────
// Mirrors the redesign spec in /Agent Studio/redesign/components.jsx
// These tokens drive the new AgentStudio v2 visual language.

export const DS = {
  // Surfaces
  bg:        '#080A0F',
  surface:   '#0E1118',
  elevated:  '#141820',
  border:    '#1E2433',
  borderHi:  '#2A3347',

  // Text
  text:      '#EDF0F7',
  textSub:   '#8B95A8',
  textMuted: '#4A5568',

  // Accents (OKLCH for perceptual uniformity)
  indigo:    'oklch(0.58 0.20 265)',
  indigoLt:  'oklch(0.58 0.20 265 / 0.12)',
  amber:     'oklch(0.74 0.14 65)',
  amberLt:   'oklch(0.74 0.14 65 / 0.12)',
  green:     'oklch(0.68 0.16 145)',
  greenLt:   'oklch(0.68 0.16 145 / 0.12)',
  red:       'oklch(0.62 0.22 25)',
  redLt:     'oklch(0.62 0.22 25 / 0.12)',
  cyan:      'oklch(0.70 0.14 200)',
  cyanLt:    'oklch(0.70 0.14 200 / 0.12)',
} as const;

export type AccentColor = 'indigo' | 'amber' | 'green' | 'red' | 'cyan' | 'muted';

export const ACCENT_MAP: Record<AccentColor, { solid: string; lt: string }> = {
  indigo: { solid: DS.indigo, lt: DS.indigoLt },
  amber:  { solid: DS.amber,  lt: DS.amberLt  },
  green:  { solid: DS.green,  lt: DS.greenLt  },
  red:    { solid: DS.red,    lt: DS.redLt    },
  cyan:   { solid: DS.cyan,   lt: DS.cyanLt   },
  muted:  { solid: DS.textSub, lt: 'rgba(255,255,255,0.04)' },
};

// Font stack — project already loads DM Sans + DM Mono via layout
export const FONT_MONO = "'DM Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
