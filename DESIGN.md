# Design

- Theme: follows system light/dark, manual toggle remembered in localStorage.
- Neutrals: cool zinc-like oklch hue 260. One accent: cobalt (oklch 0.5 0.19 262 light, 0.74 0.13 262 dark).
  Green/red only for real live status.
- Type: Bricolage Grotesque (display + body), JetBrains Mono only for stack tags, dates and status.
- Radius: buttons, chips, status pills are full pills; tiles, media and certificate cards 14px.
- Motion: one load moment (name rises out of line masks, portrait comes into focus); hover feedback only elsewhere.
  Everything off under prefers-reduced-motion.
- Icons: Phosphor regular, sprite in assets/icons.svg.
- No eyebrows, no em dashes, no glow shadows, no gradient text.
