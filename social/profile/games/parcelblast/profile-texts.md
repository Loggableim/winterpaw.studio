# Parcel Blast — Profile texts and images

**Status:** Drafts ready to upload. Nothing in this folder has been posted.
**Proposed handle (X and YouTube):** `parcelblast`
**Display name:** Parcel Blast (12 characters)
**Website (canonical):** https://parcelblast.com
**Location (X, and YouTube if a field is offered):** Innsbruck, Austria (18 characters)
**Founder in public text:** Cid only. Credit the studio as Winterpaw Studio / @winterpawstudio.

Counts include letters, spaces, punctuation and line breaks. Paste the field values exactly as written between the fences, without an extra blank line at the end.

---

## X

- Proposed profile: https://x.com/parcelblast
- Display name: `Parcel Blast`
- Location: `Innsbruck, Austria`
- Website: `https://parcelblast.com`
- Avatar: `avatar-800.png`
- Header: `x-header-1500x500.png` (wordmark and kicker sit in the top bar, clear of the bottom-left avatar overlap)

**Bio — 160 / 160 characters**

```
1v1 arcade puzzle by @winterpawstudio. Rotate parcel pairs, trigger color chains, send Spill. Live prototype: solo vs Sprinter or local WLAN.
Paketpaare drehen.
```

---

## YouTube

- Proposed channel: https://www.youtube.com/@parcelblast
- Display name: `Parcel Blast`
- Avatar: `avatar-800.png`
- Banner: `youtube-banner-2560x1440.png` (official logo, genre kicker and the VS art sit inside the central 1546×423 safe area)

**Description — 930 characters** (target was about 500–1000)

```
Parcel Blast is a 1v1 arcade puzzle game by Winterpaw Studio in Innsbruck, Austria. Forged by Cid.

Rotate falling parcel pairs, trigger color chains, and send Spill to your opponent. A chain of at least three clears unlocks a special parcel in your next pair: Glitterbombe blinds your rival’s board and preview, or Schüttelkiste scrambles their stack.

The live prototype is out now for Windows and Android at parcelblast.com. Play solo against Sprinter, or go head-to-head with a friend on the same local WLAN. A closed play test is also running. Stores are coming soon.

Built to Replay. Zero Bloat.

Play: https://parcelblast.com
Studio: https://winterpaw.studio
Leaderboard: https://parcelblast.com/leaderboard/?lang=en
Press kit: https://winterpaw.studio/brand/
Playtest list: hello@winterpaw.studio

1v1-Puzzlespiel aus Innsbruck. Den Prototyp gibt es auf parcelblast.com — solo gegen Sprinter oder zu zweit im selben WLAN.
```

**Channel links to add**

| Label | URL |
| --- | --- |
| Website | https://parcelblast.com |
| Studio | https://winterpaw.studio |

---

## Images

All PNGs are in this folder and were built from official press-kit and parcelblast.com assets with `../build_assets.py`.

| File | Size | Use |
| --- | --- | --- |
| `avatar-800.png` | 800×800 | X and YouTube avatar. Official game logo centred on Parcel Blast night (`#090e1e`), sized so a circle crop keeps the full emblem. |
| `x-header-1500x500.png` | 1500×500 | X header |
| `youtube-banner-2560x1440.png` | 2560×1440 | YouTube banner |

**Source images**

- Avatar and typography mark: official transparent game logo `assets/games/parcel-blast/logo.webp` (press kit / `brand.json` → `key_art.parcel_blast_logo`; identical file on parcelblast.com/media/logo.webp).
- Banners: official key art `assets/games/parcel-blast/duell.webp` (press kit / `brand.json` → `key_art.parcel_blast_hero`; also parcelblast.com/media/duell.webp).
- Header kicker uses JetBrains Mono, the official genre and status from `data/releases.json`: *1v1 Arcade Puzzle* and *Live Prototype*.
- Accent gold is sampled from the official logo (`#F49F15` / `#FCB400`). The night field matches the parcelblast.com theme colour `#090e1e`.
- The YouTube banner hides the large logo that the key art already prints in the upper centre (it sits outside YouTube's safe area) with a warehouse-matched fill, then places a compact official logo plus the kicker inside the 1546×423 window so the title stays visible on every device.

No new facts were invented for the texts; wording follows parcelblast.com, winterpaw.studio, `brand.json`, `releases.json` and `news.json`.
