#!/usr/bin/env node
// End-to-end check of the recorder: records two local pages that hold every situation
// that once broke a take, then reads the result back. About 20 seconds; needs setup.sh.
// Run it after a Playwright bump, on an idle machine:  node self-test.mjs
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'shooter test é-'));   // a space and an accent, on purpose
const check = (ok, msg) => { if (!ok) { console.error('FAIL: ' + msg); process.exitCode = 1; } };

// Pure red marks what must never reach a frame. The strict policy would refuse the overlay.
const head = `<!doctype html><meta charset=utf-8>
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'">
<style>body{margin:0;font:16px sans-serif}.secret{background:#f00;color:#f00;padding:10px;display:inline-block}
.app{height:100vh;display:flex;flex-direction:column}main{flex:1;padding:20px}footer{height:50px}</style>`;
writeFileSync(join(dir, 'a.html'), `${head}<div class=app><main id=main></main><footer><button id=foot>Foot</button></footer></div>
<div style="height:1800px"></div><button id=far>Below the fold</button><p id=out></p>
<script>
const say = t => { document.getElementById('out').textContent += t; document.getElementById('log').textContent += t; };
setTimeout(() => {   // client-rendered: nothing exists yet at the load event
  main.innerHTML = '<b id=log></b><p class=secret id=s1>000</p><button id=two>Twice</button> <button id=late>Later</button> <a id=go href="b.html">Next page</a>';
  two.addEventListener('dblclick', () => say(' got-dblclick'));
  late.addEventListener('click', () => setTimeout(() => say(' got-late'), 1200));
}, 500);
foot.addEventListener('click', () => say(innerHeight === 500 && matchMedia('(max-width: 900px)').matches ? ' got-viewport' : ' wrong-viewport'));
far.addEventListener('click', () => say(' got-far'));
</script>`);
writeFileSync(join(dir, 'b.html'), `${head}<h1 id=second>Second page</h1><p class=secret id=s1>000</p><p class=secret id=s2>000</p>
<i style="position:fixed;right:0;bottom:0;width:60px;height:60px;background:#00f"></i>`);   // blue: the corner of the viewport
writeFileSync(join(dir, 'tour.yaml'), `
url: a.html
name: tour 100%d
viewport: { width: 800, height: 500 }
mask: "#s1"
output: { fps: 50, gif: { fps: 10, width: 400 }, frame: true }
steps:
  - dblclick: "#two"
  - assert: { text: "got-dblclick" }
  - click: "#foot"
  - assert: { text: "got-viewport" }
  - click: "#late"
  - assert: { text: "got-late" }
  - scroll: { by: 90 }
  - scroll: { by: -90 }
  - click: "#far"
  - assert: { text: "got-far" }
  - scroll: { to: "#go" }
  - click: "#go"
  - assert: { visible: "#second" }
  - card: { title: "Still here", body: "The overlay survives a page load.", duration: 1.5 }
  - mask: "#s2"
  - goto: b.html
  - wait: 0.5
`);

const probe = (file, entries) => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0',
  '-show_entries', entries, '-of', 'csv=p=0', file]).toString().trim();
try {
  execFileSync(process.execPath, [join(HERE, 'record.mjs'), join(dir, 'tour.yaml'), '--out', dir], { stdio: 'inherit' });
  const out = join(dir, 'tour 100%d');
  check(probe(out + '.webm', 'stream=width,height') === '1600,1000', 'the master is viewport x scale');
  check(probe(out + '.mp4', 'stream=r_frame_rate') === '50/1', 'a framed mp4 keeps output.fps');
  check(probe(out + '.gif', 'stream=r_frame_rate') === '10/1', 'a framed gif keeps gif.fps');

  // #s2 is on screen, unmasked, from the second page until its `mask` step. Red anywhere
  // before or after that is a leak.
  const [w, h] = [400, 250];
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', out + '.webm', '-vf', `scale=${w}:${h}`, '-f', 'rawvideo',
    '-pix_fmt', 'rgb24', '-'], { maxBuffer: 2 ** 31 });
  const red = [];
  for (let f = 0; (f + 1) * w * h * 3 <= raw.length; f++) {
    let n = 0;
    for (let p = f * w * h * 3; p < (f + 1) * w * h * 3; p += 3) if (raw[p] > 180 && raw[p + 1] < 70 && raw[p + 2] < 70) n++;
    red.push(n);
  }
  const corner = raw.subarray(raw.length - (10 * w + 10) * 3);   // ten pixels in from the last frame's corner
  check(corner[2] > 180 && corner[0] < 70, 'the page fills the master: captured at 2x, not at 1x in a corner');
  const shown = red.findIndex(n => n > 20), gone = red.findLastIndex(n => n > 20);
  check(shown >= 0, 'the unmasked marker was never captured: is this machine too busy to record?');
  check(shown < 0 || shown > red.length / 2, `#s1 leaked in frame ${shown} of ${red.length}`);
  check(gone < red.length - 25, '#s2 stayed masked after the next page load');
} catch (e) {
  check(false, e.message);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
if (!process.exitCode) console.error('[self-test] OK');
