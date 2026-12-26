# OpenScore Scroll-Film Landing Page — Design Log

Date: 2026-12-24
Branch: `feat/scroll-film-landing` (based on `feat/openscore-teaser-video` @ `7d10e6e`, which carries the current OKLCH Ledger tokens and `video/out/openscore-teaser-v2.mp4`)
Source film: `video/out/openscore-teaser-v2.mp4` (`1920x1080`, `60 fps`, `10.000 s`)

## 1. Frame Analysis (ffmpeg contact sheets)

Overview (`1 fps`, `5x2`) and detail (`4 fps`, four `5x2` sheets covering `0-2.5s`, `2.5-5s`, `5-7.5s`, `7.5-10s`) were generated and inspected directly:

- `0.00-1.75s`: Carbon-graphite hairline ledger grid (`96px` cells, radial vignette) with outer phosphor flip-tile ripple expanding clear of center text. Centered pixel-stepped `MergeForkIcon` + bold two-tone `OpenScore` (`Geist` 800, `-0.045em`) + `"Global rankings for open-source contributors."`
- `1.75-3.75s`: `"From merged PR to verified rank."` over one continuous 4-node horizontal flow rail (`01 Sign in`, `02 Submit PR`, `03 Verify`, `04 Rank`). Phosphor beam sweeps left-to-right; each node triggers a concentric halo ring and spring settle.
- `3.75-5.75s`: `"Built for verifiable fairness."` over a center-drawn `1600px` horizontal hairline rule and two vertical dividers creating 3 borderless columns with uniform `6px` geometric seals: coral `○ ≠ ○` (`No self-merges`), phosphor `(1×)` (`One global credit`), and phosphor Check Shield (`Reproducible`).
- `6.00-7.75s`: Expanding circular phosphor green (`#51d05d`) aperture launched from center `(W/2, 560)` carrying a subtle obsidian-tinted halftone dot ripple. Inside: obsidian `#030b04` `"Ship code."` gliding up as the high-contrast obsidian `[Prove it.]` pill (`11.4:1`) springs in, horizontal ink rule, and `"Independent · Auditable · Open source"`.
- `8.00-9.75s`: Expanding circular obsidian aperture from center restoring deep carbon-graphite, revealing the unclipped halftone dot-matrix `openscore` wordmark shimmering gently at the bottom, `OpenScore` lockup, primary CTA button, then smoothly morphing back into Frame 0 for a seamless loop.

## 2. Carrying Idea

**The Aperture Pulse on the Ledger Plane:** one continuous phosphor contribution signal emerging radially from the hairline ledger grid to drive every reveal, compress into the 4-node verification rail, rise into the fairness hairline rule, rupture from the center `(1×)` seal into a full-bleed circular polarity inversion, and punch back open to obsidian to assemble the interactive halftone `openscore` wordmark.

Every chapter literally grows out of the previous chapter as a pure function of scroll progress `p ∈ [0, 1]`. Scrolling down plays forward; scrolling back plays every pixel in exact reverse.

## 3. Scroll Timeline Storyboard (`840svh` desktop, pure function of `p`)

```
0.00 - 0.08  Ch 0 Identity hold: ledger grid + outer wave ripple (pointer-interactive at rest) + OpenScore lockup + Request access CTA
0.08 - 0.19  Morph 0 -> 1: outer phosphor tiles converge inward to y=center forming horizontal beam; hero lifts out
0.19 - 0.42  Ch 1 Flow rail: "From merged PR to verified rank." beam sweeps 01 Sign in -> 02 Submit PR -> 03 Verify -> 04 Rank
0.42 - 0.49  Morph 1 -> 2: nodes retract into rail; rail rises into top hairline rule; two vertical dividers drop down
0.49 - 0.65  Ch 2 Verifiable fairness: 3 uniform 6px seals draw stroke-by-stroke (coral ≠, phosphor 1×, phosphor shield); 1× anticipates
0.65 - 0.72  Aperture 2 -> 3: circular phosphor green flood erupts from exact (1×) center coords; top header smoothly inverts ink
0.68 - 0.81  Ch 3 Polarity inversion: "Ship code." -> "[Prove it.]" obsidian pill + ink rule + halftone dot wave across green
0.81 - 0.88  Aperture 3 -> 4: circular obsidian flood erupts from [Prove it.] center restoring carbon-graphite; header flips back
0.84 - 0.95  Ch 4 Assembly: halftone dots fly from aperture shock ring into "openscore" wordmark; Access Request centerpiece settles
0.95 - 1.00  Finale interactive hold: pointer-repel & click-shockwave halftone wordmark + compact hairline footer links
```

## 4. Element & Conversion Discipline

- Palette: exact OpenScore OKLCH tokens (`tokens.css`) matched to exact sRGB for Canvas 2D.
- Typography: bundled local `Geist-Variable.woff2` (500–900) and `GeistMono-Variable.woff2` (500–800) only.
- Conversion goal: **one job — get visitors to request access.** Uses OpenScore's real `POST /api/auth/github` flow labeled honestly as `Request access with GitHub` (no fake waitlist form, no dropped emails, disabled with honest notice when GitHub OAuth isn't configured; shows avatar + `Open workspace` / `My profile` when signed in).
- Reduced motion: disables pinned scrub and renders all 5 chapters sequentially as a clean, full-contrast editorial page.
- Zero invented stats, clients, testimonials, repos, or scoring-engine math clutter.

## 5. Verification Checklist

- [x] Frame analysis from `1 fps` and `4 fps` contact sheets
- [x] Direction & scroll storyboard locked
- [x] System reused from `src/app/tokens.css`
- [x] Pure timeline math + `node --test` unit tests
- [x] Canvas + layered DOM scroll stage built & wired on `/` without duplicate footer
- [x] `lint`, `test`, `next typegen`, `tsc --noEmit`, `build` passing
- [x] Visual frame capture at desktop (`1440x900`, `1920x1080`), tablet (`768x1024`), and mobile (`360x800`) across forward and reverse scroll stops
- [x] Fresh critic pass + targeted fixes verified

## 6. Fresh Critic Round & Fixes Applied

Independent fresh visual critic scored the prior capture **RETURN (4.5 / 10)** — *Design 4.5, Mobile 5.0, Continuity 3.5, Conversion 3.5, Honesty 7.5*. Fixes applied in this pass:

1. **Header transition seams:** Added `headerTransition` so the floating navbar drops opaque bg/border/blur while either circular aperture crosses the top bar (no rectangle overhanging black corners or triangle bleed), and softened the inverted logo mark into a tonal bordered badge instead of a black sticker box.
2. **Tighter aperture & chapter seams:** Overlapped `hero → flow` (`0.135–0.165`) and `flow → fairness` (`0.415–0.50`) to eliminate muddy fade-to-black pauses; receded `fairLayer` (`phosphorAperture / 0.18`) and `proofInner` (`obsidianAperture / 0.16`) cleanly before either circle crosses live headlines.
3. **Conversion & honesty unification:** Unified landing-page CTA verb to `Request access with GitHub` (`Access` compact on `<= 30rem` header); hid GitHub `☆ 0` badge when stars are zero or unavailable; standardized secondary link styling; renamed `"Versioned & audited"` → `"Versioned & inspectable"`.
4. **Mobile `360px` polish:** Swapped desktop mouse scroll icon for minimal downward chevron on mobile; spaced footer links into `>= 44px` tap targets; added subtle halftone texture inside the green manifesto slab.
5. **Finale energy & reduced-motion parity:** Replaced redundant `OpenScore` lockup above the halftone wordmark with `"Ready to prove your PRs?"`; brightened settled halftone wordmark (`#366640 → #51d05d` ambient wave); moved right chapter rail to `top: 43%` clear of the footer hairline; brightened flow captions; balanced `○ ≠ ○` optical width; tightened `[Prove it.]` slab radius (`4–8px`); added static connecting line, all 4 captions, and `Back to top` to reduced-motion layout.

## 7. Chapter 1 Upgrade — Verification Window Theater

Replaced the plain 4-circle horizontal line in Chapter 1 (`From merged PR to verified rank.`) with `FlowTheater` (`flow-theater.tsx` + `flow-theater.module.css`), combining modern dev-tool motion-graphic techniques inspired by Linear, Magic UI, and Vercel within OpenScore's existing OKLCH token palette:

- **3D perspective stacked window deck** (`perspective: 1200px`) with opaque `#080c09`–`#0d120e` surfaces and dimming scrims so background text never bleeds through.
- **Rotating conic border beam** (`@property --os-beam-angle` + `conic-gradient`) hugging the active window perimeter, plus cursor-tracking radial spotlight glow.
- **Curved bezier canvas conduits** launched cleanly from each step row's right edge (never crossing text) with glowing phosphor packets traveling into the active window edge.
- **Four elaborated OpenScore micro-windows** driven strictly by scroll progress `p` (zero fake users/stats/formulas, 100% reversible):
  1. `openscore / auth / github` (`PKCE · S256`) — handle rename morph locked to immutable `numeric ID`.
  2. `openscore / app` — scroll-driven typewriter PR URL template (`https://github.com/<owner>/<repo>/pull/<id>`), `Inspect PR` press impulse, and 6-tab inspector reveal.
  3. `verifier / eligibility-gates` (`Rules v1`) — CRT scanline texture + scroll-driven phosphor laser sweep flipping `author === signed_in_user`, `merged_by !== author`, `repo.visibility === public`, and `global_pr_id unique` (`0/4 → 4/4 gates passed`).
  4. `openscore / league` (`Illustrative`) — `Member A–D` bars animating in with equal `#1 = #1` shared-rank badge.
- Scroll track paced slowly at `980svh` desktop / `820svh` mobile; reduced motion renders a static 2×2 bento window showcase.

## 8. Chapter 1 Redesign — Seamless Looping S-Curve Roadmap

Rebuilt Chapter 1 after feedback that the side-by-side conduit + bordered 3D card deck felt bolted above the film and risked lines crossing text. Replaced with one unified `1440×2140` looping S-curve roadmap drawn directly on the shared carbon-graphite ledger plane:

- **Zero bolted-on chrome:** Removed the `LIVE VERIFICATION PIPELINE` badge, macOS window dots, spinning conic border beams, and floating side wires.
- **Continuous scroll-tracked camera:** The viewport pans smoothly down the looping phosphor ribbon (`stroke-dashoffset` with soft outer glow + leading pulse dot) so each milestone (`01 Sign in`, `02 Submit PR`, `03 Verify`, `04 Rank`) sits centered with alternating copy and hairline OpenScore screens strictly in non-overlapping columns (`left/right: 8.6%`, `width: 30%`, completely clear of both the curve and the right-edge `Roadmap —` rail).
- **Seamless seams:** Enters directly from the upper-left curve sweep and exits down dead-center into Chapter 2's expanding hairline rule (`Built for verifiable fairness.`).
- Mobile (`< 56rem`) switches cleanly to a left-rail vertical ribbon (`360/360` zero overflow); reduced motion renders a baseline-aligned static 2×2 editorial grid.
