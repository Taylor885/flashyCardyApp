# shadcn/ui Install Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Install shadcn/ui (Neutral, CSS variables) with `button`, `card`, `input`, `dropdown-menu`, plus a Light/Dark/System mode toggle via `next-themes`.

**Architecture:** Official shadcn CLI configures the existing Next.js App Router project. Theme tokens live in `app/globals.css`. A client `ThemeProvider` wraps the root layout; a fixed-corner `ModeToggle` dropdown switches themes with class-based dark mode.

**Tech Stack:** Next.js 16.4, React 19, Tailwind CSS v4, TypeScript, shadcn/ui CLI, next-themes, Lucide icons

## Global Constraints

- Existing project only — do not scaffold a new Next.js app
- Base color: Neutral; theming: CSS variables
- Starter components only: `button`, `card`, `input`, `dropdown-menu`
- Do not redesign `app/page.tsx` content; only wire provider + discrete mode toggle in root layout
- Preserve existing Geist font CSS variables on `<html>`
- Non-interactive CLI flags only (`-d`, `-y`, `--yes`) so agents can run unattended
- Read Next.js docs under `node_modules/next/dist/docs/` before changing App Router APIs if unsure

---

## File Structure

| Path | Responsibility |
|------|----------------|
| `components.json` | shadcn CLI config (aliases, baseColor, css path) |
| `app/globals.css` | Tailwind import + light/dark CSS variables |
| `lib/utils.ts` | `cn()` helper |
| `components/ui/button.tsx` | Button primitive |
| `components/ui/card.tsx` | Card primitive |
| `components/ui/input.tsx` | Input primitive |
| `components/ui/dropdown-menu.tsx` | Dropdown for mode toggle |
| `components/theme-provider.tsx` | Client wrapper for `next-themes` |
| `components/mode-toggle.tsx` | Light / Dark / System dropdown control |
| `app/layout.tsx` | ThemeProvider wrap, `suppressHydrationWarning`, ModeToggle placement |

---

### Task 1: Initialize shadcn/ui (Neutral)

**Files:**
- Create: `components.json`
- Create: `lib/utils.ts`
- Modify: `app/globals.css`
- Modify: `package.json` / `package-lock.json` (CLI installs deps)

**Interfaces:**
- Consumes: existing `@/*` path alias in `tsconfig.json`; Tailwind v4 already in project
- Produces: `components.json` with `tailwind.baseColor: "neutral"` and `tailwind.css: "app/globals.css"`; `cn(...inputs: ClassValue[]): string` from `@/lib/utils`

- [ ] **Step 1: Run shadcn init with defaults (non-interactive)**

```bash
npx shadcn@latest init -d
```

Expected: success output mentioning writing `components.json`, updating CSS, creating `lib/utils.ts`, installing dependencies.

- [ ] **Step 2: Ensure base color is Neutral**

```bash
node -e "const c=require('./components.json'); console.log(c.tailwind.baseColor)"
```

If output is not `neutral`, migrate:

```bash
npx shadcn@latest migrate base-color --to neutral --yes
```

Re-check until `components.json` reports `neutral`.

- [ ] **Step 3: Verify scaffold files exist**

```bash
test -f components.json && test -f lib/utils.ts && test -f app/globals.css && echo OK
```

Expected: `OK`

Also confirm `lib/utils.ts` exports `cn`:

```bash
rg -n "export function cn" lib/utils.ts
```

Expected: a matching line.

- [ ] **Step 4: Commit**

```bash
git add components.json lib/utils.ts app/globals.css package.json package-lock.json
git commit -m "$(cat <<'EOF'
Initialize shadcn/ui with Neutral theme.

EOF
)"
```

Include any other files the CLI clearly created/modified for init (e.g. `components/ui` empty dirs only if present). Do not add unrelated untracked paths like `.cursor/`.

---

### Task 2: Add starter UI components

**Files:**
- Create: `components/ui/button.tsx`
- Create: `components/ui/card.tsx`
- Create: `components/ui/input.tsx`
- Create: `components/ui/dropdown-menu.tsx`
- Modify: `package.json` / `package-lock.json` (Radix / CVA / lucide as needed)

**Interfaces:**
- Consumes: `@/lib/utils` (`cn`); aliases from `components.json` (`@/components/ui`)
- Produces: importable `Button`, `Card` (+ card subcomponents), `Input`, and dropdown-menu exports from `@/components/ui/*`

- [ ] **Step 1: Add components via CLI**

```bash
npx shadcn@latest add button card input dropdown-menu -y
```

Expected: files created under `components/ui/` and dependencies installed.

- [ ] **Step 2: Verify files and named exports**

```bash
test -f components/ui/button.tsx \
  && test -f components/ui/card.tsx \
  && test -f components/ui/input.tsx \
  && test -f components/ui/dropdown-menu.tsx \
  && echo OK
```

Expected: `OK`

```bash
rg -n "^export (function|const|\{)" components/ui/button.tsx components/ui/input.tsx components/ui/card.tsx | head -40
```

Expected: `Button` / `Input` / `Card` (and related) exports present.

- [ ] **Step 3: Typecheck / build smoke (components compile)**

```bash
npx tsc --noEmit
```

Expected: exit code 0. If `tsc` is not configured as a project script and fails on Next-generated types, fall back to:

```bash
npm run build
```

Expected: build succeeds (or fails only for pre-existing unrelated reasons — fix any errors introduced by these components).

- [ ] **Step 4: Commit**

```bash
git add components/ui package.json package-lock.json
git commit -m "$(cat <<'EOF'
Add shadcn button, card, input, and dropdown-menu.

EOF
)"
```

---

### Task 3: Install next-themes and ThemeProvider

**Files:**
- Create: `components/theme-provider.tsx`
- Modify: `app/layout.tsx`
- Modify: `package.json` / `package-lock.json`

**Interfaces:**
- Consumes: `next-themes` `ThemeProvider` as `NextThemesProvider`
- Produces: `ThemeProvider({ children, ...props }: React.ComponentProps<typeof NextThemesProvider>)` from `@/components/theme-provider`
- Layout must call:

```tsx
<ThemeProvider
  attribute="class"
  defaultTheme="system"
  enableSystem
  disableTransitionOnChange
>
```

- [ ] **Step 1: Install next-themes**

```bash
npm install next-themes
```

Expected: `next-themes` listed in `package.json` dependencies.

- [ ] **Step 2: Create theme provider**

Create `components/theme-provider.tsx` with exact contents:

```tsx
"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
```

- [ ] **Step 3: Wire ThemeProvider into root layout**

Modify `app/layout.tsx` so that:

1. It imports `ThemeProvider` from `@/components/theme-provider`
2. `<html>` keeps existing `lang`, font variable `className`, and `h-full antialiased`, and adds `suppressHydrationWarning`
3. `<body>` wraps `{children}` with `ThemeProvider` using the props in **Interfaces** above
4. Do **not** add `ModeToggle` yet (Task 4)

Target structure:

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Create Next App",
  description: "Generated by create next app",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 4: Verify build**

```bash
npm run build
```

Expected: compiled successfully with no TypeScript errors related to `ThemeProvider` / layout.

- [ ] **Step 5: Commit**

```bash
git add components/theme-provider.tsx app/layout.tsx package.json package-lock.json
git commit -m "$(cat <<'EOF'
Add next-themes ThemeProvider to root layout.

EOF
)"
```

---

### Task 4: Mode toggle + final verification

**Files:**
- Create: `components/mode-toggle.tsx`
- Modify: `app/layout.tsx`

**Interfaces:**
- Consumes: `useTheme` from `next-themes`; `Button` from `@/components/ui/button`; dropdown primitives from `@/components/ui/dropdown-menu`; `Sun` / `Moon` from `lucide-react`
- Produces: `export function ModeToggle(): JSX.Element` from `@/components/mode-toggle`
- Layout places `<ModeToggle />` in a fixed top-right corner inside `ThemeProvider`

- [ ] **Step 1: Create mode toggle component**

Create `components/mode-toggle.tsx` with exact contents:

```tsx
"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function ModeToggle() {
  const { setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
          <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>
          Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

If the generated `Button` API rejects `size="icon"` or `variant="outline"`, adjust only those props to match the generated component variants (do not change toggle behavior).

- [ ] **Step 2: Place ModeToggle in root layout**

Update `app/layout.tsx` inside `ThemeProvider` to:

```tsx
import { ModeToggle } from "@/components/mode-toggle";
import { ThemeProvider } from "@/components/theme-provider";
```

And children area:

```tsx
<ThemeProvider
  attribute="class"
  defaultTheme="system"
  enableSystem
  disableTransitionOnChange
>
  <div className="fixed top-4 right-4 z-50">
    <ModeToggle />
  </div>
  {children}
</ThemeProvider>
```

Do not otherwise change `app/page.tsx`.

- [ ] **Step 3: Final success-criteria verification**

```bash
test -f components.json \
  && test -f components/ui/button.tsx \
  && test -f components/ui/card.tsx \
  && test -f components/ui/input.tsx \
  && test -f components/ui/dropdown-menu.tsx \
  && test -f components/theme-provider.tsx \
  && test -f components/mode-toggle.tsx \
  && echo FILES_OK
```

Expected: `FILES_OK`

```bash
npm run build
```

Expected: build succeeds.

Manual check (dev server):

```bash
npm run dev
```

In the browser at `http://localhost:3000`: open the corner toggle, switch Light / Dark / System, reload, and confirm the theme persists. Stop the server when done.

- [ ] **Step 4: Commit**

```bash
git add components/mode-toggle.tsx app/layout.tsx
git commit -m "$(cat <<'EOF'
Add dark-mode toggle with next-themes dropdown.

EOF
)"
```

---

## Spec coverage (self-review)

| Spec requirement | Task |
|------------------|------|
| `shadcn init`, Neutral, CSS variables | Task 1 |
| Add `button`, `card`, `input`, `dropdown-menu` | Task 2 |
| `next-themes` + `ThemeProvider` + layout props | Task 3 |
| Mode toggle dropdown + corner placement | Task 4 |
| No page redesign / build succeeds | Task 4 verification |
