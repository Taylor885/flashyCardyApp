# shadcn/ui Install Design

**Date:** 2026-12-02  
**Status:** Approved for planning  
**Project:** flashyCardyApp (Next.js 16.4, React 19, Tailwind CSS v4, App Router)

## Goal

Install shadcn/ui into the existing Next.js app with Neutral theming, a small starter component set, and a working dark-mode toggle.

## Approach

Use the official shadcn CLI against the existing project (no new scaffold). Follow the shadcn Next.js dark-mode guide with `next-themes`.

## Setup

1. Run `npx shadcn@latest init` with:
   - Base color: **Neutral**
   - Theming: **CSS variables**
   - Other prompts: CLI defaults (style/new-york, RSC, Lucide, `@/*` aliases already present)
2. Run `npx shadcn@latest add button card input dropdown-menu`
3. Install `next-themes` and wire dark mode per shadcn docs

## Files & layout

| Path | Role |
|------|------|
| `components.json` | shadcn CLI config |
| `app/globals.css` | Theme tokens / CSS variables (light + dark); replaces minimal starter vars |
| `lib/utils.ts` | `cn()` helper (`clsx` + `tailwind-merge`) |
| `components/ui/button.tsx` | Button |
| `components/ui/card.tsx` | Card |
| `components/ui/input.tsx` | Input |
| `components/theme-provider.tsx` | Client wrapper around `next-themes` `ThemeProvider` |
| `components/mode-toggle.tsx` | Client dropdown: Light / Dark / System (Button + `dropdown-menu` + Lucide icons) |
| `components/ui/dropdown-menu.tsx` | Peer UI added for the mode toggle |
| `app/layout.tsx` | Wrap body with `ThemeProvider`; `html` gets `suppressHydrationWarning`; `attribute="class"`, `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange` |

## Dark mode

- Class-based theming via `next-themes` (`attribute="class"`).
- Default theme: system preference.
- Mode toggle: shadcn-style dropdown (Light / Dark / System), fixed in a corner of the root layout so it is available app-wide without changing page content otherwise.
- Add `dropdown-menu` via CLI as a dependency of the toggle.
- No flash of wrong theme: rely on `suppressHydrationWarning` on `<html>` and `next-themes` defaults.

## Dependencies (expected)

- shadcn pulls: `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, and Radix primitives required by added components
- Explicit: `next-themes`

## Out of scope

- Redesigning or restyling product pages beyond wiring the provider and a discrete mode toggle
- Adding components beyond `button`, `card`, `input`, and `dropdown-menu`
- Custom brand palette beyond Neutral
- Monorepo / alternate templates

## Success criteria

- `components.json` exists and CLI can add further components
- `button`, `card`, and `input` import from `@/components/ui/*` without type/build errors
- Light/dark/system toggle works and persists across reload
- `npm run build` succeeds
