"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { VortexLogo } from "./VortexLogo";
import { ConnectWalletButton } from "./ConnectWalletButton";
import { SettingsPanel } from "./SettingsPanel";
import { getMessage } from "@/lib/i18n-legacy";
import { useWalletStore } from "@/store/wallet";

// ── Types ────────────────────────────────────────────────────────────────────

/** A single crumb in the breadcrumb trail.
 *  - `href`  present → renders as a link
 *  - `href`  absent  → renders as plain text (current page) */
export type BreadcrumbSegment = {
  label: string;
  href?: string;
};

/**
 * NavProps
 *
 * - `variant: "home"` — full navigation bar with links, mobile menu, etc.
 * - `variant: "breadcrumb"` with a `label: string` — single-level shorthand
 *   (backwards-compatible with the original API).
 * - `variant: "breadcrumb"` with `segments: BreadcrumbSegment[]` — multi-level
 *   trail rendered as `Vortex / Explore / Intent abc1234`.
 */
export type NavProps =
  | { variant: "home" }
  | { variant: "breadcrumb"; label: string; segments?: never }
  | { variant: "breadcrumb"; segments: BreadcrumbSegment[]; label?: never };

// ── Constants ────────────────────────────────────────────────────────────────

const NAV_LINKS = [
  { href: "/explore", label: "explore" as const },
  { href: "/solve", label: "becomeSolver" as const },
];

// ── Component ────────────────────────────────────────────────────────────────

export function Nav(props: NavProps) {
  const maxWidth = props.variant === "home" ? "max-w-6xl" : "max-w-5xl";
  const [mobileOpen, setMobileOpen] = useState(false);
  const isConnected = useWalletStore((s) => s.isConnected);
  const pathname = usePathname();

  // Refs for mobile menu focus management
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const closeMobileMenu = () => {
    setMobileOpen(false);
    toggleRef.current?.focus();
  };

  // Trap / release focus when mobile menu opens or closes
  useEffect(() => {
    if (!mobileOpen) return;
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
  }, [mobileOpen]);

  // Build the breadcrumb segments from whichever prop shape was used
  const breadcrumbSegments: BreadcrumbSegment[] | null =
    props.variant === "breadcrumb"
      ? props.segments ?? [{ label: props.label! }]
      : null;

  return (
    <nav className="sticky top-0 z-50 border-b border-vx-border bg-vx-ink/80 backdrop-blur-md">
      <div className={`${maxWidth} mx-auto px-5 h-14 flex items-center justify-between`}>
        {props.variant === "home" ? (
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <VortexLogo className="w-6 h-6 text-vx-sage" />
              <span className="font-semibold text-sm tracking-tight text-vx-text">{getMessage("nav.branding")}</span>
            </div>
            <div className="hidden md:flex items-center gap-5 text-sm text-vx-muted">
              {NAV_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className="hover:text-vx-text active:text-vx-sage transition-colors">
                  {getMessage(`nav.${link.label}`)}
                </Link>
              ))}
              {isConnected && (
                <Link
                  href="/my-intents"
                  className={`transition-colors ${pathname === "/my-intents" ? "text-vx-text" : "hover:text-vx-text active:text-vx-sage"}`}
                >
                  My Intents
                </Link>
              )}
              <a href="https://github.com/vortex-protocol" className="hover:text-vx-text active:text-vx-sage transition-colors">
                {getMessage("nav.docs")}
              </a>
            </div>
          </div>
        ) : (
          /* Breadcrumb trail: Vortex / [segment1] / [segment2] / … */
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 flex-wrap">
            <Link href="/" className="flex items-center gap-1.5 transition-opacity active:opacity-80">
              <VortexLogo className="w-5 h-5 text-vx-sage" />
              <span className="font-semibold text-sm text-vx-text">{getMessage("nav.branding")}</span>
            </Link>

            {breadcrumbSegments!.map((seg, i) => (
              <span key={i} className="flex items-center gap-2">
                <span className="text-vx-dim" aria-hidden="true">/</span>
                {seg.href ? (
                  <Link
                    href={seg.href}
                    className="text-sm text-vx-muted hover:text-vx-text transition-colors"
                  >
                    {seg.label}
                  </Link>
                ) : (
                  <span
                    className="text-sm text-vx-muted"
                    aria-current={i === breadcrumbSegments!.length - 1 ? "page" : undefined}
                  >
                    {seg.label}
                  </span>
                )}
              </span>
            ))}
          </nav>
        )}

        {/* Right-hand controls */}
        <div className="flex items-center gap-2">
          <SettingsPanel />

          <ConnectWalletButton compact={props.variant === "breadcrumb"} />

          {props.variant === "home" && (
            <button
              ref={toggleRef}
              type="button"
              onClick={() => (mobileOpen ? closeMobileMenu() : setMobileOpen(true))}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? getMessage("nav.closeMenu") : getMessage("nav.openMenu")}
              className="md:hidden flex items-center justify-center w-8 h-8 rounded-lg border border-vx-border text-vx-muted hover:text-vx-text active:text-vx-sage transition-colors"
            >
              <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                {mobileOpen ? (
                  <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                ) : (
                  <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                )}
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Mobile menu (home variant only) */}
      {props.variant === "home" && mobileOpen && (
        <div ref={panelRef} className="md:hidden border-t border-vx-border bg-vx-ink/95 backdrop-blur-md px-5 py-3 flex flex-col gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMobileMenu}
              className="py-2 text-sm text-vx-muted hover:text-vx-text transition-colors"
            >
              {getMessage(`nav.${link.label}`)}
            </Link>
          ))}
          {isConnected && (
            <Link
              href="/my-intents"
              onClick={() => setMobileOpen(false)}
              className={`py-2 text-sm transition-colors ${pathname === "/my-intents" ? "text-vx-text" : "text-vx-muted hover:text-vx-text active:text-vx-sage"}`}
            >
              My Intents
            </Link>
          )}
          <a
            href="https://github.com/vortex-protocol"
            onClick={closeMobileMenu}
            className="py-2 text-sm text-vx-muted hover:text-vx-text transition-colors"
          >
            {getMessage("nav.docs")}
          </a>
        </div>
      )}
    </nav>
  );
}
