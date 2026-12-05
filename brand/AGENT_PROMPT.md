# Winterpaw Studio — Brand Guide for AI Agents

Use this specification whenever you build an app, game, splash screen, launcher, or landing page released under **winterpaw.studio**.

## Core Identity
- **Studio Name:** `winterpaw.studio` (or `Winterpaw Studio` in prose)
- **Tagline:** `Software that clicks.`
- **Publisher / Contact:** `hello@winterpaw.studio` · `https://winterpaw.studio`
- **Legal / Imprint:** `https://winterpaw.studio/imprint/`
- **Privacy Policy:** `https://winterpaw.studio/privacy/`
- **Machine-Readable Manifest:** `https://winterpaw.studio/brand/brand.json`

## Visual Direction ("Dark Indie Forge")
- Prefer crisp dark surfaces (`#0C1015` background, `#121821` elevated panels) with generous whitespace and subtle 1px borders (`rgba(255, 255, 255, 0.08)`).
- Use **Alpine Pine** (`#2D7A43` / `#3EA35B`) for primary CTAs and `.studio` accents.
- Use **Glacier Eye** (`#4FC3F7`) sparingly for focus rings, highlights, and technical accents.
- Reserve **Bandana Violet** (`#6A2C91`) for brand artwork / badges — avoid purple body text on dark backgrounds.
- Typography: `Plus Jakarta Sans` for UI/headings, `JetBrains Mono` for badges, versions, and technical metadata.

## Official Assets
- Full Logo (light background): `https://winterpaw.studio/logo.png`
- Transparent Mascot Mark: `https://winterpaw.studio/assets/winterpaw-mark.png`
- Favicon (64x64 PNG): `https://winterpaw.studio/favicon.png`
- CSS Design Tokens: `https://winterpaw.studio/brand/tokens.css`
- Logo Animations: Check `assets.animations` inside `https://winterpaw.studio/brand/brand.json` for the latest splash/loader animations.

## Adding a New Release to winterpaw.studio
To list a newly shipped app or game on `winterpaw.studio`, open a PR against `Loggableim/winterpaw.studio` adding one object to `data/releases.json`.
