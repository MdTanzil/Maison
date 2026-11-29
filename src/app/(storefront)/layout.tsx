import React from 'react';
import { getCurrentUser } from '@/lib/auth/session';
import { prisma, ensureDatabaseReady } from '@/lib/db/prisma';
import { resolveTheme, themeCssVars } from '@/lib/theme';
import { StorefrontNavbar } from '@/components/storefront/navbar';
import { StorefrontFooter } from '@/components/storefront/footer';

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await ensureDatabaseReady();
  const [user, settings] = await Promise.all([
    getCurrentUser(),
    // Explicit select (no themeSettingsJson): a local DB created before that
    // column existed would otherwise break this query.
    prisma.websiteSettings.findUnique({
      where: { id: 'default' },
      select: {
        storeName: true,
        tagline: true,
        contactEmail: true,
        contactPhone: true,
        address: true,
        announcementText: true,
        announcementActive: true,
      },
    }),
  ]);

  // Theme is fetched separately so a missing themeSettingsJson column on an
  // older local DB falls back to the default theme instead of failing.
  let themeJson: unknown = null;
  try {
    const themeRow = await prisma.websiteSettings.findUnique({
      where: { id: 'default' },
      select: { themeSettingsJson: true },
    });
    themeJson = themeRow?.themeSettingsJson ?? null;
  } catch {
    themeJson = null;
  }
  const theme = resolveTheme(themeJson);

  return (
    <div className="flex min-h-screen flex-col bg-beige">
      {/* Theme set in Admin → Settings: overrides the :root color/font
          variables, so the storefront follows the saved theme with no deploy. */}
      <style>{`:root{${themeCssVars(theme)}}`}</style>
      <StorefrontNavbar
        user={user}
        storeName={settings?.storeName || 'MAISON BEIGE'}
        announcementText={settings?.announcementText}
        announcementActive={settings?.announcementActive ?? true}
      />
      <main className="flex-1">{children}</main>
      <StorefrontFooter
        storeName={settings?.storeName || 'MAISON BEIGE'}
        tagline={settings?.tagline}
        contactEmail={settings?.contactEmail}
        contactPhone={settings?.contactPhone}
        address={settings?.address}
      />
    </div>
  );
}
