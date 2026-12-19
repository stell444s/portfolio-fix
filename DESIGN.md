# DESIGN.md: Editorial Contrast Showcase Portfolio (Rizki Ramanda Putra)

## Design Read
Reading this as: personal academic and career portfolio for accounting, taxation, and ERP recruiters or academic mentors, in a Monochrome-Contrast Editorial Showcase style with optical Liquid Glass accents and a 2-mode Light/Dark theme switch, dial `ENERGY 3 / RHYTHM 3 / MOTION 3`.

## Owner Decisions & Conflict Overrides Recorded (R-37, R-10, R-08, R-19, R-17)
- **Reference Direction (R-37):** Owner supplied a 64-second portfolio video reference and requested adapting its visual architecture (`Hi, I'm Rizki.` editorial serif hero, curved dark-stage arch transition, right slide-out `MENU +` drawer, two-tone About statement, numbered Experience cards with `01-04` highlights, Selected Projects with All Projects archive & Study Detail view, and giant `LET'S WORK TOGETHER` contact stage) to Rizki's real accounting portfolio.
- **Fast Path Selected (`antislop-pixel` Declined):** After receiving the 30m-2h time/quota notice, owner selected the fast visual-keyframe rebuild path rather than running `antislop-pixel` OCR video extraction.
- **2 Mode Options (R-21 & R-34):** Owner confirmed `"2 opsi mode"` means a visible **Mode Terang (Warm Editorial Cream)** & **Mode Gelap (Deep Obsidian)** switcher, implemented as an explicit 2-option segmented Liquid Glass pill (`Terang` / `Gelap`) in the top bar.
- **Glassmorphism Scope (R-10):** Kept strictly on 2 focal surfaces: (1) the top floating navigation/mode glass controls and (2) the hero portrait frame + status bar, preserving hierarchy and lightweight mobile scrolling.
- **Recorded Reference Overrides (R-37):**
  - *Portrait availability bar (`R-09` / `R-19`):* Owner chose to keep the `"Available for work"` status bar with a static (non-pulsing) green dot on the hero portrait card, dropping endless pulse animation.
  - *Directional arrow `↗` (`R-08`):* Owner chose to keep `↗` strictly on project detail/archive openers where it signals opening an overlay view, not as decoration on every button.
  - *Honest Academic Metrics (`R-17` Hard Gate):* Replaced the reference video's GitHub commit heatmap with Rizki's real Academic Competency Matrix (`IPK 3.50`, `D4`, `Angkatan 2024`, and real Polines curriculum modules).

## Liveliness Dials & Levers
- **Dial:** `ENERGY 3 / RHYTHM 3 / MOTION 2`
- **Choreography (`MOTION 2`, Refined Smooth Motion Without Scroll-Lock):**
  1. *Hero Entrance, 3D Interactive Portrait Card & One-Shot Typewriter:* Masked headline rise, tilted portrait card entrance settling to `0deg` followed by pointer-tracked 3D perspective tilt (`rotateX`/`rotateY`), inner photo depth parallax, and Liquid Glass specular glare sheen (`--glare-x`/`--glare-y`), plus one-shot `1.4s` role typewriter (`Accounting & ERP Student`).
  2. *Scroll-Scrubbed Convex Arch & Smooth About Entrance:* Hero bottom SVG arch flattens subtly on scroll into the dark About stage, with smooth natural text wrapping across all breakpoints.
  3. *Responsive Experiences Grid (No Horizontal Sliding):* Clean 3-column desktop (`>=1060px`), 2-column tablet (`680px-1059px`), and 1-column mobile (`<=679px`) card grid with staggered GPU reveal transitions and zero horizontal sliding or scroll-pinning.
  4. *3-Layer Curtain Drawer Wipe:* Clicking `MENU +` wipes two staggered curtain layers (`#AEB5AE`, `#323538`) ahead of the `#141518` drawer with blurred left backdrop and masked per-item link rises; `CLOSE ✕`, backdrop, link click, and `Escape` reverse it cleanly.
  5. *Circular Ink Portal Wipe (`clip-path: circle`):* Opening/closing `All Projects` and `Project Detail` expands a circular dark portal from the trigger origin and collapses smoothly to reveal the view.
  6. *Metric Count-Up & Smooth Project Slide Fade:* `IPK 3.50` counts up once (`1.1s` ease-out) upon entering the viewport, and schematic project slides crossfade smoothly.
- **Identity Motif:** Architectural alternation between warm cream paper (`#F1F0EB`) and deep charcoal stages (`#17181B`) bridged by a convex arch divider, paired with faint oversized typographic stage watermarks (`EXPERIENCES`, `PROJECTS`, `CONTACT`) and `01-04` tabular highlight grids.
- **One Deliberate Accent:** High-contrast Prussian Blue focus/active accent (`#134A75` Light / `#72B8EC` Dark) echoed from the campus pillars in Rizki's portrait, paired with monochrome ink surfaces.

## Verified 2-Mode Color System (`contrast-check.py`)

### Mode 1: Terang (Warm Editorial Light + Charcoal Contrast Stages)
- `--bg-base`: `#F1F0EB` (Warm stone-cream ground)
- `--bg-card`: `#FFFFFF` (Crisp editorial card surface)
- `--bg-subtle`: `#E6E4DD` (Tinted inset tag/pill surface)
- `--ink-main`: `#141518` (`16.00:1` on cream, `18.26:1` on white)
- `--ink-muted`: `#4F535C` (`6.76:1` on cream, `7.71:1` on white)
- `--border-line`: `#D5D2C8` (Hairline divider)
- `--border-control`: `#6E737D` (`4.17:1` on cream, `4.76:1` on white; passes 3:1 non-text)
- `--stage-dark-bg`: `#17181B` (Contrast dark stage for About, Experiences, and Contact)
- `--stage-dark-ink`: `#F3F2EE` (`15.85:1` on `#17181B`)
- `--stage-dark-muted`: `#A3A8B3` (`7.45:1` on `#17181B`)
- `--stage-dark-border`: `#676D79` (`3.42:1` on `#17181B`; passes 3:1 non-text)

### Mode 2: Gelap (Deep Obsidian Nocturnal Mode)
- `--bg-base`: `#0E1014` (Deep obsidian ground)
- `--bg-card`: `#1B2029` (Elevated slate-charcoal card)
- `--bg-subtle`: `#232A36` (Subtle dark inset)
- `--ink-main`: `#F2F0EA` (`16.71:1` on base, `14.34:1` on card)
- `--ink-muted`: `#A5ACB8` (`8.34:1` on base, `7.15:1` on card)
- `--border-line`: `#262E3B` (Hairline divider)
- `--border-control`: `#707A8C` (`3.77:1` on card, `4.38:1` on base; passes 3:1 non-text)
- `--stage-dark-bg`: `#151921` (Elevated nocturnal contrast stage)
- `--stage-dark-ink`: `#F2F0EA` (`15.31:1` on `#151921`)
- `--stage-dark-muted`: `#A5ACB8` (`7.64:1` on `#151921`)
- `--stage-dark-border`: `#6B7485` (`3.71:1` on `#151921`; passes 3:1 non-text)

## Typography & Radius Scale
- **Editorial Serif (`'Newsreader'`):** Used for the monumental `Hi, I'm Rizki.` hero display (with italic name emphasis) and key academic figures (`3.50`, `D4`, `2024`), capturing the literary serif contrast seen in the reference video (R-06).
- **Geometric Humanist Sans (`'Plus Jakarta Sans'`):** Used for bold architectural section titles, `MENU +` drawer navigation, body copy, and `tabular-nums` indices (`01`-`06`, WIB clock, NIM) (R-06).
- **Radius Hierarchy (R-11):**
  - `24px`: Hero Liquid Glass portrait frame
  - `16px`: Project preview frames and competency cards
  - `8px`: Form inputs, interactive filter buttons, and experience panels (distinguishing inputs/cards from capsule triggers)
  - `999px`: Reserved intentionally for top navigation pills (`Terang / Gelap`, `MENU +`) and primary capsule CTAs matching the reference direction.

## One-Line Decision Reasons (R-31)
- **2-Mode Segmented Switch:** Placing a visible `Terang | Gelap` Liquid Glass pill in the top header directly fulfills the owner's 2-mode request without hiding theme choice behind an unlabeled icon.
- **Curved Arch Stage Alternation:** Transitioning from the light Hero via a smooth convex arch into the dark About & Experiences stage reproduces the signature spatial drama of the reference video.
- **Liquid Glass (2 Surfaces Only):** Concentrating optical glass blur and specular rim highlights on the top floating controls and the tilted hero portrait frame keeps mobile scrolling fast and visual focus sharp.
- **Slide-Out Right Drawer (`MENU +`):** Keeps the top bar minimal while giving instant keyboard-accessible (`Escape`-closable) access to all 6 destinations including the All Projects archive.
- **Interactive Study Preview & Overlays:** Pairing each academic project with a switchable 2-slide schematic preview and a full `Contribution & Workflow` detail modal makes every `"Lihat Rincian ↗"` and `"Semua Proyek"` trigger genuinely functional (R-26).
- **Academic Competency Matrix:** Replaces the reference's developer GitHub heatmap with Rizki's real Polines GPA (`3.50`), degree (`D4`), cohort (`2024`), and curriculum matrix so zero fabricated statistics appear (R-17).
