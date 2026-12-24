<p align="center">
  <img src="assets/icon.svg" alt="Screenshooter icon" width="96"/>
</p>

# Screenshooter: Walkthrough Videos of Your Web App

**Your coding agent writes a product tour as a script, then records it: smooth cursor, camera zooms, explanation cards, mp4 and GIF.**

[Quick start](#quick-start) · [Skills](#skills) · [How it works](#how-it-works) · [Looks](#pick-a-look) · [Limits](#limits) · [Setup prompt](docs/setup-prompt.md)

[![CI](https://github.com/Paldom/screenshooter/actions/workflows/ci.yml/badge.svg)](https://github.com/Paldom/screenshooter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![skills.sh](https://skills.sh/b/Paldom/screenshooter)](https://skills.sh/Paldom/screenshooter)

![A recorded walkthrough of the bundled Orbit demo app: camera zooms, explanation cards and a smooth scripted cursor, inset on a wallpaper canvas with rounded corners and a soft shadow](docs/assets/orbit-tour.gif)

*14 seconds cut from the bundled [demo tour](skills/walkthrough-record/assets/demo/orbit-tour.yaml). Nobody touched a mouse: cursor, zooms, cards and clicks are lines in that file, and the wallpaper took its violet from the app's own brand colour.*

Two [Agent Skills](https://agentskills.io) for developers who need a tour for a landing page, a README or a release note, and do not want to record it by hand until one take has no mistake in it. The tour is a YAML file in your repo. When the interface changes, you run it again.

## What you get

- 🎬 **An mp4 and a GIF from one take.** H.264 at 2560×1600 by default, up to 60 fps, and a GIF you can trim to one beat for a README.
- 🖱️ **A cursor that looks steered by a person.** Eased, slightly curved moves, click ripples, typed text, pauses where a viewer needs them.
- 🔍 **Zooms and cards that explain.** The camera pushes in on what matters, a spotlight marks it, a short card says why.
- 🎨 **A look that fits your app.** Eleven presets or your own theme file. The accent can be sampled from the app itself.
- 🖼️ **A wallpaper frame.** Rounded corners, a shadow and an optional macOS window header, added at export, so you restyle without a new take.
- 🔒 **Privacy masks.** What you mask is never painted into a frame, and the run stops if a mask matches nothing.

## Quick start

You need Node.js 20 or newer, [ffmpeg](https://ffmpeg.org/download.html), and an agent that reads Agent Skills (Claude Code, Codex, Cursor and others).

```bash
npx skills add Paldom/screenshooter
```

See it work on the bundled demo app first, then ask for your own tour:

```text
/walkthrough-record the bundled Orbit demo
storyboard a 45 second tour of http://localhost:3000: search, then create a task
/walkthrough-record tour.yaml
put the tour on a wallpaper with a mac window header that says Acme
```

The first recording installs two locked npm packages and Playwright's Chromium. You end up with `tour.mp4`, `tour.gif` and `tour.webm`, the unframed master that every later export starts from.

| Other ways to install | Command |
| --- | --- |
| Specific agents | `npx skills add Paldom/screenshooter -a claude-code -a codex` |
| GitHub CLI 2.90 or newer | `gh skill install Paldom/screenshooter` |
| Claude Code plugin | `/plugin marketplace add Paldom/screenshooter`, then `/plugin install screenshooter@screenshooter` |

## Skills

| Skill | Use it when | What you get | Try |
| --- | --- | --- | --- |
| [`walkthrough-storyboard`](skills/walkthrough-storyboard/) | You know what to show, but not the beats, the zooms or the words on the cards | A tour file with a hook, three to six chapters and an ending, built on your app's own selectors, with sensitive fields masked | `/walkthrough-storyboard our invite flow` |
| [`walkthrough-record`](skills/walkthrough-record/) | You have a tour file, want it as a video, or a recording failed or came out too big | mp4, GIF and master, sample frames checked, with the wallpaper frame if you want one | `/walkthrough-record tour.yaml` |

## How it works

1. **[Required]** `/walkthrough-storyboard` walks your app, collects selectors and writes the tour. A few lines of one:

   ```yaml
   url: http://localhost:3000
   theme: glass
   mask: ["[data-testid=user-email]"]
   output: { frame: { background: auto } }
   steps:
     - card: { style: hero, title: "Meet Orbit", duration: 2.2 }
     - zoom: { to: "[data-testid=kpis]", scale: 1.5 }
     - click: "[data-testid=new-task]"
     - assert: { text: "Task created" }
     - zoom: reset
   ```

2. **[Required]** `/walkthrough-record` checks the file before it opens a browser, plays it in Chromium and exports the video. A missing element or a failed `assert` stops the run, so a broken take never passes for a good one.
3. **[Optional]** Ask for a smaller GIF, another wallpaper or a window header. These start from the master and need no new recording.

[docs/setup-prompt.md](docs/setup-prompt.md) has one paste-ready goal that runs all of it, with a check after each step.

## Pick a look

| Preset | Look | Good for |
| --- | --- | --- |
| `glass` | Frosted white cards, halo cursor, accent from your app | Light apps; the demo above |
| `paper` | White cards, dark ink, light cursor | Dark apps |
| `indigo` | Dark cards, calm periwinkle accent | Neutral B2B products |
| `verdigris`, `brass` | Deep green with mint, espresso with gold | Launch videos with some drama |
| `atlas`, `evergreen` | Ivory cards with serif type | An editorial tone |
| `vellum`, `lucent`, `lumen`, `glint` | Quieter relatives of `glass` | Letting the app dominate |

Wallpapers are separate: `auto`, `studio`, `midnight`, `spotlight`, `paper`, or any CSS colour or gradient. All keys are in the [theming reference](skills/walkthrough-storyboard/references/theming.md). No fonts are bundled; presets that name one fall back to a system font.

## Limits

- It records web pages in Chromium. For desktop apps, phones or a live talk, use a screen recorder.
- There is no sound. Add narration or music in an editor.
- Recording runs in real time and needs a machine that is not busy.
- Zooms scale the page itself, so sticky headers grow with it, and a tooltip opened during a zoom can land in the wrong place. Zoom, let it settle, then click.
- Masks cannot reach inside iframes. With any mask set, iframes are covered whole.
- Steps are real clicks in a real session. Record on staging or with a test account.

## Repository structure

```
skills/           # the two skills: SKILL.md, evals/, references/, and the recorder in scripts/
docs/             # setup prompt, authoring guide, eval method, README standard
scripts/          # validator, eval scorer, live-eval harness
skills.sh.json    # groupings for the skills.sh page
.claude/          # hooks and the bundled add-skill / publish-repo skills
.claude-plugin/   # plugin and marketplace manifests
.local/           # gitignored working area
```

Agent instructions are in [AGENTS.md](AGENTS.md). `make check` runs the full gate, and CI runs it on every PR.

## Contributing and support

Contributions are welcome: [CONTRIBUTING.md](CONTRIBUTING.md) has the skill-proposal process and the PR checklist, and the [Code of Conduct](CODE_OF_CONDUCT.md) applies. Questions go to [SUPPORT.md](SUPPORT.md), bugs and proposals to the [issue templates](../../issues/new/choose), security problems privately as [SECURITY.md](SECURITY.md) describes.

## License

[MIT](LICENSE) © 2026 Paldom

<!-- attribution:start -->
---

[![Built with skillskit](https://img.shields.io/badge/built%20with-skillskit-F5A623)](https://github.com/Paldom/skillskit)

Scaffolded with [skillskit](https://github.com/Paldom/skillskit) — eval-first Agent
Skills tooling. This line is yours to delete; nothing checks for it.
<!-- attribution:end -->
