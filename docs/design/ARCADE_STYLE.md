# Arcade style direction (proposal)

**Status:** Proposed. Approve or change before issue UI-1 starts.
**Look:** classic arcade, pixel and neon, with anime energy from mascot art and speed lines.
**Stack:** NativeWind (Tailwind for React Native) and React Native Reusables (shadcn-style components for React Native). Real shadcn/ui is web-only, so Reusables is the closest fit that keeps one codebase for phone and web.

## Principles
1. **Learning first.** The style must never make Portuguese or English harder to read. Pixel type is for short labels and headings only; sentences use a readable font.
2. **One codebase.** Every component works on iOS, Android and the web build.
3. **Existing behaviour stays.** testIDs, 44pt tap targets and all tests keep working through the restyle.
4. **Accessible by default.** Text contrast of at least 4.5:1, never colour alone to show state, and motion that respects reduced-motion settings.

## Palette (starting point, to tune in UI-1)
| Token | Hex | Use |
| --- | --- | --- |
| `bg` | `#0B1020` | Screen background (deep night blue) |
| `panel` | `#151B34` | Cards and panels |
| `panel-edge` | `#2A3366` | Panel borders |
| `ink` | `#F4F6FF` | Main text |
| `ink-muted` | `#9AA3C7` | Secondary text (check contrast on `panel`) |
| `neon-cyan` | `#22E6F2` | Primary actions, focus |
| `neon-magenta` | `#FF3EA5` | Highlights, "Aventura" |
| `neon-yellow` | `#FFD83D` | Score, stars, rewards |
| `neon-lime` | `#7CFF6B` | Correct, progress full |
| `danger` | `#FF5A5F` | Wrong answer, warnings |

The belt colours in `BeltBadge` keep their real meaning and are not recoloured.

## Type
- **Display and labels:** a pixel font for headings, buttons and counters, at most three sizes. Candidates: Press Start 2P, Pixelify Sans, Silkscreen. UI-3 must confirm that Portuguese accents (ã, ç, é, ê, ô, í, ú) render correctly in the chosen font before it is adopted.
- **Body and reading text:** a clean, rounded sans font (for example Nunito) so story text and explanations stay easy to read.
- English story tokens in the Reader stay in the body font.

## Shape and depth
- Thick borders (3px), small corner radius (4px), hard offset shadows (4px, no blur) instead of soft shadows.
- Pressed state: the element moves 2px down and the shadow shrinks. Disabled: muted fill, no shadow.
- Segmented XP-style progress bars. Pack cards on the hub become levels on a map with a lock, a star count or a "clear" mark.
- Optional later: scanline overlay on the hub header, speed-line background behind the mascot.

## Components to restyle first
`Button` (primary, secondary, danger, sizes sm/md/lg), `Card`, `ProgressBar` (segmented), `BeltBadge`, `ScreenContainer`, plus new `Badge` and `ScoreCounter`. Reusables supplies the unstyled behaviour; we supply the tokens.

## Mascot
A character slot is reserved on the hub header and on the end-of-adventure screens. Placeholder art first; final art is commissioned separately.

## Out of scope for now
Reader, Games, Adventure and Review restyle, sound, and screen transitions. They follow once the tokens, base components and hub are in.
