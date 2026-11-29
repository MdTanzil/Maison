import React from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, ShieldCheck, RefreshCw, CreditCard } from 'lucide-react';

export function StorefrontFooter({
  storeName = 'MAISON BEIGE',
  tagline = 'Quiet Luxury & Timeless Essentials',
  contactEmail = 'concierge@maisonbeige.com',
  contactPhone = '+880 1711-000001',
  address = 'House 42, Road 11, Banani, Dhaka 1213, Bangladesh',
}: {
  storeName?: string;
  tagline?: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
}) {
  return (
    <footer className="storefront-footer no-print border-t border-beige-shade bg-beige text-foreground">
      {/* Value Proposition Strip */}
      <div className="border-b border-beige-shade bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="rounded-xl bg-beige p-3 text-teal">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-navy">Artisanal Provenance</h4>
              <p className="text-xs text-ink-soft mt-1">
                Every garment and object is crafted from certified natural flax, silk, leather, and stoneware.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="rounded-xl bg-beige p-3 text-teal">
              <RefreshCw className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-navy">7-Day Effortless Exchange</h4>
              <p className="text-xs text-ink-soft mt-1">
                Complimentary size and style exchanges within 7 days of delivery with original invoice memo.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="rounded-xl bg-beige p-3 text-teal">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-navy">Flexible Concierge Payment</h4>
              <p className="text-xs text-ink-soft mt-1">
                Cash on Delivery, verified bKash/Nagad merchant transfer, bank deposit, and card checkout.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-block">
              <span className="font-serif text-2xl font-semibold tracking-[0.18em] text-navy">
                {storeName}
              </span>
            </Link>
            <p className="text-sm text-ink-soft max-w-sm leading-relaxed">
              {tagline}. Designed with a warm minimalist sensibility for enduring daily elegance.
            </p>
            <div className="space-y-2 text-xs text-ink-soft pt-2">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-teal shrink-0" />
                <span>{address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-teal shrink-0" />
                <span>{contactPhone}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-teal shrink-0" />
                <span>{contactEmail}</span>
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-navy mb-4">
              Collections
            </h4>
            <ul className="space-y-2.5 text-sm text-ink-soft">
              <li>
                <Link href="/shop?category=apparel-tailoring" className="hover:text-teal">
                  Apparel &amp; Tailoring
                </Link>
              </li>
              <li>
                <Link href="/shop?category=fine-leather-bags" className="hover:text-teal">
                  Fine Leather &amp; Bags
                </Link>
              </li>
              <li>
                <Link href="/shop?category=home-living-sanctuary" className="hover:text-teal">
                  Home &amp; Living Sanctuary
                </Link>
              </li>
              <li>
                <Link href="/shop?category=timepieces-accents" className="hover:text-teal">
                  Timepieces &amp; Accents
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-teal">
                  All Curated Pieces
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-navy mb-4">
              Client Concierge
            </h4>
            <ul className="space-y-2.5 text-sm text-ink-soft">
              <li>
                <Link href="/track-order" className="hover:text-teal">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-teal">
                  My Account &amp; History
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-teal">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-teal">
                  Contact &amp; Boutique Hours
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-teal">
                  About Maison Beige
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-navy mb-4">
              Legal &amp; Governance
            </h4>
            <ul className="space-y-2.5 text-sm text-ink-soft">
              <li>
                <Link href="/privacy-policy" className="hover:text-teal">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-teal">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/auth/login" className="hover:text-teal">
                  Staff &amp; Partner Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-beige-shade pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-ink-soft gap-4">
          <p>© {new Date().getFullYear()} {storeName}. All rights reserved.</p>
          <p>Beige-led Luxury Design System • Secured by Role-Based Access Control</p>
        </div>
      </div>
    </footer>
  );
}
