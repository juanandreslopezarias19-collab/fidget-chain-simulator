# Design Brief

## Direction

Forged Graphite — a tactile, industrial-minimal fidget instrument where three matte-black chain pieces float in a warm near-black void.

## Tone

Refined industrial restraint: quiet surfaces, precise metal, one warm amber spark — calm enough to fiddle with for an hour.

## Differentiation

The chain is the interface: no chrome competes with it, only hairline glass controls at the edges and a huge tabular movement count that reads like an instrument gauge.

## Color Palette

| Token      | OKLCH                     | Role                                          |
| ---------- | ------------------------- | --------------------------------------------- |
| background | 0.16 0.006 60             | Warm near-black canvas                        |
| foreground | 0.94 0.008 80             | Off-cream text, soft on the eyes              |
| card       | 0.205 0.007 60            | Raised control surfaces / glass buttons       |
| primary    | 0.9 0.01 80               | Bright neutral for active icons & numerals    |
| accent     | 0.72 0.13 62              | Amber rim-light, active states, joint pivots  |
| muted      | 0.235 0.007 60            | Secondary labels, dividers, inactive icons    |

## Typography

- Display: Space Grotesk — movement counter numerals, app wordmark
- Body: Satoshi — labels, buttons, micro-copy
- Mono: Geist Mono — optional tiny numeric annotations
- Scale: counter `text-6xl font-light tabular tracking-tight`, label `label-caps text-muted-foreground`, wordmark `text-sm font-medium tracking-[0.3em] uppercase`, body `text-sm`

## Elevation & Depth

Depth comes from layered warm-black surfaces plus a soft radial vignette and amber backlight behind the chain; shadows are dark and diffuse (`shadow-subtle`, `shadow-elevated`), never glowing neon.

## Structural Zones

| Zone    | Background               | Border         | Notes                                                    |
| ------- | ------------------------ | -------------- | -------------------------------------------------------- |
| Header  | transparent over canvas  | none           | Wordmark left, glass sound + reset buttons right         |
| Content | background + dot-grid    | —              | Full-bleed fidget stage, chain centered, never occluded  |
| Footer  | transparent over canvas  | none           | Centered movement counter, thumb-safe bottom padding     |

## Spacing & Rhythm

Generous negative space: 20–24px edge padding, controls in a tight 40px cluster, the counter isolated at the bottom with 32px breathing room above it.

## Component Patterns

- Buttons: circular 40px glass pills, `bg-card/70` + hairline `border-border`, icon in `text-muted-foreground`, active state switches to `text-accent` with amber ring
- Cards: 16px radius, `bg-card` with `shadow-inset-soft` for the rare info surface
- Badges: pill, uppercase `label-caps`, amber tint at low opacity for the sound-on indicator

## Motion

- Entrance: chain fades and settles in with `animate-fade-up` (0.5s, ease-out-expo)
- Hover: controls lift to `bg-card` with 200ms color transition; press scales to 0.96
- Decorative: slow `soft-pulse` on the active sound dot; chain motion itself is physics-driven, never keyframed

## Constraints

- Dark mode only; never pure black, never pure white text
- No purple, no blue gradients, no neon glow
- Controls must never overlap the chain stage
- All colors via semantic OKLCH tokens; canvas JS may use literal values only

## Signature Detail

The amber rim-light that traces each chain piece's edge and echoes in the joint pivots — a warm material signature, not a color wash.
