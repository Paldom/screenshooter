# Changelog

All notable changes to this repository's skills are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versioning: [SemVer](https://semver.org) on the plugin manifest
(breaking skill-interface change → major, new skill → minor, fix → patch).

## [Unreleased]

## [0.4.0] - 2026-12-23

Run `scripts/setup.sh` of `walkthrough-record` once more after updating: the pinned
Playwright and its Chromium changed.

### Added
- `walkthrough-record`: `scripts/self-test.mjs` records two local pages and checks the
  result, to tell in about 20 seconds whether a machine can record.
- `walkthrough-record`: a click on something below the fold scrolls there first. If the
  target still cannot be reached, the run stops instead of clicking on nothing.
- The pre-flight check also reports steps without their required argument, cards that are
  not a mapping, and `goto` addresses that are not http, https or file.

### Changed
- Playwright 1.61.1 → 1.66.1 and yaml 2.8.0 → 2.9.1. The video is now captured at
  `output.fps`; before, it was always captured at 25 fps, and a 30 or 60 fps mp4 only
  repeated frames.
- `output.scale` is now a real device pixel ratio. Before, the page was laid out at twice
  its width and height and enlarged, so the bottom of full-height (`100vh`) layouts fell
  out of the picture, breakpoints saw the wrong width, and zooms near an edge showed an
  empty strip. Scenarios that set `scale: 1` only to avoid this can drop it.
- Framed GIFs build their palette from whole frames: no more dotted patches in the
  wallpaper, at about the same size.
- `walkthrough-storyboard` recommends the `glass` theme for light apps and `paper` for
  dark ones, and goes on to the recording when you asked for a video, not a plan.
- README rewritten around what you get, with a new render of the demo.
- skillskit 0.4 tooling: live evals against a real agent and stricter checks. The recorder's
  self-test was run on the pinned Chromium 161.

### Fixed
- Tours that load a new page with a click lost the cursor, cards and masks, and stopped
  at the next card; with masks the rest of the video was black. They now come back on
  every page.
- Apps with a strict Content-Security-Policy could not be recorded at all.
- Masks failed on apps that render after the page load; the recorder now waits up to 10
  seconds for them. A single selector is accepted as well as a list.
- `dblclick` never sent a double click. `assert: {text: …}` did not wait. `goto` did not
  take a relative path. `type` failed on a number. `frozenTime` broke apps that call
  `Date()`.
- Framed videos and GIFs ignored `output.fps` and `gif.fps` and came out at 25 fps.
- Long smooth scrolls were still moving when the next step started.
- `background: auto` fell back to a muddy red for apps without a brand colour; it is
  indigo now, as documented.
- The frame check in `walkthrough-record` used `-vsync`, which ffmpeg 9 removed, and
  looked in the wrong folder.
- Missing dependencies and unreadable files end in one clear line, not a stack trace, and
  options may come before the file name.

### Security
- Privacy masks could miss a frame while the page scrolled, and a mask added in the middle
  of a tour was lost on the next page. A masked element is no longer painted at all, and
  added masks are kept. If you published a video with masks, look through it again,
  above all where it scrolls.
- yaml 2.8.0 had a known denial-of-service issue
  ([GHSA-48c2-rrv3-qjmp](https://github.com/advisories/GHSA-48c2-rrv3-qjmp)).
- Setup installs exactly the locked packages and runs no install scripts.

## [0.3.0] - 2026-08-31

### Added
- Adopted the current skillskit gate: executed trigger evals scoring every
  trigger prompt against every skill description (rank-1 routing accuracy
  82.1%), a security scan over skill content and bundled scripts, ruff lint and
  format, README-shape validation, pre-commit hooks and a write-time lint hook.
  The repo's own `selftest` target is kept and still runs inside `make check`.

### Changed
- README quick-start now shows the skills-level invocation instead of running
  the skill's bundled `setup.sh` and `record.mjs` directly — those are
  implementation detail a reader should never have to type.

## [0.2.0] — 2026-08-21

### Added
- **Wallpaper frame** (`output.frame` in the scenario, off by default): the capture
  is inset into a padded canvas with rounded corners, a soft shadow and a hairline
  rim. Runs at *export* time over a full-bleed webm master, so a frame can be
  added, restyled or dropped by re-exporting — never by re-recording.
- `background: auto` — derives the wallpaper from the recorded app: hue from its
  sampled brand colour, lightness pushed away from its own background so the window
  edge always reads. Named alternatives: `studio`, `midnight`, `spotlight`, `paper`,
  or any CSS colour/gradient.
- `chrome: true` (+ optional `title:`) — a macOS window header at real geometry:
  12 pt traffic lights on 20 pt centres, 20 pt inset, 28 pt bar, 10 pt corner
  radius, all scaled by `output.scale`.
- `scripts/frame.mjs` with a runnable self-check (`node frame.mjs --self-test`)
  covering geometry, macOS metrics, title escaping, palette derivation and the
  filtergraph's termination guards.
- `window.__shooter.context()` — reports the recorded app's accent, background and
  light/dark-ness; this is what `background: auto` reads.
- Framed runs keep `<name>.frame-plate.png` / `<name>.frame-mask.png` next to the
  outputs, plus a documented ffmpeg recipe, so "re-export the gif, don't re-record"
  still holds with a frame on.

### Changed
- Framed GIF exports default to 256 colours + `sierra2_4a` dithering (gradient
  wallpapers band at the unframed 128-colour bayer default; diffusion at 128 is
  both uglier and ~2.4× larger). Unframed defaults are unchanged.
- README hero GIF re-rendered with the frame — and 2.9 MB rather than the previous
  3.8 MB, because the app shrinks and the wallpaper compresses well.

## [0.1.0] — 2026-07-21

### Added
- `walkthrough-storyboard` skill: plans and writes schema-1 scenario YAML for
  web-app walkthrough videos — beats, zoom discipline, card copy rules, theming
  (references: scenario schema, storyboard patterns, theming).
- `walkthrough-record` skill: bundled Playwright recorder (`page.screencast`,
  injected cursor/zoom/card/mask overlay engine) that turns a scenario YAML into
  webm + mp4 (H.264 faststart) + gif (two-pass palette) — with strict pre-flight
  scenario validation, fail-closed privacy masks, and atomic exports.
- Bundled demo: the Orbit dashboard app + a 55-second tour scenario
  (`skills/walkthrough-record/assets/demo/`).
- Six theme presets: `indigo`, `paper`, `verdigris`, `atlas`, `evergreen`,
  `brass`.
- Structural design tokens (themes control form, not just color): cursor
  `style` (arrow/dot/halo) + `click` animation (ripple/rings/pulse/none), card
  `layout` (stack/minimal/pill), `padding` scale, backdrop `blur`/`saturate`,
  and `accent: auto` — samples the recorded app's brand color at runtime.
- Five minimal-glassmorph presets built on those tokens: `vellum`, `lucent`,
  `lumen`, `glint`, and `glass` — the flagship blend (Vellum cards + Lucent halo
  cursor, padding 2.0) used by the bundled demo scenario.

### Fixed
- Overlay reset selector carried ID specificity and crushed card padding/margins
  in every theme (`#__shooter-root :where(*)` → `:where(#__shooter-root *)`).
- `docs/setup-prompt.md`: paste-ready goal orchestrating storyboard → record → review.
- Repository scaffolded from the skills template.
