'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Palette, RotateCcw, Save } from 'lucide-react';
import { updateThemeSettingsAction } from '@/actions/admin-actions';
import {
  BODY_FONT_OPTIONS,
  DEFAULT_THEME,
  HEADING_FONT_OPTIONS,
  isHexColor,
  type ThemeSettings,
} from '@/lib/theme';
import { useStore } from '@/components/storefront/store-provider';
import { LoadingButton } from '@/components/ui/loading-button';

const FIELDS: Array<{ key: keyof ThemeSettings; label: string; hint: string }> = [
  { key: 'primary', label: 'Primary Color', hint: 'Buttons, links & completed steps' },
  { key: 'primaryHover', label: 'Primary Hover', hint: 'Button hover state' },
  { key: 'background', label: 'Page Background', hint: 'Main storefront background' },
  { key: 'surface', label: 'Card Surface', hint: 'Cards & panels' },
  { key: 'heading', label: 'Headings', hint: 'Titles & dark text' },
  { key: 'text', label: 'Body Text', hint: 'Main body copy' },
  { key: 'textSecondary', label: 'Secondary Text', hint: 'Muted labels & captions' },
  { key: 'accentLight', label: 'Light Accent', hint: 'Badges & soft highlights' },
  { key: 'border', label: 'Borders', hint: 'Card & input borders' },
];

export function ThemeAdminClient({
  initialTheme,
}: {
  initialTheme: ThemeSettings;
}) {
  const router = useRouter();
  const { showToast } = useStore();
  const [form, setForm] = useState<ThemeSettings>(initialTheme);
  const [saving, setSaving] = useState(false);

  const updateField = (key: keyof ThemeSettings, value: string) => {
    setForm((prev) => {
      const next = { ...prev };
      next[key] = value;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const invalid = FIELDS.find((f) => !isHexColor(form[f.key]));
    if (invalid) {
      showToast(
        'Invalid Color',
        `${invalid.label} must be a 6-digit hex color (e.g. #567C8D).`,
        'error'
      );
      return;
    }
    setSaving(true);
    const res = await updateThemeSettingsAction(form);
    setSaving(false);
    if (!res.ok) {
      showToast('Save Failed', res.error ?? 'Could not save the theme.', 'error');
      return;
    }
    showToast(
      'Theme Saved',
      'Storefront colors updated — the live site uses the new colors right away.',
      'success'
    );
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#E8E0D9] bg-white p-6 shadow-luxury space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#567C8D]">
            <Palette className="h-3.5 w-3.5" />
            Storefront Theme
          </span>
          <h2 className="font-serif text-lg font-semibold text-[#2F4156] mt-1">
            Website Theme Colors &amp; Fonts
          </h2>
          <p className="text-xs text-[#52606D] mt-1">
            Change the storefront colors and fonts here — saving updates the
            live site immediately, no code deploy needed. Leave a field empty
            or invalid and it falls back to the Maison default.
          </p>        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setForm(DEFAULT_THEME)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E0D9] bg-[#F5F1EE] px-4 py-2.5 text-xs font-semibold text-[#2F4156] hover:border-[#567C8D]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset to Maison Defaults</span>
          </button>
          <LoadingButton
            type="submit"
            loading={saving}
            loadingText="Saving Theme..."
            className="h-auto inline-flex items-center gap-2 rounded-xl bg-[#567C8D] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#486878]"
          >
            <Save className="h-4 w-4" />
            <span>Save Theme</span>
          </LoadingButton>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div>
          <label className="block font-semibold text-[#2F4156] mb-1">
            Heading Font
          </label>
          <select
            value={form.headingFont}
            onChange={(e) => updateField('headingFont', e.target.value)}
            className="w-full rounded-xl border border-[#E8E0D9] bg-[#F5F1EE] px-3.5 py-2"
            style={{ fontFamily: form.headingFont }}
          >
            {HEADING_FONT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <p className="text-[#52606D] mt-1">
            Serif for titles &amp; headings
          </p>
        </div>
        <div>
          <label className="block font-semibold text-[#2F4156] mb-1">
            Body Font
          </label>
          <select
            value={form.bodyFont}
            onChange={(e) => updateField('bodyFont', e.target.value)}
            className="w-full rounded-xl border border-[#E8E0D9] bg-[#F5F1EE] px-3.5 py-2"
            style={{ fontFamily: form.bodyFont }}
          >
            {BODY_FONT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <p className="text-[#52606D] mt-1">
            Sans for body copy, buttons &amp; labels
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
        {FIELDS.map((field) => {
          const value = form[field.key];
          return (
            <div
              key={field.key}
              className="rounded-xl border border-[#E8E0D9] bg-[#F5F1EE] p-3.5 space-y-2"
            >
              <label className="block font-semibold text-[#2F4156]">
                {field.label}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label={`${field.label} picker`}
                  value={isHexColor(value) ? value : DEFAULT_THEME[field.key]}
                  onChange={(e) => updateField(field.key, e.target.value)}
                  className="h-9 w-12 shrink-0 cursor-pointer rounded-lg border border-[#E8E0D9] bg-white p-0.5"
                />
                <input
                  type="text"
                  value={value}
                  onChange={(e) => updateField(field.key, e.target.value)}
                  placeholder={DEFAULT_THEME[field.key]}
                  spellCheck={false}
                  className={`w-full rounded-lg border bg-white px-3 py-2 font-mono uppercase ${
                    isHexColor(value)
                      ? 'border-[#E8E0D9]'
                      : 'border-rose-300 text-rose-600'
                  }`}
                />
              </div>
              <p className="text-[#52606D]">{field.hint}</p>
            </div>
          );
        })}
      </div>

      {/* Live preview using the chosen colors */}
      <div
        className="rounded-xl border p-4 space-y-2"
        style={{ backgroundColor: form.surface, borderColor: form.border }}
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: form.textSecondary }}>
          Live Preview
        </p>
        <p
          className="font-serif text-lg font-semibold"
          style={{ color: form.heading, fontFamily: form.headingFont }}
        >
          Quiet Luxury, Your Way
        </p>
        <p
          className="text-xs"
          style={{ color: form.text, fontFamily: form.bodyFont }}
        >
          This is how headings, body text, badges and buttons will look on the
          storefront with these colors and fonts.
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span
            className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
            style={{ backgroundColor: form.accentLight, color: form.heading }}
          >
            New Arrival
          </span>
          <span
            className="rounded-lg px-4 py-2 text-xs font-semibold text-white"
            style={{ backgroundColor: form.primary }}
          >
            Shop Now
          </span>
        </div>
      </div>
    </form>
  );
}
