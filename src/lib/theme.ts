// Storefront theme (colors + fonts), editable from Admin → Settings.
// Stored in WebsiteSettings.themeSettingsJson. Anything missing or invalid
// falls back to the defaults below, so the site keeps working when no theme
// has been saved yet.

export type ThemeSettings = {
  primary: string;
  primaryHover: string;
  background: string;
  surface: string;
  heading: string;
  text: string;
  textSecondary: string;
  accentLight: string;
  border: string;
  headingFont: string;
  bodyFont: string;
};

export const DEFAULT_THEME: ThemeSettings = {
  primary: '#567C8D',
  primaryHover: '#486878',
  background: '#F5F1EE',
  surface: '#FFFFFF',
  heading: '#2F4156',
  text: '#1F2933',
  textSecondary: '#52606D',
  accentLight: '#C8D9E6',
  border: '#E8E0D9',
  headingFont: "'Playfair Display', Georgia, serif",
  bodyFont: "'Inter', 'Hind Siliguri', system-ui, sans-serif",
};

// Curated fonts for the luxury Maison aesthetic. Only these values are ever
// accepted/stored, so no arbitrary font string can reach the stylesheet.
// All of them are loaded via the Google Fonts import in globals.css.
export const HEADING_FONT_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "'Playfair Display', Georgia, serif", label: 'Playfair Display' },
  { value: "'Cormorant Garamond', Georgia, serif", label: 'Cormorant Garamond' },
  { value: "'Lora', Georgia, serif", label: 'Lora' },
];

export const BODY_FONT_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "'Inter', 'Hind Siliguri', system-ui, sans-serif", label: 'Inter' },
  { value: "'Jost', 'Inter', system-ui, sans-serif", label: 'Jost' },
  { value: "'Manrope', 'Inter', system-ui, sans-serif", label: 'Manrope' },
];

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_COLOR.test(value.trim());
}

function asHex(value: unknown, fallback: string): string {
  return isHexColor(value) ? value.trim() : fallback;
}

function asFont(
  value: unknown,
  options: Array<{ value: string }>,
  fallback: string
): string {
  return typeof value === 'string' &&
    options.some((o) => o.value === value)
    ? value
    : fallback;
}

export function resolveTheme(json: unknown): ThemeSettings {
  const raw = (json ?? {}) as Partial<Record<keyof ThemeSettings, unknown>>;
  return {
    primary: asHex(raw.primary, DEFAULT_THEME.primary),
    primaryHover: asHex(raw.primaryHover, DEFAULT_THEME.primaryHover),
    background: asHex(raw.background, DEFAULT_THEME.background),
    surface: asHex(raw.surface, DEFAULT_THEME.surface),
    heading: asHex(raw.heading, DEFAULT_THEME.heading),
    text: asHex(raw.text, DEFAULT_THEME.text),
    textSecondary: asHex(raw.textSecondary, DEFAULT_THEME.textSecondary),
    accentLight: asHex(raw.accentLight, DEFAULT_THEME.accentLight),
    border: asHex(raw.border, DEFAULT_THEME.border),
    headingFont: asFont(
      raw.headingFont,
      HEADING_FONT_OPTIONS,
      DEFAULT_THEME.headingFont
    ),
    bodyFont: asFont(raw.bodyFont, BODY_FONT_OPTIONS, DEFAULT_THEME.bodyFont),
  };
}

// CSS variable overrides for :root — injected by the storefront layout, so a
// saved theme recolours / retypes the site without a code deploy. The
// storefront uses the semantic Tailwind tokens (bg-teal, text-navy, bg-beige,
// font-serif, font-sans, …) which all resolve through these variables.
export function themeCssVars(theme: ThemeSettings): string {
  return [
    `--color-muted-teal:${theme.primary}`,
    `--color-muted-teal-dark:${theme.primaryHover}`,
    `--color-warm-beige:${theme.background}`,
    `--color-pure-white:${theme.surface}`,
    `--color-deep-navy:${theme.heading}`,
    `--color-text-primary:${theme.text}`,
    `--color-text-secondary:${theme.textSecondary}`,
    `--color-soft-sky:${theme.accentLight}`,
    `--color-warm-beige-shade:${theme.border}`,
    `--font-heading:${theme.headingFont}`,
    `--font-body:${theme.bodyFont}`,
  ].join(';');
}
