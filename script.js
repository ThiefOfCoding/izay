/* ============================================================================
   ZAY — BEYOND DIMENSIONS                                   script.js
   Plain JavaScript, Canvas 2D and DOM. No WebGL, no libraries, no build step.

   HOW IT IS PUT TOGETHER
   The whole journey is a pure function of one number, Timeline.T, in seconds:
     0.00 silence · 0.40 fractures · 1.20 destruction · 2.20 singularity
     3.20 travel  · 4.50 arrival   · 5.50 Dimension 01, Cyber Reality
     then, for every further dimension: a calm stretch, a crossing, a calm stretch
   Native scrolling scrubs T, a click plays it, scrolling up runs it backwards.
   Because every picture depends only on T (and the clock for ambient motion),
   standing still, reversing and interrupting need no special cases.

   Gravity in the Origin is one law. Matter falls so that a shell at radius r
   moves to (r³ - k)^(1/3), the constant-flux infall toward a point mass, where k
   grows with the singularity. Stars, nebula, rocks and shock fronts share it.

   THE ENGINE, FROM THE OUTSIDE IN
     ZAY_CONFIG.dimensions   what exists, in order (data only)
     Registry                joins that data to drawing code, knows what is locked
     Lifecycle               builds, preloads, cancels and releases dimensions
     Timeline                lays them along the scroll; decides who is in charge
     CROSSINGS               how one dimension turns into the next
     Warp                    direct travel to anywhere
     Orbit                   the instrument on the right
     Living, Pieces, Grains  what the paintings are made of: cloth, glass, dust
     Eclipse, Sound          the ritual, and the music
     App                     one loop: update, render, nothing else asks for frames

   CONTENTS
    1  ZAY_CONFIG              13  Dimension 01, Cyber Reality
    2  Maths and noise         14  Post-processing
    3  Compatibility Manager   15  Registry, Lifecycle, Living artwork
    4  Quality Manager         16  Dimensions 02 to 06
    5  Asset Manager           17  Crossings, Shatter, Burn
    6  Typography Engine       18  Direct travel
    7  Fragmentation Engine    19  Cursor Controller, Sound
    8  Sprites, Idle Director  20  Timeline + Scroll Controller
    9  Backdrop + lensing      21  Interface + Accessibility
   10  Orbital disc, dust      22  Application
   11  Portal field
   12  Portal vectors
   ========================================================================== */
(() => {
'use strict';

/* ============================================================ 1  CONFIG === */
const ZAY_CONFIG = {
  /* The lettering is original vector artwork in index.html (#glyph-z/-a/-y).
     To change the nickname, redraw those outlines as well as this string. */
  nickname: 'zay',

  text: {
    invite: 'Click to enter the unknown.',
    inviteTouch: 'Tap to enter the unknown.',
    loading: 'Gathering matter'
  },

  /* ---- The dimensions, in the order a visitor meets them ----
     This list is the whole map. The navigation engine reads it and builds the
     scroll distance, the instrument on the right, direct travel, loading and
     disposal from it. To add a dimension: add an entry here, then one
     Registry.define('its-id', { build, size, draw, ... }) further down.

     accent     colour of the interface while the visitor is there
     ink        colour of its title         colors   its own light, used by travel
     face       its display type (declared in styles.css)
     rest       the calm stretch: screens of scrolling, and the time it spans
     enter      how reality changes on the way in (see CROSSINGS)
     exit       optional: overrides the next dimension's `enter`
     idle       random events while nobody does anything, seconds [least, most]
     priority   'near' loads one stop ahead, 'late' only when really needed
     detail     particle and shard budget per quality level
     needs      lowest quality level its secondary layers are drawn at
     bloom      how much its light spills, 1 = like the Origin
     quotes     optional: lines that take turns under the title
     art        optional extra pictures of your own, see ART
     alt        what a screen reader is told
     unlock     a locked dimension is absent everywhere until this is met     */
  dimensions: [
    { id: 'origin', no: '00', name: 'The Origin', line: '', accent: '#b9a2ff', ink: '#e9ebf4', resident: true,
      colors: { deep: [10, 6, 28], mid: [139, 72, 255], light: [214, 200, 255] },
      theme: 'a black hole inside a name', rest: { screens: 0, time: 0 }, priority: 'near', art: { layers: [], gallery: [] },
      alt: 'The word zay in dark metal, with a black hole in the eye of the letter a.' },

    { id: 'cyber', no: '01', name: 'Cyber Reality', line: 'You fell through a name and landed in the rain.', bloom: 0.34, accent: '#ff9d57', ink: '#ffe3c2',
      colors: { deep: [9, 18, 22], mid: [214, 110, 52], light: [255, 214, 170] }, face: '600 60px "Stencil Zay"',
      quotes: ['You fell through a name and landed in the rain.', 'Every sign here is selling a memory.', 'Touch the light. It remembers hands.'],
      theme: 'a wet street under a city that never dries', rest: { screens: 1.8, time: 1.8 }, enter: 'portal', priority: 'near', needs: 'low', art: { layers: [], gallery: [] },
      alt: 'A rain-soaked neon street between towers at night. A life-size hologram of a fighter stands in the road and falls apart into particles when touched.' },

    { id: 'anime', no: '02', name: 'The Anime Abyss', line: 'The drop has no floor. Something in it is rising.', bloom: 0.26, accent: '#ff86bd', ink: '#fff0f6',
      colors: { deep: [22, 6, 34], mid: [226, 44, 128], light: [255, 214, 232] }, face: '400 40px "Reggae Zay"',
      quotes: ['The drop has no floor. Something in it is rising.', 'Power is only silence that stopped waiting.', 'Hold on. Then let go.'],
      theme: 'aura and lightning above a bottomless drop', rest: { screens: 1.8, time: 1.8 }, enter: 'corruption', priority: 'near', needs: 'medium',
      idle: { lightning: [4, 12], surge: [9, 24] }, detail: { low: .35, medium: .65, high: 1, ultra: 1.5 }, art: { layers: [], gallery: [] },
      alt: 'A warrior with glowing eyes and moving hair stands in an aura above waterfalls and a giant moon. Touched, the figure bursts into fragments and returns as another.' },

    { id: 'fallen', no: '03', name: 'The Fallen Kingdom', line: 'The bells stopped. The ash did not.', bloom: 0.6, accent: '#d9bd8b', ink: '#efe6d3',
      colors: { deep: [16, 17, 17], mid: [196, 92, 36], light: [238, 214, 176] }, face: '700 40px "Grenze Zay"',
      quotes: ['The bells stopped. The ash did not.', 'Crowns melt first.', 'The dragon does not guard the ruin. It made it.'],
      theme: 'a burning castle and the thing that burnt it', rest: { screens: 1.8, time: 1.8 }, enter: 'ember', priority: 'near', needs: 'medium',
      idle: { dragon: [7, 20], storm: [6, 17], haunt: [11, 26], gust: [6, 18], toll: [8, 22] }, detail: { low: .35, medium: .65, high: 1, ultra: 1.5 }, art: { layers: [], gallery: [] },
      alt: 'A gothic castle burns under an orange moon while dragons cross the sky. A knight in a moving cape watches from the rocks. Embers climb.' },

    { id: 'fractured', no: '04', name: 'The Fractured Universe', line: 'Every piece still remembers the whole.', bloom: 0.45, accent: '#8fe3f5', ink: '#eefaff',
      colors: { deep: [3, 9, 18], mid: [58, 150, 190], light: [214, 246, 255] }, face: '400 40px "Megrim Zay"',
      quotes: ['Every piece still remembers the whole.', 'Break it. It was made to be broken.', 'Scroll slowly. You are the gravity here.'],
      theme: 'a gallery of glass around a broken world', rest: { screens: 3.2, time: 3 }, enter: 'fracture', priority: 'near', needs: 'medium',
      idle: { glint: [2, 7], quake: [11, 30] }, detail: { low: .45, medium: .7, high: 1, ultra: 1.4 }, art: { layers: [], gallery: [] },
      alt: 'A planet is bursting. In front of it floats a gallery of paintings on glass. The nearest one shatters when touched, or when scrolled, and comes back together.' },

    { id: 'soul', no: '05', name: 'The Soul of Zay', line: 'Not every universe deserves to know who I am.', bloom: 0.8, accent: '#d3daf2', ink: '#f4f6ff',
      colors: { deep: [10, 15, 28], mid: [96, 118, 168], light: [232, 238, 255] }, face: 'italic 400 40px "Fanwood Zay"',
      quotes: ['Not every universe deserves to know who I am.', 'Still water keeps the loudest secrets.', 'I was here before the light found me.', 'Some names are places.', 'Be quiet enough and the sky will spell it.'],
      theme: 'still water, one tree, one moon', rest: { screens: 2, time: 2 }, enter: 'gather', priority: 'near', needs: 'medium',
      idle: { drop: [3, 9], star: [5, 16] }, detail: { low: .5, medium: .75, high: 1, ultra: 1.3 }, art: { layers: [], gallery: [] },
      alt: 'A bare tree on a small island in still water, in front of a very large moon. The water answers the pointer with rings. The word zay is written in the sky in stars.' },

    /* Secret. It is not in the page, the instrument or the scroll distance until
       it is unlocked: by visiting every open world, then holding the moon. */
    { id: 'forbidden', no: '06', name: 'The Forbidden Realm', line: 'You were not meant to read this.', bloom: 0.6, accent: '#ff5a5f', ink: '#ffd9d6',
      colors: { deep: [16, 1, 4], mid: [178, 14, 34], light: [255, 150, 140] }, face: '600 60px "Stencil Zay"',
      quotes: ['You were not meant to read this.', 'You held on. Few do.', 'This is the name before it had light.', 'It has been watching since the first click.'],
      theme: 'the name, before it had light', rest: { screens: 1.8, time: 1.8 }, enter: 'rupture', priority: 'late', needs: 'medium',
      idle: { storm: [2, 8], blink: [4, 11], prowl: [8, 20] }, detail: { low: .4, medium: .7, high: 1, ultra: 1.3 }, art: { layers: [], gallery: [] },
      unlock: { visited: ['cyber', 'anime', 'fallen', 'fractured', 'soul'], signals: ['moon-held'] },
      alt: 'The word zay in cracked volcanic glass with fire inside it, floating in pieces in front of a horned shadow with burning eyes. Red lightning, lava and drifting stone.' }
  ],

  /* ---- The secret ---- */
  secret: {
    hold: 3,                                                   // seconds the moon has to be held
    notYet: 'Not yet. There are worlds you have not seen.',    // held before every world was visited
    hint: 'Some doors open only for those who hold on.'        // joins the quotes once the visitor is ready
  },

  /* ---- The Soul of Zay: what it says about you ----
     Edit, add or remove lines freely. {seen} and {all} count the visitor's worlds. */
  profile: {
    open: 'Who is zay',
    lines: [
      ['Name', 'zay'],
      ['Found', 'on xat'],
      ['Address', 'between one world and the next'],
      ['Your trace', '{seen} of {all} worlds walked']
    ],
    end: 'The rest is not missing. It is private.'
  },

  /* ---- Music ----
     Replace the file to change the song, then empty `env`: it holds the loudness
     of this recording, four values a second, and makes the scenes follow it. */
  music: {
    src: './assets/audio/still-water.mp3', title: 'Still Water', volume: .6,
    env: '3432112222332343332222233335555435745adedefca99bbcggffecb987665544466654788badeeffcdecfbbcbba9cffgfedb88679adheedac876677799eccba9865lgceedntjggjiihglnlkgefgghiurjegghfchijnrpmljhkljlmmmliihgdb987544gkhhgehkjggllonigpolkjjkhgfrwmhdcikllffhfgiegiwtpnposqnkhggedeffd99babehhfgkjiffgdbjjehfdhhjjikjlljmomjifeejzqkopqompomjhfdbcefhjjhegmkihcekkghffjkjghhjmiffdefeginlkmmiiedehdifdeeegcellojhfdigikidgcaothgfeglljiillhghijiededegiqplfedkhdgccffnrtlgjjhikkhfddddb98aghiejighgeeddcbcddcachgffeghilkkhcaaakmliedddglhlmhgdblktromkecba865669acdcaacdb88aacabeedecehfgeeb78bbba7bjsnjhbbcgrsnfjhhd98abdbbba754'
  },

  /* ---- Getting around ---- */
  travel: {
    crossing: { duration: 4.2, screens: 2.7 },   // one change of reality: seconds when it plays, screens when scrolled
    warp: 2.5,              // seconds for a direct journey, however far it goes
    restSpeed: 2.4,         // how much faster a journey that plays by itself crosses a calm stretch
    push: .9                // seconds of steady scrolling that carry on through a stop
  },
  /* What stays in memory. The Origin always does. */
  memory: { keep: 3, after: 20 },   // dimensions kept besides those next door, and seconds before an unused one is released

  /* Optional artwork. Leave src empty to keep the procedural version. A missing
     or broken file is ignored and never blocks loading.
     Example: src: './assets/backgrounds/origin.webp' */
  artwork: {
    originBackdrop: { src: '' },   // replaces the generated nebula, 2048 x 1152
    citySky:        { src: '' }    // replaces the generated city sky, 2048 x 1152
  },

  /* 1 = as designed. Lower is calmer. 0 switches the effect off. */
  intensity: { shake: 1, lensing: 1, chroma: 1, bloom: 1, grain: 1, parallax: 1 },

  portal: {
    duration: 5.5,          // seconds, matches the choreography above
    returnSpeed: 1.55,      // time reversal runs a little faster than the fall
    scrollLength: 3.4       // screens of native scrolling that cover the portal
  },

  /* Presentation mode: the portal plays, waits and returns by itself, for a
     screen nobody can touch. Off by default, so the opening universe waits for
     its visitor for as long as they like. Turn on here or with ?presentation=on */
  presentation: { enabled: false, after: 40, hold: 16 },

  /* What the Origin does while it is left alone. Each event waits a random time
     between the two values, in seconds, so no loop ever becomes visible. */
  idle: {
    pulse:     [10, 27],     // the eye of the "a" clenches and releases a gravitational wave
    sweep:     [6, 19],      // light crosses the metal
    meteor:    [17, 58],     // a distant shooting star, bent by the mass of the name
    discharge: [24, 75],     // a spark between two fractures
    drifter:   [26, 80],     // a dark fragment passes close to the lens, out of focus
    flare:     [38, 115],    // something far away lights a cloud from inside
    rate: 1                  // 2 = twice as often, 0 = never
  },

  quality: {                // auto picks a row, then adapts while running
    low:    { dpr: 1,    stars: 260,  disc: 900,  dust: 90,  debris: 7,  shards: 150, field: 224, rings: 0,  streaks: 130, relief: .55, bloom: false, rays: false, tendrils: 5,  strips: 6, mid: 0, deep: false, refract: 0, farStars: 0 },
    medium: { dpr: 1,    stars: 480,  disc: 2000, dust: 170, debris: 11, shards: 280, field: 336, rings: 14, streaks: 240, relief: .8,  bloom: true,  rays: true,  tendrils: 7,  strips: 4, mid: 1, deep: false, refract: 4, farStars: 1600 },
    high:   { dpr: 1.5,  stars: 820,  disc: 3600, dust: 280, debris: 16, shards: 480, field: 480, rings: 24, streaks: 380, relief: 1,   bloom: true,  rays: true,  tendrils: 10, strips: 3, mid: 2, deep: true,  refract: 6, farStars: 2600 },
    ultra:  { dpr: 2,    stars: 1300, disc: 6200, dust: 440, debris: 22, shards: 820, field: 640, rings: 34, streaks: 600, relief: 1.25, bloom: true, rays: true,  tendrils: 13, strips: 2, mid: 2, deep: true,  refract: 9, farStars: 3600 }
  }
};

/* ---- The paintings ----
   Where things are inside each picture, as parts of its width and height.
   sway: soft patches that move: [x, y, reach x, reach y, how far x, how far y, phase, turns] */
const GALLERY = ['art-samurai', 'art-mech', 'art-witch', 'art-boss', 'art-ronin', 'art-runner', 'art-dragon', 'art-eye', 'art-gate'];
const CAST = {
  storm:  { src: 'anime-storm', col: [150, 60, 255], eye: [208, 130, 255], eyes: [[.474, .2, .8], [.54, .194, .8]], hand: [.14, .6], sway: [[.47, .08, .15, .09, .008, .006, 0], [.2, .84, .3, .2, .016, .008, 1], [.86, .8, .3, .22, .016, .008, 3], [.62, .9, .22, .14, .01, .004, 2]] },
  frost:  { src: 'anime-frost', col: [50, 120, 255], eye: [120, 220, 255], eyes: [[.46, .207, 1], [.543, .19, 1]], hand: [.09, .41], sway: [[.2, .25, .27, .16, .02, .014, 0], [.82, .2, .3, .17, .02, .014, 2], [.84, .42, .22, .22, .014, .01, 4], [.5, .88, .55, .2, .01, .004, 1], [.16, .6, .14, .16, .008, .005, 3]] },
  ember:  { src: 'anime-ember', col: [235, 30, 40], eye: [255, 110, 60], eyes: [[.452, .251, 1.1], [.524, .247, 1.1]], hand: [.07, .66], sway: [[.47, .1, .14, .11, .007, .006, 0], [.86, .22, .17, .15, .016, .012, 2], [.5, .9, .5, .17, .01, .004, 1], [.15, .72, .2, .2, .012, .014, 3], [.76, .68, .16, .14, .01, .014, 5]] },
  blade:  { src: 'anime-blade', col: [120, 40, 230], eye: [206, 130, 255], eyes: [[.402, .163, .5]], hand: [.86, .5], sway: [[.44, .13, .13, .09, .008, .005, 0], [.78, .72, .36, .28, .018, .008, 1], [.2, .76, .26, .22, .016, .008, 3], [.68, .4, .2, .16, .008, .004, 2], [.86, .5, .14, .12, .012, .014, 4]] },
  dragon: { face: -1, mouth: [.247, .693], sway: [[.87, .7, .16, .24, .018, .016, 0], [.05, .3, .1, .14, .008, .02, 1], [.9, .3, .14, .2, .01, .02, 2]] },
  knight: { sway: [[.2, .58, .3, .22, .022, .012, 0], [.12, .7, .16, .1, .016, .01, 2], [.84, .48, .24, .12, .02, .016, 3]] },
  wraith: { eyes: [[.4935, .2536], [.527, .2536]] },
  king:   { eyes: [[.4855, .2464], [.519, .2464]] },
  beast:  { eyes: [[.172, .196]], sway: [[.87, .28, .1, .16, .02, .012, 0], [.45, .12, .22, .12, .006, .01, 2]] }
};
/* the light at the heart of the broken planet, in world units: x, y, size */
const CORE = { fractured: [82, -5, 170] };
/* where the ground burns: x, y, width, height, strength */
const FIRES = { forbidden: [[-720, 315, 170, 210, .8], [-600, 325, 120, 130, .6], [545, 262, 130, 200, .75], [640, 258, 150, 150, .6], [835, 255, 140, 190, .65], [60, 238, 110, 90, .45]] };

/* ================================================== 2  MATHS AND NOISE === */
const TAU = Math.PI * 2;
const { abs, min, max, sin, cos, sqrt, floor, ceil, exp, pow, atan2, hypot, round } = Math;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOut = (t, p = 3) => 1 - pow(1 - clamp(t), p);
/* Frame-rate independent approach: same feel at 60, 144 and 180 Hz. */
const approach = (cur, target, rate, dt) => target + (cur - target) * exp(-rate * dt);
const rng = seed => () => {                                   // mulberry32
  seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};

/* Tileable gradient noise. Masks are (power of two - 1) and set the period. */
const Noise = (() => {
  const r = rng(90210), perm = new Uint8Array(512), gx = new Float32Array(256), gy = new Float32Array(256);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  for (let i = 0; i < 256; i++) { const a = i / 256 * TAU; gx[i] = cos(a); gy[i] = sin(a); }
  const at = (x, y, mx = 255, my = 255) => {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const x0 = xi & mx, x1 = xi + 1 & mx, y0 = yi & my, y1 = yi + 1 & my;
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const a = perm[perm[x0] + y0], b = perm[perm[x1] + y0], c = perm[perm[x0] + y1], d = perm[perm[x1] + y1];
    const n0 = gx[a] * fx + gy[a] * fy, n1 = gx[b] * (fx - 1) + gy[b] * fy;
    const n2 = gx[c] * fx + gy[c] * (fy - 1), n3 = gx[d] * (fx - 1) + gy[d] * (fy - 1);
    const t = n0 + (n1 - n0) * u;
    return (t + (n2 + (n3 - n2) * u - t) * v) * 1.5;           // roughly -1..1
  };
  const fbm = (x, y, oct, mx = 255, my = 255) => {
    let s = 0, a = .5;
    for (let i = 0; i < oct; i++) { s += a * at(x, y, mx, my); x *= 2; y *= 2; mx = mx * 2 + 1 & 255; my = my * 2 + 1 & 255; a *= .5; }
    return s;
  };
  return { at, fbm };
})();

const makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = max(1, round(w)); c.height = max(1, round(h)); return c; };
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

/* ========================================== 3  COMPATIBILITY MANAGER ===== */
/* Tests what the frame can actually do. Being inside an iframe is reported
   but never used to decide anything, and the parent page is never touched. */
const Compat = {
  test() {
    const mq = q => { try { return !!window.matchMedia && matchMedia(q).matches; } catch (e) { return false; } };
    let canvas = false;
    try {                                                      // also proves pixels can be read back
      const c = makeCanvas(2, 2), g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, 2, 2);
      canvas = g.getImageData(0, 0, 1, 1).data[0] === 255 && typeof Path2D === 'function';
    } catch (e) { canvas = false; }
    let framed = true;
    try { framed = window.self !== window.top; } catch (e) { framed = true; }
    this.canvas = canvas;
    this.fine = mq('(pointer:fine)') && mq('(hover:hover)');
    this.reduced = mq('(prefers-reduced-motion:reduce)');
    this.pointer = 'PointerEvent' in window;
    this.framed = framed;
    this.cores = navigator.hardwareConcurrency || 2;
    return this;
  },
  /* Storage is often blocked in third-party frames, so settings degrade to memory. */
  load(k) { try { return localStorage.getItem('zay.' + k); } catch (e) { return null; } },
  save(k, v) { try { localStorage.setItem('zay.' + k, v); } catch (e) { /* memory only */ } }
};

/* ================================================ 4  QUALITY MANAGER ===== */
const Quality = {
  order: ['low', 'medium', 'high', 'ultra'],
  choice: 'auto', tier: 'medium', density: 1, q: null,
  ema: 16, slow: 0, fast: 0, dropped: false, wait: 8,
  /* `score` is megapixels of real noise work per second, measured while loading. */
  pick(score, area) {
    if (this.choice !== 'auto') { this.tier = this.choice; }
    else {
      let i = score > 9 ? 2 : score > 3.6 ? 1 : 0;
      if (Compat.cores >= 12 && score > 9 && Compat.fine) i = 3;
      if (Compat.cores <= 4) i = min(i, 1);
      if (!Compat.fine) i = min(i, 1);
      if (area > 3.2e6) i = min(i, 2);
      this.tier = this.order[i];
    }
    this.set(this.tier);
  },
  set(t) { this.tier = t; this.q = ZAY_CONFIG.quality[t]; this.slow = this.fast = 0; this.density = 1; },
  /* Cheap relief first (fewer particles), then a lower tier once it is safe. */
  sample(dt, workMs, calm) {
    const ms = min(dt * 1000, 120);
    this.ema += (ms - this.ema) * .06;
    if (this.choice !== 'auto') return false;
    this.slow = this.ema > 21 ? this.slow + dt : max(0, this.slow - dt * 2);
    this.fast = this.ema < 17.4 && workMs < 5 ? this.fast + dt : 0;
    if (this.slow > 1.1 && this.density > .45) { this.density = max(.4, this.density - .2); this.slow = .4; }
    /* A heavy crossing may thin the particles for a while. They come back after a
       smooth stretch, and each time that turns out too early the wait doubles. */
    this.good = this.ema < 17.4 && workMs < 8 ? (this.good || 0) + dt : 0; if (this.density < 1 && this.good > this.wait) { this.density = min(1, this.density + .2); this.good = 0; this.wait = min(120, this.wait * 1.6); }
    const i = this.order.indexOf(this.tier);
    if (calm && this.slow > 2 && i > 0) { this.dropped = true; this.set(this.order[i - 1]); return true; }
    if (calm && this.fast > 7 && !this.dropped && i < (Compat.fine ? 3 : 1)) { this.set(this.order[i + 1]); this.dropped = i + 1 >= 3; return true; }
    return false;
  }
};

/* ================================================== 5  ASSET MANAGER ===== */
/* Every unit of progress is finished work: rows of nebula, light maps, fonts.
   Work is sliced so the page stays responsive while the universe forms. */
const Assets = {
  done: 0, total: 0, onProgress: null, images: {}, _t: 0,
  expect(n) { this.total += n; },
  tick(n) { this.done += n; if (this.onProgress) this.onProgress(min(1, this.done / this.total)); },
  async breathe() {
    if (performance.now() - this._t > 14) { await new Promise(r => setTimeout(r, 0)); this._t = performance.now(); }
  },
  image(key, src) {
    return new Promise(res => {
      if (!src) return res(null);
      const im = new Image(), end = v => { clearTimeout(t); this.images[key] = v; res(v); };
      const t = setTimeout(() => end(null), 40000); let plain = false;
      /* asked for with CORS first, so that its pixels may be read in a sandboxed frame;
         if the host does not allow that, the picture itself is still worth having */
      im.onload = () => { if (im.decode) im.decode().then(() => end(im), () => end(im)); else end(im); };
      im.onerror = () => { if (plain || /^data:/.test(src)) { end(null); return; } plain = true; im.removeAttribute('crossorigin'); im.src = src; };
      if (!/^data:/.test(src)) im.crossOrigin = 'anonymous'; im.src = src;
    });
  },
  async fonts() {
    if (!document.fonts || !document.fonts.load) return;
    const wait = new Promise(r => setTimeout(r, 3500));
    try { await Promise.race([Promise.all([document.fonts.load('400 16px "Jura Zay"'), document.fonts.load('600 60px "Stencil Zay"')]), wait]); } catch (e) { /* fallback fonts */ }
  }
};

/* ============================================== 6  TYPOGRAPHY ENGINE ===== */
/* Name space: 1240 x 585 units, taken straight from the SVG outlines.
   Each letter is turned into a relief. The distance from every pixel to the
   outline becomes height, height becomes surface normals, and the normals are
   lit once from eight directions. At run time any light angle is a weighted
   sum of those eight images, so real relighting costs only a few drawImages. */
const NAME = { w: 1240, h: 585, cx: 600, cy: 200, eye: 110 };   // cx,cy = the eye of the "a"
const LIGHTS = 8;

const Type = {
  letters: [], scale: 1, mask: null,
  boxes: { z: [-14, 0, 366, 400], a: [400, -16, 804, 400], y: [36, 0, 1240, 585] },
  /* boxes used for cursor distance: the bodies, without the long tail of the y */
  bodies: { z: [0, 0, 366, 400], a: [400, 0, 804, 400], y: [836, 0, 1240, 440] },

  async build(scale) {
    this.scale = scale;
    this.letters = [];
    for (const id of ['z', 'a', 'y']) {
      const d = document.getElementById('glyph-' + id).getAttribute('d');
      const L = { id, path: new Path2D(d), box: this.boxes[id], body: this.bodies[id], x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, energy: 0 };
      const b = L.body; L.cx = (b[0] + b[2]) / 2; L.cy = (b[1] + b[3]) / 2;
      await this.relief(L, scale);
      this.letters.push(L);
    }
    this.buildMask();
  },

  /* 1-bit lookup of the whole word at 1/2 resolution, for the fracture engine */
  buildMask() {
    const w = 640, h = 300, c = makeCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
    g.setTransform(.5, 0, 0, .5, 10, 10);
    this.letters.forEach(L => g.fill(L.path));
    const px = g.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h);
    for (let i = 0; i < m.length; i++) m[i] = px[i * 4 + 3] > 110 ? 1 : 0;
    this.mask = (x, y) => { const X = x * .5 + 10 | 0, Y = y * .5 + 10 | 0; return X >= 0 && Y >= 0 && X < w && Y < h ? m[Y * w + X] : 0; };
  },

  async relief(L, s) {
    const pad = 8, [x0, y0, x1, y1] = L.box;
    const w = ceil((x1 - x0) * s) + pad * 2, h = ceil((y1 - y0) * s) + pad * 2, n = w * h;
    L.ox = x0 - pad / s; L.oy = y0 - pad / s; L.w = w / s; L.h = h / s;
    const mc = makeCanvas(w, h), mg = mc.getContext('2d', { willReadFrequently: true });
    mg.setTransform(s, 0, 0, s, pad - x0 * s, pad - y0 * s); mg.fillStyle = '#fff'; mg.fill(L.path);
    const src = mg.getImageData(0, 0, w, h).data, alpha = new Uint8ClampedArray(n);
    for (let i = 0; i < n; i++) alpha[i] = src[i * 4 + 3];
    const dist = distanceField(alpha, w, h);
    Assets.tick(3); await Assets.breathe();

    /* Chisel profile: the two bevels of each stroke meet in a ridge, like a blade. */
    const ridge = 46 * s, height = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = min(1, dist[i] / ridge); height[i] = (1 - pow(1 - t, 1.35)) * ridge * .74; }
    boxBlur(height, w, h, max(1, round(1.4 * s)));
    /* Hammered pits and drawn scratches, so light breaks up as it travels. */
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (!alpha[i]) continue;
      const X = (x / s + x0), Y = (y / s + y0);
      height[i] += Noise.fbm(X * .012, Y * .012, 2) * 9 * s + Noise.fbm(X * .045, Y * .045, 3) * 2.2 * s + Noise.at(X * .02 + Y * .05, Y * .42 - X * .16) * .5 * s;
    }
    Assets.tick(3); await Assets.breathe();

    const nx = new Float32Array(n), ny = new Float32Array(n), nz = new Float32Array(n);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x; if (!alpha[i]) continue;
      const dx = (height[i - 1] - height[i + 1]) * .5, dy = (height[i - w] - height[i + w]) * .5, l = 1 / sqrt(dx * dx + dy * dy + 1);
      nx[i] = dx * l; ny[i] = dy * l; nz[i] = l;
    }
    const sprite = fn => {
      const c = makeCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
      for (let i = 0, k = 0; i < n; i++, k += 4) if (alpha[i]) fn(i, d, k);
      g.putImageData(im, 0, 0); return c;
    };
    /* Base: near-black obsidian that keeps a trace of blue in its lower faces */
    L.base = sprite((i, d, k) => {
      const v = 7 + 15 * nz[i] + 12 * max(0, -ny[i]) + Noise.at((i % w) / s * .09, (i / w | 0) / s * .09) * 3;
      d[k] = v * .92; d[k + 1] = v * .94; d[k + 2] = v * 1.24 + 2; d[k + 3] = alpha[i];
    });
    L.light = [];
    for (let a = 0; a < LIGHTS; a++) {
      const ph = a / LIGHTS * TAU, el = .62, gx = cos(ph) * cos(el), gy = sin(ph) * cos(el), gz = sin(el);
      L.light.push(sprite((i, d, k) => {
        /* a lamp at a finite distance, so brightness falls off along every facet */
        let lx = gx - ((i % w) / s - L.w / 2) / 620, ly = gy - ((i / w | 0) / s - L.h / 2) / 620, lz = gz; const ll = 1 / sqrt(lx * lx + ly * ly + lz * lz); lx *= ll; ly *= ll; lz *= ll;
        const hl = 1 / sqrt(lx * lx + ly * ly + (lz + 1) * (lz + 1)), hx = lx * hl, hy = ly * hl, hz = (lz + 1) * hl;
        const dif = max(0, nx[i] * lx + ny[i] * ly + nz[i] * lz), sp = max(0, nx[i] * hx + ny[i] * hy + nz[i] * hz);
        const lo = max(0, dif - .5), p2 = sp * sp, p8 = p2 * p2 * p2 * p2, p32 = p8 * p8 * p8 * p8;
        d[k] = 214; d[k + 1] = 222; d[k + 2] = 244;
        d[k + 3] = min(255, (lo * lo * .5 + p8 * p2 * p2 * .1 + p32 * p32 * .62) * 255) * alpha[i] / 255;
      }));
      Assets.tick(1); await Assets.breathe();
    }
    /* Gloss: where a reflection of the surrounding space may appear */
    L.gloss = sprite((i, d, k) => { d[k] = d[k + 1] = d[k + 2] = 255; d[k + 3] = alpha[i] * clamp(.12 + .8 * (1 - nz[i]) + .5 * max(0, -ny[i])); });
    const edge = (r, g2, b, wd, k0) => sprite((i, d, k) => { const t = dist[i] / (wd * s); d[k] = r; d[k + 1] = g2; d[k + 2] = b; d[k + 3] = alpha[i] * k0 * exp(-t * t); });
    L.rimR = edge(255, 40, 84, 2.2, .9);
    L.rimC = edge(70, 226, 255, 2.2, .9);
    L.rim = edge(214, 206, 255, 3, 1);
    Assets.tick(2); await Assets.breathe();
  }
};

/* Exact Euclidean distance to the outside (Felzenszwalb and Huttenlocher). */
function distanceField(alpha, w, h) {
  const INF = 1e9, n = w * h, f = new Float32Array(n), m = max(w, h);
  for (let i = 0; i < n; i++) f[i] = alpha[i] > 127 ? INF : 0;
  const v = new Int32Array(m), z = new Float32Array(m + 1), d = new Float32Array(m), o = new Float32Array(m);
  const pass = (start, step, len) => {
    for (let i = 0; i < len; i++) d[i] = f[start + i * step];
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < len; q++) {
      let s;
      do { const r = v[k]; s = (d[q] + q * q - d[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k]; o[q] = (q - r) * (q - r) + d[r]; }
    for (let i = 0; i < len; i++) f[start + i * step] = o[i];
  };
  for (let x = 0; x < w; x++) pass(x, w, h);
  for (let y = 0; y < h; y++) pass(y * w, 1, w);
  for (let i = 0; i < n; i++) f[i] = f[i] > 0 ? max(0, sqrt(f[i]) - .5) : 0;
  return f;
}
function boxBlur(a, w, h, r) {
  const t = new Float32Array(a.length), k = 1 / (r * 2 + 1);
  for (let p = 0; p < 2; p++) {
    for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += a[o + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { t[o + x] = s * k; s += a[o + min(w - 1, x + r + 1)] - a[o + max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s * k; s += t[min(h - 1, y + r + 1) * w + x] - t[max(0, y - r) * w + x]; } }
  }
}

/* ============================================ 7  FRAGMENTATION ENGINE ==== */
/* A Voronoi diagram over the word gives both the cracks and the fragments:
   the lines that glow in phase 2 are exactly the lines it breaks along in
   phase 3. Each fragment is cut once from the finished lettering into an atlas,
   so it always carries its own piece of the original surface. */
const Fracture = {
  shards: [], edges: [], atlas: null, hot: null, glint: null, seed: 7,

  build(count, seed) {
    this.seed = seed;
    const r = rng(seed), mask = Type.mask, sites = [];
    /* Uneven density: small splinters round a few weak points, plates elsewhere. */
    const weak = Array.from({ length: 7 }, () => { let x, y, k = 0; do { x = r() * NAME.w; y = r() * NAME.h; } while (!mask(x, y) && ++k < 400); return [x, y]; });
    const base = sqrt(205000 / count);                          // about the lettering area in units
    for (let tries = 0; sites.length < count && tries < count * 60; tries++) {
      const x = r() * (NAME.w + 20) - 14, y = r() * (NAME.h + 16) - 16;
      if (!mask(x, y)) continue;
      let near = 1e9; for (const w of weak) near = min(near, hypot(x - w[0], y - w[1]));
      const gap = base * lerp(.42, 1.02, smooth(10, 210, near)) * (tries > count * 40 ? .5 : 1);
      let ok = true; for (let i = 0; i < sites.length; i++) { const dx = sites[i][0] - x, dy = sites[i][1] - y; if (dx * dx + dy * dy < gap * gap) { ok = false; break; } }
      if (ok) sites.push([x, y]);
    }
    const n = sites.length, R = 118, edges = new Map(), cells = [];
    for (let i = 0; i < n; i++) {
      const [sx, sy] = sites[i];
      let poly = [[sx - R, sy - R, -1], [sx + R, sy - R, -1], [sx + R, sy + R, -1], [sx - R, sy + R, -1]];   // [x, y, neighbour across the edge that starts here]
      const near = [];
      for (let j = 0; j < n; j++) if (j !== i) { const dx = sites[j][0] - sx, dy = sites[j][1] - sy, d = dx * dx + dy * dy; if (d < 4 * R * R) near.push([d, j]); }
      near.sort((a, b) => a[0] - b[0]);
      for (const [d, j] of near) {
        let far = 0; for (const p of poly) far = max(far, (p[0] - sx) ** 2 + (p[1] - sy) ** 2);
        if (d > far * 4) break;                                 // no later neighbour can cut this cell
        poly = clipHalf(poly, sites[j][0] - sx, sites[j][1] - sy, (sites[j][0] + sx) / 2, (sites[j][1] + sy) / 2, j);
        if (poly.length < 3) break;
      }
      if (poly.length < 3) continue;
      const out = [];
      for (let k = 0; k < poly.length; k++) {
        const a = poly[k], b = poly[(k + 1) % poly.length], j = a[2];
        const line = jag(a, b, i, j, seed);
        for (let q = 0; q < line.length - 1; q++) out.push(line[q]);
        if (j > i) edges.set(i * 4096 + j, line);
      }
      cells.push({ i, sx, sy, poly: out });
    }
    this.buildEdges(edges, r);
    this.cut(cells, r);
  },

  buildEdges(map, r) {
    this.edges = [];
    const verts = new Map(), vid = p => { const k = round(p[0] * 2) + ',' + round(p[1] * 2); let v = verts.get(k); if (v === undefined) { v = verts.size; verts.set(k, v); } return v; };
    const seeds = [[r() * 340, 200 + r() * 180], [430 + r() * 80, 250 + r() * 100], [960 + r() * 120, 120 + r() * 240]];
    for (const line of map.values()) {
      const a = line[0], b = line[line.length - 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      const inside = Type.mask(mx, my) || Type.mask(lerp(a[0], b[0], .2), lerp(a[1], b[1], .2)) || Type.mask(lerp(a[0], b[0], .8), lerp(a[1], b[1], .8));
      let len = 0; for (let k = 1; k < line.length; k++) len += hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]);
      let near = 1e9; for (const s of seeds) near = min(near, hypot(mx - s[0], my - s[1]));
      this.edges.push({ flow: 0, line, a: vid(a), b: vid(b), mx, my, len, inside: !!inside, w: .6 + r() * 1.1, rest: smooth(105, 20, near) * (r() < .62 ? 1 : 0), ph: near * .03, heat: 0, t0: 0, t1: 1, flip: false, letter: this.letterAt(mx, my) });
    }
    this.vcount = verts.size;
    this.adj = Array.from({ length: verts.size }, () => []);
    this.edges.forEach((e, i) => { this.adj[e.a].push(i); this.adj[e.b].push(i); });
  },
  letterAt(x, y) { return y > 440 || x > 820 ? 2 : x > 383 ? 1 : 0; },

  /* Crack timing: shortest path through the fracture network from the impact. */
  propagate(ix, iy) {
    const D = new Float64Array(this.vcount).fill(Infinity), from = new Int32Array(this.vcount).fill(-1), order = [], heap = [];
    let start = 0, best = 1e9;
    for (const e of this.edges) if (e.inside) { const p = e.line[0], d = hypot(p[0] - ix, p[1] - iy); if (d < best) { best = d; start = e.a; } }
    const push = (d, v) => { let i = heap.push([d, v]) - 1; while (i) { const p = i - 1 >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pull = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
    D[start] = 0; push(0, start);
    while (heap.length) {
      const [d, v] = pull(); if (d > D[v]) continue; order.push(v);
      for (const k of this.adj[v]) { const e = this.edges[k], o = e.a === v ? e.b : e.a, nd = d + e.len / e.w * (e.inside ? 1 : .55); if (nd < D[o]) { D[o] = nd; from[o] = k; push(nd, o); } }
    }
    /* Count how much of the network each crack feeds, like water in a river delta.
       Trunks carry the most and glow widest, the last capillaries stay hairline. */
    const load = new Float64Array(this.vcount).fill(1); for (const e of this.edges) e.flow = 0;
    for (let i = order.length - 1; i > 0; i--) { const v = order[i], e = this.edges[from[v]]; if (!e) continue; e.flow = load[v]; load[e.a === v ? e.b : e.a] += load[v]; }
    const top = Math.log(order.length + 2); for (const e of this.edges) e.flow = e.flow ? pow(Math.log(1 + e.flow) / top, 1.5) : 0;
    let far = 1; for (const d of D) if (d < 1e8) far = max(far, d);
    for (const e of this.edges) {
      const da = min(D[e.a], far) / far, db = min(D[e.b], far) / far;
      e.flip = db < da; const s = pow(min(da, db), .8);
      e.t0 = .4 + s * .56 + (e.flow > .08 ? 0 : .2); e.t1 = e.t0 + .09;
    }
    for (const s of this.shards) { const d = hypot(s.cx - ix, s.cy - iy); s.birth = 1.2 + pow(d / 1250, .8) * .42 + s.r1 * .07; const l = max(30, d), k = (170 + 1500 * s.r2 * s.r2 + (s.vz < -1100 ? 500 : 0)) * (1 - .35 * smooth(0, 900, d)); s.vx = (s.cx - ix) / l * k + (s.r3 - .5) * 420; s.vy = (s.cy - iy) / l * k * .9 + (s.r4 - .5) * 420 - 60; }
  },

  /* Slice the lit lettering into three atlases: surface, hot edge, glint. */
  cut(cells, r) {
    const s = Type.scale, pad = 3, items = [];
    for (const c of cells) {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of c.poly) { x0 = min(x0, p[0]); y0 = min(y0, p[1]); x1 = max(x1, p[0]); y1 = max(y1, p[1]); }
      /* shrink to the part that is actually metal */
      let mx0 = 1e9, my0 = 1e9, mx1 = -1e9, my1 = -1e9, area = 0, sx = 0, sy = 0; const st = max(2, (x1 - x0) / 26);
      for (let y = y0; y <= y1; y += st) for (let x = x0; x <= x1; x += st) if (Type.mask(x, y) && inPoly(c.poly, x, y)) { area++; sx += x; sy += y; mx0 = min(mx0, x); my0 = min(my0, y); mx1 = max(mx1, x); my1 = max(my1, y); }
      if (area < 2) continue;
      const g = st + 2; x0 = max(x0, mx0 - g); y0 = max(y0, my0 - g); x1 = min(x1, mx1 + g); y1 = min(y1, my1 + g);
      items.push({ poly: c.poly, x0, y0, w: ceil((x1 - x0) * s) + pad * 2, h: ceil((y1 - y0) * s) + pad * 2, cx: sx / area, cy: sy / area, area: area * st * st });
    }
    items.sort((a, b) => b.h - a.h);
    let W = 1024, H = 0, x = 0, y = 0, row = 0;
    const total = items.reduce((t, i) => t + i.w * i.h, 0); while (W * W < total * 1.18) W += 256;
    for (const i of items) { if (x + i.w > W) { x = 0; y += row; row = 0; } i.u = x; i.v = y; x += i.w; row = max(row, i.h); }
    H = y + row;
    const snap = makeCanvas((NAME.w + 40) * s, (NAME.h + 40) * s), sg = snap.getContext('2d');
    sg.setTransform(s, 0, 0, s, 20 * s, 20 * s);
    for (const L of Type.letters) {
      sg.drawImage(L.base, L.ox, L.oy, L.w, L.h);
      sg.globalCompositeOperation = 'lighter';
      const wt = lightWeights(-2.1);
      for (let a = 0; a < LIGHTS; a++) if (wt[a] > .02) { sg.globalAlpha = wt[a]; sg.drawImage(L.light[a], L.ox, L.oy, L.w, L.h); }
      sg.globalAlpha = 1; sg.globalCompositeOperation = 'source-over';
    }
    this.atlas = makeCanvas(W, H); this.hot = makeCanvas(W, H); this.glint = makeCanvas(W, H);
    const ag = this.atlas.getContext('2d'), hg = this.hot.getContext('2d'), gg = this.glint.getContext('2d');
    this.shards = items.map(i => {
      const path = g => { g.beginPath(); i.poly.forEach((p, k) => { const X = i.u + pad + (p[0] - i.x0) * s, Y = i.v + pad + (p[1] - i.y0) * s; k ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
      const X = i.u + pad - (i.x0 + 20) * s, Y = i.v + pad - (i.y0 + 20) * s;
      for (const g of [ag, hg, gg]) { g.save(); g.beginPath(); g.rect(i.u, i.v, i.w, i.h); g.clip(); path(g); }
      /* a hair of overlap keeps the unbroken word seamless before it bursts */
      ag.clip(); ag.drawImage(snap, X, Y); ag.restore();
      hg.clip(); hg.lineJoin = 'round';
      for (const [w, c] of [[9 * s, 'rgba(110,50,255,.35)'], [4.5 * s, 'rgba(170,120,255,.6)'], [1.7 * s, 'rgba(240,236,255,1)']]) { hg.lineWidth = w; hg.strokeStyle = c; hg.stroke(); }
      hg.globalCompositeOperation = 'destination-in'; hg.drawImage(snap, X, Y); hg.restore();
      gg.clip(); const lg = gg.createLinearGradient(i.u, i.v, i.u + i.w, i.v + i.h); lg.addColorStop(0, 'rgba(236,240,255,.95)'); lg.addColorStop(.45, 'rgba(150,170,220,.35)'); lg.addColorStop(1, 'rgba(230,214,255,.7)');
      gg.fillStyle = lg; gg.fillRect(i.u, i.v, i.w, i.h); gg.globalCompositeOperation = 'destination-in'; gg.drawImage(snap, X, Y); gg.restore();
      return {
        u: i.u, v: i.v, w: i.w, h: i.h, cx: i.cx, cy: i.cy, area: i.area,
        px: (i.cx - i.x0) * s + pad, py: (i.cy - i.y0) * s + pad,       // pivot inside the atlas cell
        r1: r(), r2: r(), r3: r(), r4: r(), birth: 1.2, vx: 0, vy: 0,
        vz: r() < .1 ? -1500 - r() * 1900 : (r() - .5) * 1700, wx: (r() - .5) * 15, wy: (r() - .5) * 15, wz: (r() - .5) * 9,
        letter: this.letterAt(i.cx, i.cy), z: 0
      };
    });
  }
};
const lightW = new Float32Array(LIGHTS);
function lightWeights(ph, k = 1, add = false) {
  for (let a = 0; a < LIGHTS; a++) { const c = max(0, cos(a / LIGHTS * TAU - ph)); lightW[a] = (add ? lightW[a] : 0) + c * c * c * k * .72; }
  return lightW;
}
function clipHalf(poly, nx, ny, mx, my, j) {                      // keep the side of the bisector that holds the site
  const out = [], n = poly.length;
  for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n], da = (a[0] - mx) * nx + (a[1] - my) * ny, db = (b[0] - mx) * nx + (b[1] - my) * ny;
    if (da <= 0) out.push(a);
    if ((da <= 0) !== (db <= 0)) { const t = da / (da - db); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), da <= 0 ? j : a[2]]); }
  }
  return out;
}
/* Break a straight Voronoi edge into a jagged one. Both neighbours must get the
   identical line, so it is always generated from the lower index's side. */
function jag(a, b, i, j, seed) {
  const L = hypot(b[0] - a[0], b[1] - a[1]);
  if (j < 0 || L < 9) return [[a[0], a[1]], [b[0], b[1]]];
  const fwd = a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]), p = fwd ? a : b, q = fwd ? b : a;
  const r = rng(min(i, j) * 7919 + max(i, j) * 104729 + seed), n = L > 34 ? 4 : L > 18 ? 3 : 2, nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L, out = [[p[0], p[1]]];
  for (let k = 1; k < n; k++) { const t = (k + (r() - .5) * .5) / n, o = (r() - .5) * L * .2; out.push([lerp(p[0], q[0], t) + nx * o, lerp(p[1], q[1], t) + ny * o]); }
  out.push([q[0], q[1]]);
  return fwd ? out : out.reverse();
}
function inPoly(p, x, y) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; }

/* ======================================================== 8  SPRITES ===== */
const Sprites = {
  c: new Map(),
  glow(rgb, hard = 0) {                                           // cached radial falloffs
    const k = rgb.join() + hard; let s = this.c.get(k);
    if (!s) {
      s = makeCanvas(96, 96); const g = s.getContext('2d'), f = g.createRadialGradient(48, 48, 0, 48, 48, 48);
      f.addColorStop(0, rgba(rgb, 1)); f.addColorStop(.08 + hard * .3, rgba(rgb, .62 + hard * .3)); f.addColorStop(.26 + hard * .3, rgba(rgb, .2)); f.addColorStop(.56 + hard * .2, rgba(rgb, .045)); f.addColorStop(1, rgba(rgb, 0));
      g.fillStyle = f; g.fillRect(0, 0, 96, 96); this.c.set(k, s);
    }
    return s;
  }
};
/* Colours of the Origin, kept in one place */
const INK = { lamp: [178, 172, 200], silver: [233, 235, 244], cold: [170, 196, 255], violet: [139, 72, 255], pale: [206, 186, 255], cyan: [92, 226, 255], crimson: [220, 40, 78], amber: [255, 164, 92] };

/* ------------------------------------------------------- Idle Director -- */
/* Rare events on independent random clocks. It only schedules: the renderers
   read the envelopes, so an event bends and lights the same matter as all else. */
const Idle = {
  on: {}, next: {}, calm: 0, still: 0,
  rand(k) { const [a, b] = ZAY_CONFIG.idle[k]; return (a + Math.random() * (b - a)) / max(1e-3, ZAY_CONFIG.idle.rate); },
  fire(k, F, dur, data) { this.on[k] = Object.assign({ t0: F.t, dur }, data); this.next[k] = F.t + dur + this.rand(k); },
  /* progress 0..1 of a running event, or -1 */
  at(k, F) { const e = this.on[k]; if (!e) return -1; const u = (F.t - e.t0) / e.dur; if (u >= 1) { this.on[k] = null; return -1; } return u; },
  step(F) {
    const live = F.T === 0 && F.intro.done === 'soon' && !F.reduced && ZAY_CONFIG.idle.rate > 0, R = Math.random;
    this.still = F.mouse.speed > 4 || F.T > 0 ? 0 : this.still + F.dt; this.calm = approach(this.calm, this.still > 9 ? 1 : 0, this.still > 9 ? .22 : 1.4, F.dt);
    if (live) for (const k of ['pulse', 'sweep', 'meteor', 'discharge', 'drifter', 'flare']) {
      if (this.next[k] === undefined) this.next[k] = F.t + this.rand(k) * (k === 'sweep' || k === 'pulse' ? .3 : .7);
      if (F.t < this.next[k]) continue;
      if (k === 'pulse') this.fire(k, F, 6.5, { a: .6 + R() * .5, v: .8 + R() * .5 });
      else if (k === 'sweep') this.fire(k, F, 2.4 + R() * 1.7, { dir: R() < .3 ? -1 : 1, w: .7 + R() * .8, tilt: 14 + R() * 26 });
      else if (k === 'meteor') { const side = R() < .5 ? -1 : 1; this.fire(k, F, 1.1 + R() * .9, { x0: side * (.2 + R() * .45), y0: -.62, x1: -side * (R() * .5), y1: -.02 + R() * .3 - .2, b: .5 + R() * .5 }); }
      else if (k === 'flare') this.fire(k, F, 5 + R() * 4, { x: (R() < .5 ? -1 : 1) * (.26 + R() * .2), y: (R() - .5) * .6, s: .16 + R() * .14 });
      else if (k === 'drifter') { const low = R() < .6; this.fire(k, F, 17 + R() * 9, { y0: low ? .37 + R() * .05 : -.43 + R() * .05, y1: low ? .41 : -.36, dir: R() < .5 ? -1 : 1, k: R() * 5 | 0, s: 1.1 + R() * .9, w: (R() - .5) * .22 }); }
      else { let a = null, b = null; for (let i = 0; i < 60 && !b; i++) { const e = Fracture.edges[R() * Fracture.edges.length | 0]; if (!e || !e.inside) continue; if (!a) a = e; else { const d = hypot(a.mx - e.mx, a.my - e.my); if (a.letter === e.letter && d > 70 && d < 210) b = e; } } if (b) { NameView.arcs.push({ x: a.mx, y: a.my, tx: b.mx, ty: b.my, born: F.t, s: R() * 99, l: .5 }); a.heat = b.heat = 1; } this.fire(k, F, .5, {}); }
    }
    /* the eye: 0..1 clench, then release. The wave leaves at the release. */
    const p = this.at('pulse', F), e = this.on.pulse; F.clench = 0; F.eye = 0; F.idleWave = null;
    if (p >= 0) { const t = p * 6.5; F.clench = smooth(0, .8, t) * (1 - smooth(.85, 1.15, t)); F.eye = (smooth(.7, 1, t) * exp(-max(0, t - 1) * 1.5)) * e.a; if (t > .95) F.idleWave = { t: t - .95, a: e.a, v: e.v }; }
    F.flux = F.reduced ? 0 : Noise.at(F.t * .043, 71) * .7 + Noise.at(F.t * .117, 12) * .3;                                            // slow weather in the gravity itself
  }
};

/* Constant-flux infall. Returns the new radius, or 0 once swallowed. */
const infall = (r, k) => { const c = r * r * r - k; return c > 0 ? Math.cbrt(c) : 0; };
/* Displacement by every shock front now crossing radius r */
const shove = (P, r, w) => { let s = 0, e; if (P.shockR > 0) { e = (r - P.shockR) / w; if (e * e < 6) s += exp(-e * e) * P.shock; } if (P.ringR > 0) { e = (r - P.ringR) / w; if (e * e < 6) s += exp(-e * e) * P.ring; } return s; };

/* =========================================== 9  BACKDROP AND LENSING ===== */
const Backdrop = {
  nebula: null, fog: null, buf: null, lens: null, stars: null, flares: [],

  async build(q) {
    const w = 1024, h = 576, c = makeCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, r = rng(3);
    const t0 = performance.now(); let busy = 0;
    for (let y = 0; y < h; y++) {
      const s0 = performance.now();
      for (let x = 0; x < w; x++) {
        const X = x / w * 5.2, Y = y / w * 5.2, k = (y * w + x) * 4;
        const q1 = Noise.fbm(X, Y, 3), q2 = Noise.fbm(X + 5.2, Y + 1.3, 3);
        const v = Noise.fbm(X + 2.1 * q1 + 1.7, Y + 2.1 * q2 + 9.2, 5);
        const rd = 1 - abs(Noise.fbm(X * 1.5 + 1.6 * q2, Y * 1.5 + 1.6 * v + 4, 4)) * 2.1;
        const ridge = rd > 0 ? pow(rd, 7) : 0;
        /* one diagonal river of matter, the rest stays honestly black */
        const u = x / w - .5, z = y / h - .5, band = exp(-pow((z + u * .5 - .02 + q1 * .34) / .27, 2));
        const dens = (smooth(-.42, .58, v + q1 * .4) * .82 + .1) * band;
        const lane = lerp(.3, 1, smooth(.02, .52, Noise.fbm(X * 1.7 + 3 * q1, Y * 1.7 + 7, 4) + .3));
        const a = dens * lane, hot = a * a * smooth(-.15, .55, q2 + .12), warm = a * smooth(.12, .6, q1 - q2) * .8;
        const n = (r() - .5) * 2.2;
        d[k]     = 3 + a * 18 + hot * 74 + warm * 40 + ridge * a * 46 + n;
        d[k + 1] = 3 + a * 27 + hot * 58 + warm * 12 + ridge * a * 56 + n;
        d[k + 2] = 5 + a * 52 + hot * 112 + warm * 26 + ridge * a * 84 + n;
        d[k + 3] = 255;
      }
      busy += performance.now() - s0;
      if (y % 12 === 11) { Assets.tick(1); await Assets.breathe(); }
    }
    g.putImageData(im, 0, 0); this.nebula = c;
    this.score = w * h / 1e6 / (busy / 1000) * 10;                 // work rate used by the Quality Manager
    const art = Assets.images.originBackdrop; if (art) g.drawImage(art, 0, 0, w, h);

    const fw = 512, fh = 256; this.fog = makeCanvas(fw, fh); const fg = this.fog.getContext('2d'), fi = fg.createImageData(fw, fh);
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      const k = (y * fw + x) * 4, X = x / 64, Y = y / 64, a = Noise.fbm(X, Y, 5, 7, 3), v = smooth(-.12, .62, a + Noise.at(X * .5 + 3, Y * .5, 3, 1) * .4);
      fi.data[k] = 116; fi.data[k + 1] = 122; fi.data[k + 2] = 168; fi.data[k + 3] = v * sin(y / fh * Math.PI) * 190;
    }
    fg.putImageData(fi, 0, 0); Assets.tick(3); await Assets.breathe();

    /* Middle distance: thin veils. Two copies drift against each other, so the
       formations they make together keep changing and never quite repeat. */
    const mw = 512, mh = 288; this.veil = makeCanvas(mw, mh); const mg = this.veil.getContext('2d'), mi = mg.createImageData(mw, mh), md = mi.data;
    for (let y = 0; y < mh; y++) {
      for (let x = 0; x < mw; x++) {
        const X = x / mw * 4 + 30, Y = y / mw * 4 + 11, a = Noise.fbm(X, Y, 2), b = Noise.fbm(X + a * 2.6, Y + a * 1.8 + 5, 4), f = 1 - abs(b) * 2.7, w = f > 0 ? f * f * f : 0, k = (y * mw + x) * 4;
        const edge = smooth(0, .22, x / mw) * smooth(1, .78, x / mw) * smooth(0, .3, y / mh) * smooth(1, .7, y / mh), body = smooth(-.1, .55, a + .12), t = smooth(-.2, .5, b + a);
        md[k] = lerp(84, 128, t); md[k + 1] = lerp(104, 92, t); md[k + 2] = lerp(172, 190, t); md[k + 3] = (w * .75 + body * .2) * body * edge * 150;
      }
      if (y % 48 === 47) { Assets.tick(1); await Assets.breathe(); }
    }
    mg.putImageData(mi, 0, 0);
  },

  size(V, q) {
    const s = q.rings ? .5 : .4;
    this.buf = makeCanvas(V.W * s, V.H * s); this.lens = makeCanvas(V.W * s, V.H * s);
    const n = q.stars, r = rng(11), A = this.stars = new Float32Array(n * 6);
    for (let i = 0; i < n; i++) {
      const k = i * 6, m = pow(r(), 5);
      A[k] = (r() - .5) * 1.35; A[k + 1] = (r() - .5) * 1.35; A[k + 2] = .15 + r() * .85;            // x, y, nearness
      A[k + 3] = .28 + m * 1.5; A[k + 4] = r() * TAU; A[k + 5] = r();                                // size, phase, tint
    }
    /* The farthest stars never move on their own: one painted plate, thickest along the river of matter */
    if (q.farStars && this.plateN !== q.farStars) { this.plateN = q.farStars; const fc = this.plate = makeCanvas(1280, 720), pg = fc.getContext('2d'), pr = rng(61); for (let i = 0; i < q.farStars; i++) { let x, y, z, tries = 0; do { x = pr(); y = pr(); z = (y - .5) + (x - .5) * .5; } while (pr() > .24 + .76 * exp(-pow(z / .2, 2)) && ++tries < 6); const b = pow(pr(), 3), s = .55 + b * .6; pg.globalAlpha = .1 + b * .55; pg.fillStyle = pr() < .7 ? '#c3ccf4' : pr() < .5 ? '#ffe2cf' : '#d9ccff'; pg.fillRect(x * 1280, y * 720, s, s); } }
    this.flares = Array.from({ length: 9 }, () => ({ x: (r() - .5) * 1.2, y: (r() - .5) * 1.1, d: .5 + r() * .5, s: .5 + r() * .8, p: r() * TAU, c: r() < .5 ? INK.cold : INK.pale }));
  },

  /* The curved background: painter's algorithm over concentric discs. A disc of
     radius r shows the source from radius r - Re²/r, which is the thin-lens
     equation, so inside the Einstein ring the image really is inverted. */
  draw(g, F, q) {
    const { W, H } = F.V, b = this.buf, bg = b.getContext('2d'), s = b.width / W;
    const px = F.px, py = F.py, z = F.P.zoom, dive = min(z, 7);
    bg.setTransform(1, 0, 0, 1, 0, 0); bg.globalAlpha = 1; bg.globalCompositeOperation = 'source-over';
    const over = 1.14 * (1 + F.P.sing * .05) * dive, cover = max(b.width, b.height / .5625), w = cover * over, h = cover * .5625 * over;
    const ox = F.cx * s, oy = F.cy * s;
    const bx = ox - w * .5 - px * 14 * s + sin(F.t * .021) * 9 * s, by = oy - h * .47 - py * 9 * s;
    bg.fillStyle = '#030305'; bg.fillRect(0, 0, b.width, b.height);
    const vis = F.intro.space, hush = 1 - .62 * F.P.silence, breath = 1 + .012 * sin(F.t * .031) + F.flux * .006;
    bg.globalAlpha = vis * hush; bg.drawImage(this.nebula, ox + (bx - ox) * breath, oy + (by - oy) * breath, w * breath, h * breath);
    bg.globalCompositeOperation = 'lighter';
    /* farthest stars, almost no parallax: this is what makes the rest feel close */
    if (q.farStars) bg.globalAlpha = vis * (1 - .5 * F.P.silence) * .85, bg.drawImage(this.plate, ox - w * .5 - px * 4 * s, oy - h * .47 - py * 3 * s, w, h);
    for (let i = 0; i < q.mid; i++) {
      const u = i ? -1 : 1, a = u * (.09 + .13 * sin(F.t * .0117 + i * 2)) + F.P.swirl * .3, k = (1.16 + i * .22 + .05 * sin(F.t * .017 + i)) * w / 512, ca = cos(a) * k, sa = sin(a) * k, dx = (sin(F.t * .0143 + i * 2.4) * 60 - px * (24 + i * 16)) * s, dy = (cos(F.t * .0119 + i) * 30 - py * (15 + i * 10)) * s;
      bg.setTransform(ca, sa, -sa, ca, ox + dx, oy + dy); bg.globalAlpha = clamp(vis * (1 - .75 * F.P.silence) * (.22 + .24 * Noise.at(F.t * .029, 5 + i * 9))); bg.drawImage(this.veil, -256, -144);
    }
    bg.setTransform(1, 0, 0, 1, 0, 0);
    /* two fog sheets sliding at different depths */
    for (const [sp, sc, al, yy, par] of [[5.5, 1.5, .09, .5, 26], [-9, 2.3, .065, .62, 46]]) {
      const fw = b.width * sc * dive, fh = b.height * sc * .62 * dive; let x = ((F.t * sp * s - px * par * s) % fw) - fw;
      bg.globalAlpha = al * vis * (1 - .7 * F.P.silence);
      const y = oy - fh / 2 + (yy - .45) * b.height - py * par * .5 * s;
      for (; x < b.width; x += fw) bg.drawImage(this.fog, x, y, fw + 1, fh);
    }
    /* Light from the portal reaches the clouds. Colour dodge multiplies what is
       there, so gas lights up and empty space stays black. (INK.lamp has no
       full channel on purpose: a full channel would clip to pure colour.) */
    const lamp = (x, y, r0, a, c) => { if (a < .02) return; bg.globalCompositeOperation = 'color-dodge'; bg.globalAlpha = clamp(a); bg.drawImage(Sprites.glow(c), x - r0, y - r0, r0 * 2, r0 * 2); };
    if (q.mid) {
      lamp(ox, oy, F.V.M * s * (.7 + F.P.light * .5), F.P.light * .42 + F.eye * .22, INK.lamp);
      const fl = Idle.at('flare', F); if (fl >= 0) { const e = Idle.on.flare, a = sin(fl * Math.PI); lamp(ox + e.x * b.width, oy + e.y * b.height, e.s * b.width, a * a * (.86 + .14 * Noise.at(F.t * 1.6, 9)), INK.lamp); }
    }
    bg.globalAlpha = 1; bg.globalCompositeOperation = 'source-over';

    let out = b; const Re = F.P.einstein, wave = F.wave, bend = F.bend;
    if (q.rings && (Re > 2 || wave.a > .4 || bend > .5)) {
      const l = this.lens, lg = l.getContext('2d'), N = q.rings, R = hypot(max(ox, b.width - ox), max(oy, b.height - oy));
      lg.setTransform(1, 0, 0, 1, 0, 0); lg.drawImage(b, 0, 0);
      const Rs = Re * s, w0 = 90 * s, kb = F.P.fall * .34 * s * s * s * dive * dive * dive, drag = F.P.swirl;
      const ring = (cx, cy, r, src, rot = 0) => {
        if (abs(src) < .6) src = src < 0 ? -.6 : .6; const k = clamp(r / src, -9, 9);
        lg.save(); lg.beginPath(); lg.arc(cx, cy, r, 0, TAU); lg.clip();
        const c = cos(rot) * k, n = sin(rot) * k; lg.setTransform(c, n, -n, c, cx - cx * c + cy * n, cy - cx * n - cy * c); lg.drawImage(b, 0, 0); lg.restore();
      };
      if (Re > 2 || wave.a > .4) for (let i = 0; i < N; i++) {
        const r = R * pow(.86 - .004 * N * .3, i) * .98; if (r < 6) break;
        const e = (r - wave.r * s) / w0; let src = r - Rs * Rs / r - wave.a * s * exp(-e * e) * Math.sign(e || 1) * min(1, abs(e) * 1.6);
        if (kb > 1) src = Math.sign(src) * Math.cbrt(abs(src * src * src) + kb);                         // the clouds themselves are falling in
        ring(ox, oy, r, src, drag * .34 * Rs / r);
      }
      if (bend > .5) { const cx = F.mouse.x * s, cy = F.mouse.y * s, B = 230 * s; for (let i = 0; i < 9; i++) { const r = B * (1 - i / 9.5), t = r / B; ring(cx, cy, r, r - bend * s * t * (1 - t) * (1 - t) * 6.7); } }
      out = l;
    }
    g.imageSmoothingEnabled = true; g.drawImage(out, 0, 0, W, H);
    this.drawStars(g, F, Re, z);
  },

  drawStars(g, F, Re, z) {
    const { W, H } = F.V, A = this.stars, D = max(W, H), n = floor(A.length / 6 * lerp(.5, 1, Quality.density)), Re2 = Re * Re * 4;
    const P = F.P, vis = F.intro.space, still = 1 - P.silence, freeze = P.silence, sp = F.streak, K = P.fall, rate = P.fallRate, hit = P.shockR > 0 || P.ringR > 0;
    const cols = ['#eef0ff', '#b9c8ff', '#ffe0c4'];
    g.globalCompositeOperation = 'lighter';
    for (let c = 0; c < 3; c++) {
      g.fillStyle = cols[c];
      for (let i = 0; i < n; i++) {
        const k = i * 6, tint = A[k + 5]; if ((tint < .62 ? 0 : tint < .9 ? 1 : 2) !== c) continue;
        const nr = A[k + 2];
        let dx = A[k] * D - F.px * (6 + nr * 40) + sin(F.t * .012) * nr * 26, dy = A[k + 1] * D - F.py * (4 + nr * 26);
        let r = sqrt(dx * dx + dy * dy) + .01;
        let gone = 0;
        if (K > 1) {                                                          // falling: nearer stars feel it first
          const w = K * (.3 + nr * 1.1), n2 = infall(r, w); if (!n2) continue; gone = w / (r * r * r); const m = n2 / r; dx *= m; dy *= m; r = n2;
        }
        if (hit) { const d = shove(P, r, 90 * F.V.u) * (12 + 34 * nr) * F.V.u; dx += dx / r * d; dy += dy / r * d; r += d; }
        if (z > 1) { const m = 1 + (z - 1) * (.35 + nr * .8); dx *= m; dy *= m; r *= m; }
        if (Re2 > 9) { const R = (r + sqrt(r * r + Re2)) / 2, m = R / r, tw = Re / R * .5 * P.sing + gone * .9, cs = cos(tw), sn = sin(tw), X = dx * m, Y = dy * m; dx = X * cs - Y * sn; dy = X * sn + Y * cs; r = R; }
        const x = F.cx + dx, y = F.cy + dy; if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue;
        const tw = .72 + .28 * sin(F.t * (.5 + nr * 1.7) + A[k + 4]) * still, s = A[k + 3] * F.V.u;
        const ev = min(1, .25 + s * .5) * tw * vis * (1 - .55 * freeze) * (1 - smooth(.5, .97, gone)) * (.62 + nr * .5) * (1 + gone * 1.2);
        g.globalAlpha = clamp(ev);
        const pl = gone * rate; if (z > 1.04 || sp > .02 || pl > .03) { const l = min(160, r * ((z > 1.04 ? .045 * (z > 3 ? 3 : z) : 0) + sp * .06) + pl * 74 * F.V.u), qx = dx / r, qy = dy / r, bend = pl > .03 && z < 1.04 ? .62 : 0, cb = cos(bend), sb = sin(bend), ux = qx * cb - qy * sb, uy = qx * sb + qy * cb; g.setTransform(ux, uy, -uy, ux, x, y); g.fillRect(-l, -s * .5, l + s, s); }
        else { g.setTransform(1, 0, 0, 1, 0, 0); g.fillRect(x - s / 2, y - s / 2, s, s); }
      }
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (z < 2) for (const f of this.flares) {                           // the few stars bright enough to have a halo
      let dx = f.x * D - F.px * f.d * 44, dy = f.y * D - F.py * f.d * 28; const r = hypot(dx, dy) + .01, R = (r + sqrt(r * r + Re2)) / 2 * z; dx *= R / r; dy *= R / r;
      const a = (.5 + .16 * sin(F.t * .7 + f.p)) * vis * (1 - .6 * freeze), s = 26 * f.s * F.V.u, x = F.cx + dx, y = F.cy + dy;
      g.globalAlpha = a; g.drawImage(Sprites.glow(f.c), x - s, y - s, s * 2, s * 2);
      g.fillStyle = '#fff'; g.globalAlpha = a * .5; g.fillRect(x - s * .5, y - .4, s, .8); g.fillRect(x - .4, y - s * .34, .8, s * .68);
    }
    /* a shooting star, its path bent by the mass of the name */
    const mt = Idle.at('meteor', F); if (mt >= 0) {
      const e = Idle.on.meteor, X = q => { const v = 1 - q, mx = (e.x0 + e.x1) / 2 * .62, my = (e.y0 + e.y1) / 2 * .7; return [F.cx + (v * v * e.x0 + 2 * v * q * mx + q * q * e.x1) * W - F.px * 8, F.cy + (v * v * e.y0 + 2 * v * q * my + q * q * e.y1) * H - F.py * 6]; }, head = pow(mt, 1.25), a = sin(min(1, mt * 1.15) * Math.PI) * e.b; g.strokeStyle = '#e9eeff'; g.lineCap = 'round'; let p = X(head);
      for (let i = 1; i <= 12; i++) { const n2 = X(max(0, head - i * .017)); g.globalAlpha = clamp(a * pow(1 - i / 13, 2)); g.lineWidth = lerp(1.5, .4, i / 12) * F.V.u; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(n2[0], n2[1]); g.stroke(); p = n2; }
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
};

/* ============================================== 10  DISC, DUST, DEBRIS === */
/* The nickname has mass. A thin disc of fine matter orbits it with Keplerian
   speeds, passing behind the letters and in front of them. Every later event
   acts on this same matter: it freezes, is struck, then feeds the singularity. */
const Disc = {
  build(q) {
    const n = this.n = q.disc, r = rng(77); this.a = new Float32Array(n); this.p = new Float32Array(n); this.i = new Float32Array(n); this.b = new Float32Array(n); this.w = new Float32Array(n); this.c = new Uint8Array(n);
    for (let k = 0; k < n; k++) {
      let a; do { a = .92 + pow(r(), 1.25) * 1.5; } while ((a > 1.3 && a < 1.37) || (a > 1.72 && a < 1.76 && r() < .8));   // resonance gaps
      this.a[k] = a; this.p[k] = r() * TAU; this.i[k] = (r() - .5) * .05 * (1 + (a - .9)) * (r() < .07 ? 6 : 1);
      this.b[k] = pow(r(), 2.4) * (1.12 - smooth(1.5, 2.45, a) * .75); this.w[k] = .32 / pow(a, 1.5);
      const t = r(); this.c[k] = t < .8 ? 0 : t < .94 ? 1 : 2;
    }
    if (!this.sheet) this.texture();
    this.buckets = Array.from({ length: 15 }, () => new Float32Array(n * 3)); this.len = new Int32Array(15);
  },
  /* The finest dust is too fine for particles: two ring sheets, painted face-on,
     then tilted into the orbital plane and turned at their own speeds. */
  texture() {
    this.sheet = [[.88, 1.46], [1.34, 2.3]].map(([a0, a1], q) => {
      const N = 640, c = makeCanvas(N, N), g = c.getContext('2d'), im = g.createImageData(N, N), d = im.data, R = N / 2;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const dx = x - R + .5, dy = y - R + .5, r = hypot(dx, dy) / R * a1; if (r > a1 || r < a0) continue; const an = atan2(dy, dx) / TAU;
        const edge = smooth(a0, a0 + .1, r) * (1 - smooth(a1 - (q ? .7 : .14), a1, r)), lanes = pow(.5 + .5 * Noise.fbm(r * 13 + 3, q * 7.3, 4), 1.9), arc = .5 + .7 * Noise.fbm(an * 8 + r * 1.4, r * 9, 4, 7, 255), k = (y * N + x) * 4, v = edge * lanes * clamp(arc);
        d[k] = 168 + v * 80; d[k + 1] = 170 + v * 72; d[k + 2] = 214 + v * 40; d[k + 3] = clamp(v * (q ? .62 : 1.1)) * 255;
      }
      g.putImageData(im, 0, 0); return { c, a1, w: q ? .13 : .27 };
    });
  },
  drawSheet(g, F, front, vis, unit, col) {
    const P = F.P, { sinT, cosR, sinR } = F.plane, V = F.V; g.globalCompositeOperation = 'lighter'; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    /* only the near or the far half, cut along the line where the disc crosses the word */
    const L = V.D * 1.5, sg = front ? 1 : -1; g.beginPath(); g.moveTo(F.cx - cosR * L, F.cy - sinR * L); g.lineTo(F.cx + cosR * L, F.cy + sinR * L); g.lineTo(F.cx + cosR * L - sinR * L * sg, F.cy + sinR * L + cosR * L * sg); g.lineTo(F.cx - cosR * L - sinR * L * sg, F.cy - sinR * L + cosR * L * sg); g.closePath(); g.clip();
    for (const s of this.sheet) {
      const k = unit * s.a1 * col * P.zoom / 320 * (1 + P.shock * .5 * smooth(1.2, 1.5, F.T)), a = -(F.discClock * s.w + P.sing * P.sing * 4.5), ca = cos(-a) * k, sa = sin(-a) * k, q = -sinT * 1.02;
      g.setTransform(ca * cosR + sa * q * -sinR * -1 * -1, ca * sinR + sa * -q * cosR, -sa * cosR + ca * q * sinR, -sa * sinR + ca * -q * cosR, F.cx, F.cy); g.globalAlpha = clamp(vis * (.5 + P.sing * .5) * (1 - .5 * P.silence) * (front ? 1.08 : .78)); g.drawImage(s.c, -320, -320);
      if (P.sing > .2) { g.globalAlpha = clamp(vis * P.sing); g.drawImage(s.c, -320, -320); }
    }
    g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },
  /* Light from the far side of the disc climbs over the singularity, so the
     disc is seen a second time as a thin upright halo hugging the horizon. */
  drawHalo(g, F) {
    const P = F.P, vis = smooth(.35, 1, P.sing) * (1 - smooth(3.05, 3.35, F.T)); if (vis < .01) return;
    const k = P.Rp * 1.13 / (.98 * 320 / this.sheet[0].a1), a = F.discClock * .9 + P.sing * 5, c = cos(a) * k, s = sin(a) * k; g.save(); g.beginPath(); g.arc(F.cx, F.cy, P.Rp * 1.55, 0, TAU); g.clip();
    g.globalCompositeOperation = 'lighter'; g.setTransform(c, s * .95, -s, c * .95, F.cx, F.cy); g.globalAlpha = vis * .46; g.drawImage(this.sheet[0].c, -320, -320); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },
  /* front = the half nearer to the viewer */
  draw(g, F, front) {
    const P = F.P, V = F.V, unit = 640 * V.S, { cosT, sinT, cosR, sinR } = F.plane, n = floor(this.n * Quality.density), foc = V.foc * 2.4;
    const vis = F.intro.disc * (1 - smooth(3.12, 3.42, F.T)); if (vis <= .01) return;
    const col = 1 - .74 * P.sing, hot = P.sing, wave = F.wave, hit = P.shockR > 0 || P.ringR > 0, ck = F.discClock, m = F.mouse, mag = m.in && F.T === 0 ? F.energyLag : 0, mR = 150 * V.u, arm = .16 + .34 * Idle.calm + F.flux * .12, armT = F.t * .045, face = front ? 1.12 : .72;
    this.drawSheet(g, F, front, vis, unit, col);
    this.len.fill(0);
    for (let k = 0; k < n; k++) {
      const a0 = this.a[k], ph = this.p[k] + ck * this.w[k] * 1.0 + hot * hot * (2.6 / a0) * 2.2;
      let rad = a0 * unit * col; if (hot > 0) rad = max(rad, P.Rp / P.zoom * 1.06 + (a0 - .9) * unit * .2 * hot);
      let lift = this.i[k];
      if (hit) { const k2 = shove(P, rad, 150 * V.S); if (k2 > .01) { rad += k2 * 95 * V.S; lift += k2 * .2 * (this.b[k] - .3); } }
      const e2 = (rad - wave.r) / 70, wv = e2 * e2 < 6 ? exp(-e2 * e2) * wave.g : 0;
      const zz = P.zoom; rad = (rad + wv * 5) * zz;
      const c = cos(ph), s = sin(ph), x = rad * c, d = rad * s, h = lift * rad;
      const depth = d * cosT - h * sinT; if ((depth < 0) !== front) continue;                                // negative = toward the camera
      const y = -d * sinT + h * cosT, sc = foc / (foc + depth); if (sc <= 0 || sc > 6) continue;
      let X = F.cx + (x * cosR - y * sinR) * sc, Y = F.cy + (x * sinR + y * cosR) * sc, near = 0;
      if (X < 0 || Y < 0 || X > V.W || Y > V.H) continue;
      if (mag > .03) { const dx = m.x - X, dy = m.y - Y, d2 = dx * dx + dy * dy; if (d2 < mR * mR) { const d3 = sqrt(d2) + 4; near = 1 - d3 / (mR + 4); near *= near * mag; X += (dx * .5 - dy * .85) / d3 * near * 58; Y += (dy * .5 + dx * .85) / d3 * near * 58; } }      // filings round a magnet
      /* beaming: the side turning toward us is brighter, as in a real disc */
      const beam = 1 + .55 * -c * (hot * .8 + .35);
      const br = (this.b[k] * 1.1 + .1 + wv * .75 + near * 1.6) * vis * beam * face * (1 + arm * cos(2 * ph - 5.2 * a0 + armT)) * (1 + hot * 1.3) * (1 - .45 * P.silence);
      const bi = min(4, br * 5 | 0) + (hot > .3 && this.c[k] === 0 && a0 < 1.5 ? 1 : this.c[k]) * 5, B = this.buckets[bi], j = this.len[bi]++ * 3;
      B[j] = X; B[j + 1] = Y; B[j + 2] = (.55 + this.b[k] * 1.05) * sc * V.u * (1 + hot * .35);
    }
    const cols = ['#cfd4ec', '#b79bff', '#8fdcf2']; g.globalCompositeOperation = 'lighter';
    for (let b = 0; b < 15; b++) {
      const m = this.len[b] * 3; if (!m) continue; const B = this.buckets[b]; g.fillStyle = cols[b / 5 | 0]; g.globalAlpha = [.13, .28, .48, .72, 1][b % 5];
      for (let j = 0; j < m; j += 3) { const s = B[j + 2]; g.fillRect(B[j] - s * .5, B[j + 1] - s * .5, s, s); }
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
};

/* Near dust: a small real-time simulation in screen space (pooled arrays). */
const Dust = {
  build(q, V) {
    const n = this.n = q.dust, r = rng(5); this.d = new Float32Array(n * 7);
    for (let i = 0; i < n; i++) { const k = i * 7; this.d[k] = r() * V.W; this.d[k + 1] = r() * V.H; this.d[k + 4] = .3 + pow(r(), 2.2) * 1.5; this.d[k + 5] = r() * TAU; this.d[k + 6] = r(); }
  },
  step(F) {
    const { W, H, S } = F.V, D = this.d, dt = F.dt, P = F.P, m = F.mouse, n = this.n, pull = P.sing * (1 - smooth(3.3, 3.6, F.T)), drag = exp(-dt * (1.5 + P.silence * 9)), E = F.energy;
    const mv = min(1, F.mouse.speed / 1600), rv = F.scrollV;
    for (let i = 0; i < n; i++) {
      const k = i * 7, z = D[k + 4]; let x = D[k], y = D[k + 1], vx = D[k + 2], vy = D[k + 3];
      const ca = 1 - P.silence; vx += (sin(y * .0045 + F.t * .17 + D[k + 5]) * 9 + 2) * dt * z * ca; vy += (cos(x * .004 - F.t * .13 + D[k + 5]) * 8 - 2.4) * dt * z * ca;
      if (m.in && ca > .2) {                                                       // matter gathers and circles where the pointer meets the name
        const dx = m.x - x, dy = m.y - y, d2 = dx * dx + dy * dy, R = 190 + 210 * E;
        if (d2 < R * R) { const d = sqrt(d2) + 8, f = 1 - d / (R + 8); vx += (dx / d * (E * 520 * (d > 46 ? 1 : -1.4)) - dy / d * E * 640 + m.vx * mv * .9) * f * dt * ca; vy += (dy / d * (E * 520 * (d > 46 ? 1 : -1.4)) + dx / d * E * 640 + m.vy * mv * .9) * f * dt * ca; }
      }
      if (rv) { vx += (x - F.cx) * rv * dt * 1.2 * z; vy += (y - F.cy) * rv * dt * 1.2 * z; }
      if (P.shockR > 0 || P.ringR > 0) { const dx = x - F.cx, dy = y - F.cy, d = hypot(dx, dy) + 1, k2 = shove(P, d, 110); if (k2 > .01) { const f = k2 * 3600 * dt * (.6 + z * .5); vx += dx / d * f; vy += dy / d * f; } }
      if (pull > .01) { const dx = F.cx - x, dy = F.cy - y, d = hypot(dx, dy) + 30, f = pull * min(3400, 1.5e5 / d + 6.5e7 / (d * d)) * (.55 + z * .5) * dt;                     // softened inverse square, stronger for near grains
        vx += (dx / d - dy / d * .75) * f; vy += (dy / d + dx / d * .75) * f; if (d < P.Rp * .9 + 26) { const a = D[k + 6] * TAU + F.t; x = F.cx + cos(a) * W * .62; y = F.cy + sin(a) * W * .62; vx = vy = 0; } }
      vx *= drag; vy *= drag; x += vx * dt; y += vy * dt;
      const b = 40; if (x < -b) x = W + b; else if (x > W + b) x = -b; if (y < -b) y = H + b; else if (y > H + b) y = -b;
      D[k] = x; D[k + 1] = y; D[k + 2] = vx; D[k + 3] = vy;
    }
  },
  draw(g, F) {
    const D = this.d, V = F.V, n = floor(this.n * Quality.density), vis = F.intro.space * (1 - smooth(3.3, 3.7, F.T)); if (vis < .01) return;
    const a = Sprites.glow(INK.silver), b = Sprites.glow(INK.violet), c = Sprites.glow(INK.cold), z0 = F.P.zoom; g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const k = i * 7, z = D[k + 4], sp = min(1, hypot(D[k + 2], D[k + 3]) / 260), blur = smooth(1, 1.8, z);          // the nearest grains fall out of focus
      const s = (1.7 + z * 1.7 + blur * 15) * V.u; let x = D[k] - F.px * z * 44, y = D[k + 1] - F.py * z * 30; if (z0 > 1) { x = F.cx + (x - F.cx) * z0; y = F.cy + (y - F.cy) * z0; }
      g.globalAlpha = clamp((lerp(.5, .06, blur) * (.6 + .4 * sin(F.t * .8 + D[k + 5])) + sp * .5) * vis);
      const im = sp > .35 ? b : D[k + 6] < .5 ? a : c;
      if (sp > .22 && blur < .5) { const vx = D[k + 2], vy = D[k + 3], l = hypot(vx, vy), ux = vx / l, uy = vy / l, sx = 1 + (sp - .22) * 4.6, sy = 1 - sp * .4; g.setTransform(ux * sx, uy * sx, -uy * sy, ux * sy, x, y); g.drawImage(im, -s, -s, s * 2, s * 2); g.setTransform(1, 0, 0, 1, 0, 0); }        // fast grains smear along their own curve
      else g.drawImage(im, x - s, y - s, s * 2, s * 2);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
};

/* Rocks reuse the relief engine, so they are lit by the same light as the name. */
const Debris = {
  shapes: [], list: [],
  async build() {
    const r = rng(404); this.shapes = [];
    for (let k = 0; k < 5; k++) {
      const pts = [], n = 9 + (r() * 4 | 0); for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * .35, d = 34 + r() * 26; pts.push([64 + cos(a) * d * (k % 2 ? 1 : 1.2), 64 + sin(a) * d * .8]); }
      const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath();
      const L = { path: p, box: [0, 0, 128, 128], body: [0, 0, 128, 128] }; const t = Assets.tick; Assets.tick = () => {}; await Type.relief(L, 1); Assets.tick = t; { const g = (L.dark = makeCanvas(L.base.width, L.base.height)).getContext('2d'); g.drawImage(L.base, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(2,2,5,.8)'; g.fillRect(0, 0, 999, 999);
        /* the same rock far inside the focal plane: a soft dark shape */
        const n = 96, o = L.soft = makeCanvas(n, n), og = o.getContext('2d', { willReadFrequently: true }); og.drawImage(L.dark, 14, 14, 68, 68); og.globalCompositeOperation = 'lighter'; og.globalAlpha = .5; og.drawImage(L.light[5], 14, 14, 68, 68); og.globalAlpha = .28; og.drawImage(L.light[6], 14, 14, 68, 68);
        const im = og.getImageData(0, 0, n, n), D = im.data, ch = [0, 1, 2, 3].map(c => { const a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = D[i * 4 + c] * (c < 3 ? D[i * 4 + 3] / 255 : 1); boxBlur(a, n, n, 2); return a; });
        for (let i = 0; i < n * n; i++) { const a = ch[3][i]; for (let c = 0; c < 3; c++) D[i * 4 + c] = a > 1 ? ch[c][i] / a * 255 : 0; D[i * 4 + 3] = a; } og.putImageData(im, 0, 0); } this.shapes.push(L); Assets.tick(2);
    }
  },
  size(q) {
    const r = rng(31); this.list = Array.from({ length: q.debris }, (_, i) => ({ k: i % 5, x: (r() - .5) * 1.25, y: (r() - .5) * 1.1, z: i < 2 ? 2 + r() : .35 + r() * 1.1, s: .1 + pow(r(), 2) * .42, a: r() * TAU, w: (r() - .5) * .16, p: r() * TAU }))
      .filter(o => o.z >= 2 || abs(o.x) > .3 || abs(o.y) > .3);
    this.list.forEach((o, i) => { if (o.z >= 2) { o.x = i ? .52 : -.56; o.y = i ? .5 : -.46; o.s = .85; } });              // two dark masses frame the shot
  },
  draw(g, F, near) {
    const P = F.P, V = F.V, vis = F.intro.space * (1 - smooth(3.2, 3.6, F.T)); if (vis < .01) return;
    for (const o of this.list) {
      if ((o.z > 1.2) !== near) continue;
      let dx = o.x * V.W + sin(F.t * .05 + o.p) * 16 * o.z - F.px * o.z * 52, dy = o.y * V.H + cos(F.t * .06 + o.p) * 12 * o.z - F.py * o.z * 34;
      const r = hypot(dx, dy), w = P.fall * (near ? .8 : 1.5 + o.z), n = infall(r, w); if (!n) continue; const e = clamp(w / (r * r * r)), a = atan2(dy, dx) + e * 2.3, R = (n + shove(P, n, 120) * 46 * o.z) * P.zoom; dx = cos(a) * R; dy = sin(a) * R;
      if (o.z >= 2) { const s2 = 175 * V.u, L = this.shapes[o.k], an = o.a + F.t * o.w * .5; g.setTransform(cos(an), sin(an), -sin(an), cos(an), F.cx + dx, F.cy + dy); g.globalAlpha = vis * .94; g.drawImage(L.soft, -s2, -s2, s2 * 2, s2 * 2); g.setTransform(1, 0, 0, 1, 0, 0); continue; }
      const ang = o.a + F.t * o.w + e * 9, s = o.s * V.u * (near ? 2.3 : 1) * (1 - e * .7), L = this.shapes[o.k];
      g.setTransform(cos(ang) * s, sin(ang) * s, -sin(ang) * s, cos(ang) * s, F.cx + dx, F.cy + dy); g.globalAlpha = vis * (near ? .96 : .5 + o.z * .4);
      g.drawImage(near ? L.dark : L.base, -L.w / 2, -L.h / 2, L.w, L.h); g.globalCompositeOperation = 'lighter';
      const wt = lightWeights(atan2(-dy, -dx) - ang, (near ? .1 : .8) + P.light * .95 + F.eye * .5); for (let i = 0; i < LIGHTS; i++) if (wt[i] > .03) { g.globalAlpha = min(1, wt[i]) * vis; g.drawImage(L.light[i], -L.w / 2, -L.h / 2, L.w, L.h); }
      g.globalCompositeOperation = 'source-over';
    }
    const dr = near ? Idle.at('drifter', F) : -1; if (dr >= 0) {                                   // a rare passer-by, always clear of the lettering
      const e = Idle.on.drifter, x = (dr - .5) * 1.5 * e.dir * V.W - F.px * 120, y = lerp(e.y0, e.y1, dr) * V.H * 1.12 - F.py * 80, an = F.t * e.w, s2 = 105 * e.s * V.u, L = this.shapes[e.k]; g.setTransform(cos(an), sin(an), -sin(an), cos(an), F.cx + x, F.cy + y); g.globalAlpha = .9 * (1 - F.P.silence) * (1 - smooth(0, .3, F.T)); g.drawImage(L.soft, -s2, -s2, s2 * 2, s2 * 2);
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  }
};

/* ================================= 11  PORTAL FIELD (SOFTWARE RENDERER) == */
/* What a fragment shader would do, done on the CPU into a small buffer that is
   then scaled up. Angle, radius and depth of every pixel are precomputed once.
   Per frame each pixel is a few table lookups:
     inside the horizon   -> a tunnel, sampled at (angle + twist, depth + travel).
                             Three walls turn independently, the axis bends, and
                             the twist wanders with depth, so no stretch repeats
     outside the horizon  -> plasma spiralling in, fading with distance          */
const Field = {
  TW: 1024, TH: 512, tex: null, tex2: null,
  async textures() {
    const { TW, TH } = this, A = this.tex = new Uint8Array(TW * TH), B = this.tex2 = new Uint8Array(TW * TH);
    for (let y = 0; y < TH; y++) {
      for (let x = 0; x < TW; x++) {
        const u = x / TW, v = y / TH, wx = Noise.fbm(u * 8, v * 8, 2, 7, 7) * .9;
        /* A: long filaments running along the direction of travel */
        const f = 1 - abs(Noise.fbm(u * 32 + wx * 2.2, v * 4 + wx, 4, 31, 3)) * 2.5, fil = f > 0 ? f * f * f * f : 0;
        const body = smooth(-.35, .7, Noise.fbm(u * 8 + 4, v * 4 + wx, 4, 7, 3));
        A[y * TW + x] = clamp(fil * .85 * (.35 + body) + body * body * .3) * 255;
        /* B: turbulent clouds */
        B[y * TW + x] = smooth(-.42, .66, Noise.fbm(u * 16 + wx * 1.4, v * 8 + wx * 1.4, 4, 15, 7)) * 255;
      }
      if (y % 16 === 15) { Assets.tick(1); await Assets.breathe(); }
    }
  },
  size(V, q) {
    this.q = q; const w = this.w = q.field, h = this.h = round(q.field * V.H / V.W), n = w * h;
    this.c = makeCanvas(w, h); this.g = this.c.getContext('2d'); this.im = this.g.createImageData(w, h); this.px = new Uint32Array(this.im.data.buffer);
    this.OV = 1.18; const pxs = V.W * this.OV / w; this.R = 1024; this.rs = 1023 / (hypot(w, h) / 2);      // radius table resolution
    this.unit = pxs / this.rs;                                                                               // CSS px per radius step
    this.ai = new Uint16Array(n); this.ri = new Uint16Array(n);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const dx = x - w / 2 + .5, dy = y - h / 2 + .5; this.ai[i] = (atan2(dy, dx) / TAU + 1) * 1024 & 1023; this.ri[i] = min(1023, hypot(dx, dy) * this.rs); }
    this.hor = new Float32Array(1024); this.depth = new Int32Array(1024); this.twA = new Int32Array(1024); this.twB = new Int32Array(1024); this.gain = new Int32Array(1024); this.swirl = new Int32Array(1024); this.fall = new Int32Array(1024);
    this.pal = [0, 1, 2].map(() => new Uint8Array(4096));                                                    // 16 warmth levels x 256 intensities
    this.twC = new Int32Array(1024); this.deep = new Int32Array(1024); this.lev = new Int32Array(1024); this.rn = new Int32Array(1024); this.rf = new Int32Array(1024); this.axis = new Int32Array(1024); this.lean = new Int32Array(1024);
  },
  recolour({ a, b, m }) {
    for (let L = 0; L < 16; L++) { const k = L / 15 * m, mid = mix3(a.mid, b.mid, k), lit = mix3(a.light, b.light, k); for (let i = 0, o = L << 8; i < 256; i++) { const e = i / 255, e2 = e * e, e4 = e2 * e2; for (let c = 0; c < 3; c++) this.pal[c][o + i] = min(255, mid[c] * (e * .62 + e2 * .75) + lit[c] * e4 * .85); } }
  },
  /* The horizon is never a circle: its edge breathes with periodic noise. */
  horizon(a, F) { const u = a / TAU * 4, t = F.t * .55; return 1 + (Noise.at(u * 2, t, 7, 255) * .13 + Noise.at(u * 5, t * 1.7 + 9, 19, 255) * .055) * F.P.ragged; },

  draw(g, F) {
    const P = F.P, V = F.V, { w, h, unit, tex, tex2, ai, ri, hor, depth, twA, twB, twC, deep, lev, rn, rf, axis, lean, gain, swirl, fall, px } = this; if (P.sing < .01 || F.T > 5.05) return;
    const Rp = P.Rp / unit, trav = P.travel, tg = P.tunnel, glow = P.sing * (1 - smooth(3.5, 4, F.T)), W0 = max(12, 210 * V.u * lerp(.4, 1, P.sing) * min(3, P.zoom) / unit);
    for (let a = 0; a < 1024; a++) hor[a] = Rp * this.horizon(a / 1024 * TAU, F);
    const scroll = trav * 230 + F.t * 22, tw = 240 * P.twist, diag = 1023, M = min(V.W, V.H) / 2 / unit;
    /* Warmth is a front moving up the tunnel: the destination lights the far
       wall first and the light climbs toward the visitor. */
    const warm = lerp(-.75, 2.9, smooth(3.35, 4.62, F.T)), third = this.q.deep;
    for (let r = 0; r < 1024; r++) {
      const t = (r + 1.5) / M, lg = Math.log(t + .06), dp = 30 / (t + .2) - 150 * Math.log(t + .04) + 600;       // t = 1 at the shorter screen edge
      depth[r] = dp * 256; const D = dp + scroll;                                               // D belongs to the wall, so these features travel with it
      twA[r] = tw * lg + Noise.at(D * .0052, 3.5) * 190 + F.t * 17; twB[r] = -tw * .5 * lg + Noise.at(D * .0041, 17.5) * 230 - F.t * 24 + 300; twC[r] = tw * .22 * lg - F.t * 9 + F.T * 46 + 700;
      const near = smooth(0, .34, t), fogd = 1 - exp(-t * 2.3), room = .5 + .72 * smooth(-.42, .5, Noise.at(D * .0098, 40));    // chambers and narrows
      gain[r] = 256 * tg * (fogd * near * (1.05 + .5 * smooth(.6, 1.7, t))) * room;
      deep[r] = third ? 105 * tg * near * (1 - .55 * smooth(.5, 1.6, t)) : 0;                       // seen through the gaps, dimmer up close
      lev[r] = (clamp((warm - t) / .85) * 15.99 | 0) << 8;
      const c = 1.5 + (1.5 + 4.6 * P.speed) * min(1.4, t); rn[r] = min(1023, r + c) | 0; rf[r] = max(0, r - c) | 0;      // dispersion grows toward the edge of vision
      swirl[r] = 330 * Math.log(r / 60 + .12) + F.t * 46; fall[r] = 256 * glow * exp(-r / W0) * (1 - smooth(W0 * 3, W0 * 4.2, r));
    }
    /* Bending the axis by a small vector moves the wall by (slope x offset) at each depth */
    const ax = F.T * 1.15 + sin(F.T * 2.3) * .6, push = 30 * tg * (1 - smooth(4.2, 4.8, F.T));
    for (let r = 0; r < 1023; r++) { const t = (r + 1.5) / M; axis[r] = (depth[r + 1] - depth[r]) * push * smooth(.03, .22, t) * (1 - smooth(.25, 1.5, t)) / 256; } axis[1023] = 0;
    for (let a = 0; a < 1024; a++) { const q = a / 1024 * TAU; lean[a] = (cos(q - ax) + Noise.at(a / 1024 * 4, F.T * .8, 3, 255) * .85 + Noise.at(a / 1024 * 8, F.T * 1.3 + 7, 7, 255) * .4) * 256; }
    const core = P.core;
    for (let L = 0; L < 16; L++) for (let i = 0, k = L / 15, o = L << 8; i < 256; i++) {
      const e = i / 255, e2 = e * e, e4 = e2 * e2, mix = (a, b) => a + (b - a) * k;
      this.pal[0][o + i] = clamp(e * .30 + e2 * mix(.42, .9) + e4 * mix(.7, .5)) * 255;
      this.pal[1][o + i] = clamp(e * mix(.10, .20) + e2 * mix(.34, .42) + e4 * mix(.66, .42)) * 255;                                   // highlights stay violet instead of clipping to white
      this.pal[2][o + i] = clamp(e * mix(.62, .26) + e2 * mix(1.0, .22) + e4 * mix(.6, .3)) * 255;
    }
    if (F.tint) this.recolour(F.tint);                                                           // a direct journey: from the light of one dimension to that of another
    const [pr, pg, pb] = this.pal, n = w * h, s0 = scroll * 256 | 0, s1 = scroll * 1.4 | 0, s2 = scroll * .55 | 0, inner = Rp * .96, si = F.t * 60 + P.sing * 300 | 0;
    const edgeW = 5 + 3 * P.sing;
    for (let i = 0; i < n; i++) {
      const r = ri[i], a = ai[i], d = r - hor[a];
      if (d < 0) {
        /* two layers multiplied give parallax inside the wall. Red and blue read the
           wall a few pixels nearer and farther out: radial dispersion, as in a lens. */
        const G = gain[r], rr = rn[r], rb = rf[r], o = axis[r] * lean[a], b = tex2[((depth[r] >> 7) + s1 & 511) << 10 | (a + twB[r] & 1023)];
        let v = depth[r] + s0 + o, y = v >> 8, k = v & 255, u = a + twA[r] & 1023; const c1 = tex[(y & 511) << 10 | u]; let e1 = c1 + ((tex[(y + 1 & 511) << 10 | u] - c1) * k >> 8);
        v = depth[rr] + s0 + o; y = v >> 8; k = v & 255; u = a + twA[rr] & 1023; const c0 = tex[(y & 511) << 10 | u]; let e0 = c0 + ((tex[(y + 1 & 511) << 10 | u] - c0) * k >> 8);
        v = depth[rb] + s0 + o; y = v >> 8; k = v & 255; u = a + twA[rb] & 1023; const c2 = tex[(y & 511) << 10 | u]; let e2 = c2 + ((tex[(y + 1 & 511) << 10 | u] - c2) * k >> 8);
        e0 = e0 + e1 >> 1; e2 = e2 + e1 >> 1;
        const m = (b + 40) * G >> 8; e0 = e0 * m >> 7; e1 = e1 * m >> 7; e2 = e2 * m >> 7;
        const dg = deep[r]; if (dg) { const q = tex2[((depth[r] >> 9) + s2 & 511) << 10 | (a + twC[r] & 1023)], dd = (q * q >> 8) * q * dg >> 16; e0 += dd * 1.1; e1 += dd * .7; e2 += dd; }
        const lip = d > -edgeW * 2.4 ? (1 + d / (edgeW * 2.4)) * 90 * glow | 0 : 0; e0 += lip * .6; e1 += lip * .3; e2 += lip;
        const lv = lev[r]; px[i] = 0xff000000 | pb[lv | (e2 > 255 ? 255 : e2)] << 16 | pg[lv | (e1 > 255 ? 255 : e1)] << 8 | pr[lv | (e0 > 255 ? 255 : e0)];
      } else {
        const f = fall[d | 0]; if (f < 2) { px[i] = 0; continue; }
        const u = a * 2 + swirl[r] & 1023, b = tex2[(r + si & 511) << 10 | u], t = tex[(r * 2 + si * 2 & 511) << 10 | (a + (swirl[r] >> 1) & 1023)];
        const lip = d < edgeW ? (1 - d / edgeW) * 190 : 0; let e = ((b * b >> 8) * .62 + t * .9) * f / 256 + lip * glow; if (e > 255) e = 255;
        const al = e * 1.7 + f * .12; e = e | 0; const e3 = min(255, e * 1.25 + 26) | 0;
        px[i] = (al > 255 ? 255 : al) << 24 | pb[e3] << 16 | pg[e3] << 8 | pr[e3];
      }
    }
    this.g.putImageData(this.im, 0, 0);
    const W = V.W * this.OV, H = W * h / w; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(this.c, F.cx - W / 2, F.cy - H / 2, W, H);
    if (core > .01) { const s = V.M * (.1 + core * .55); g.globalCompositeOperation = 'lighter'; g.globalAlpha = min(1, core) * (1 - smooth(3.5, 4.05, F.T)); g.drawImage(Sprites.glow(F.tint ? F.tint.a.light : INK.cold), F.cx - s, F.cy - s, s * 2, s * 2); const wk = smooth(3.5, 4.05, F.T); g.globalAlpha = min(1, core) * wk; g.drawImage(Sprites.glow(F.tint ? F.tint.b.light : INK.amber), F.cx - s, F.cy - s, s * 2, s * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
};

/* ============================================= 12  PORTAL VECTORS ======== */
const Portal = {
  build(q) {
    const r = rng(1234);
    this.rings = [[1.32, .22, -.24, 1.5, INK.pale], [1.62, 1.16, .5, -1.05, INK.violet], [2.05, .5, -.95, .72, INK.cold], [2.55, 1.34, -.12, -.5, INK.violet]].map(([rad, tilt, roll, sp, c]) => ({ rad, tilt, roll, sp, c, gaps: Array.from({ length: 5 }, () => [r() * TAU, .5 + r() * .9]) }));
    this.tendrils = Array.from({ length: q.tendrils }, (_, i) => ({ a: i / q.tendrils * TAU + r() * .5, l: .55 + r() * .9, w: r() < .5 ? 1 : -1, s: r() * 50, sp: .3 + r() * .5, c: r() < .3 ? INK.cyan : INK.violet }));
    const n = this.ns = q.streaks; this.st = new Float32Array(n * 6);
    for (let i = 0; i < n; i++) { const k = i * 6, d = r(), L = d < .58 ? 0 : d < .92 ? 1 : 2; this.st[k] = r() * TAU; this.st[k + 1] = L === 0 ? .9 + r() * 1.7 : L === 1 ? .32 + pow(r(), .7) * 1.3 : .2 + r() * .55; this.st[k + 2] = r() * 4200; this.st[k + 3] = L === 0 ? .15 + r() * .35 : L === 1 ? .4 + r() * r() * 1.9 : 1.1 + r(); this.st[k + 4] = r() * (L === 0 ? .55 : 1); this.st[k + 5] = L; /* far, middle, close to the lens */ }
    this.hoops = Array.from({ length: 9 }, (_, i) => ({ z: 700 + i * 620 + r() * 200, s: r() * 90, c: [INK.pale, INK.violet, INK.cyan][i % 3], r: .85 + r() * .3 }));
    this.fly = Array.from({ length: 84 }, () => ({ k: r(), a: r() * TAU, r: .26 + r() * .8, z: 500 + r() * 6200, v: .42 + r() * .5, h: r(), wx: (r() - .5) * 9, wy: (r() - .5) * 9, wz: (r() - .5) * 6, s: .8 + r() * 1.2 }));
  },

  /* Independent energy rings, each a tilted orbit in three dimensions */
  drawRings(g, F, front) {
    const P = F.P, V = F.V, vis = P.sing * smooth(2.15, 2.7, F.T) * (1 - smooth(3.35, 3.65, F.T)); if (vis < .01) return;
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    this.rings.forEach((o, ri) => {
      const R = P.Rp * o.rad * (1 + (1 - P.sing) * .8), ct = cos(o.tilt + F.py * .1 + sin(F.t * .3 + ri) * .06), st = sin(o.tilt), cr = cos(o.roll), sr = sin(o.roll), N = 72, spin = F.t * o.sp + F.T * o.sp * 1.4;
      for (let i = 0; i < N; i++) {
        const a = i / N * TAU, b = (i + 1.15) / N * TAU, m = sin(a); if ((m * st < 0) !== front) continue;
        let al = 0; for (const [ga, gw] of o.gaps) { let d = abs(((a - spin - ga) % TAU + TAU * 1.5) % TAU - Math.PI); al = max(al, 1 - smooth(gw * .3, gw, d)); }
        al *= .3 + .7 * abs(Noise.at(i * .3, F.t * .8 + ri * 9)) * 1.6; if (al < .03) continue;
        const w = 1 + Noise.at(i * .22 + ri * 5, F.t * .9) * .07, w2 = 1 + Noise.at((i + 1.15) * .22 + ri * 5, F.t * .9) * .07;
        const pt = (q, k) => { const x = cos(q) * R * k, y = sin(q) * R * k * ct, z = sin(q) * R * k * st, s = V.foc / (V.foc + z); return [F.cx + (x * cr - y * sr) * s, F.cy + (x * sr + y * cr) * s, s]; };
        const p = pt(a, w), q = pt(b, w2);
        g.globalAlpha = clamp(al * vis * .8); g.strokeStyle = rgba(o.c, 1); g.lineWidth = (1 + 1.5 * al) * p[2] * V.u * min(2.5, sqrt(P.zoom));
        g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke();
      }
    });
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },

  /* The eye of the "a". A pinhole singularity already waits inside the letter;
     it widens when the visitor comes close and clenches just before the break. */
  drawEye(g, F) {
    const V = F.V, T = F.T, vis = F.intro.name * (1 - smooth(1.2, 1.5, T)); if (vis < .01) return;
    const open = (30 + 16 * F.energyLag + 1.6 * sin(F.t * .9) - 11 * F.clench + 9 * F.eye) * lerp(1, .16, smooth(.5, 1.2, T)), R = open * V.S, N = 48, hz = a => 1 + (Noise.at(a / TAU * 8, F.t * .6, 7, 255) * .09);
    const G = R * 5.2; g.globalCompositeOperation = 'lighter'; g.globalAlpha = vis * (.2 + .3 * F.energyLag + F.P.crackLight * .6 + F.clench * .16 + F.eye * .55); g.drawImage(Sprites.glow(INK.pale), F.cx - G, F.cy - G, G * 2, G * 2);
    /* matter winding down into it */
    g.lineCap = 'round'; for (let k = 0; k < 5; k++) for (let i = 0; i < 16; i++) { const u = i / 16, r = R * lerp(1.05, 3.1, u), a = k / 5 * TAU + F.t * .5 + Math.log(r / R) * 2.4, r2 = R * lerp(1.05, 3.1, u + .07), a2 = k / 5 * TAU + F.t * .5 + Math.log(r2 / R) * 2.4, n = Noise.at(k * 3 + u * 3, F.t * .7); g.globalAlpha = clamp(vis * (1 - u) * (.3 + n * .5) * (.6 + F.energyLag * .6 + F.clench * .7 + F.eye * .5)); g.strokeStyle = k % 2 ? '#a98aff' : '#dfe4ff'; g.lineWidth = lerp(1.6, .5, u) * V.u; g.beginPath(); g.moveTo(F.cx + cos(a) * r, F.cy + sin(a) * r * .9); g.lineTo(F.cx + cos(a2) * r2, F.cy + sin(a2) * r2 * .9); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = vis; g.fillStyle = '#010103'; g.beginPath(); for (let i = 0; i <= N; i++) { const a = i / N * TAU, r = R * hz(a % TAU); i ? g.lineTo(F.cx + cos(a) * r, F.cy + sin(a) * r) : g.moveTo(F.cx + r, F.cy); } g.closePath(); g.fill();
    g.globalCompositeOperation = 'lighter'; for (const [w, al, c] of [[5, .16, '#8b48ff'], [1.1, .8, '#f3efff']]) { g.strokeStyle = c; g.lineWidth = w * V.u; g.globalAlpha = vis * clamp(al * (.6 + .4 * F.energyLag + .7 * F.eye)); g.stroke(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },

  /* Between the break and the singularity: one point of light too dense to stay light */
  drawSpark(g, F) {
    const V = F.V, T = F.T, v = smooth(1.22, 1.9, T) * (1 - smooth(2.15, 2.55, T)); if (v < .01) return; const f = .86 + .14 * Noise.at(F.t * 3, 5), R = V.M * lerp(.3, .11, smooth(1.2, 2.2, T)) * f, L = V.M * (.12 + .5 * v) * f;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = v * .8; g.drawImage(Sprites.glow(INK.violet), F.cx - R, F.cy - R, R * 2, R * 2); g.globalAlpha = v; g.drawImage(Sprites.glow([238, 234, 255]), F.cx - R * .3, F.cy - R * .3, R * .6, R * .6);
    /* light being drawn back in along curved field lines */
    g.lineCap = 'round'; g.strokeStyle = '#cdbcff'; for (let k = 0; k < 26; k++) { const h = k * 2.399, u = (F.t * .9 + T * 1.6 + k * .7549) % 1, r1 = L * pow(1 - u, 1.5) + 3, r2 = L * pow(max(0, 1 - u - .1), 1.5) + 2, a1 = h + Math.log(r1) * .5, a2 = h + Math.log(r2) * .5; g.globalAlpha = v * sin(u * Math.PI) * .55; g.lineWidth = (.5 + u * 1.3) * V.u; g.beginPath(); g.moveTo(F.cx + cos(a1) * r1, F.cy + sin(a1) * r1 * .7); g.lineTo(F.cx + cos(a2) * r2, F.cy + sin(a2) * r2 * .7); g.stroke(); }
    g.globalAlpha = v * .7; g.drawImage(Sprites.glow(INK.cold), F.cx - L, F.cy - 2.2 * V.u, L * 2, 4.4 * V.u);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },

  /* The shock front: a torn filament of light, never a clean circle */
  drawShock(g, F) {
    const P = F.P, V = F.V, T = F.T; if (!P.shockR || T > 2.2) return; const vis = (1 - smooth(1.5, 2.2, T)) * smooth(1.2, 1.24, T), N = 150; g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const [k, w, al, c] of [[1, 1.4, .9, '#f2edff'], [.985, 9, .16, '#8b48ff'], [.9, 1, .4, '#7fdcff'], [.8, .8, .28, '#c8b4ff']]) {
      g.strokeStyle = c; for (let i = 0; i < N; i++) { const a = i / N * TAU, b = a + TAU / N * 1.1, n = Noise.at(i / N * 16, k * 40 + T * .8, 15, 255); if (n < -.02) continue; const f = q => P.shockR * k * (1 + Noise.at(q / TAU * 8, k * 9 + T, 7, 255) * .16), r1 = f(a), r2 = f(b % TAU); g.globalAlpha = clamp(vis * al * n * 2); g.lineWidth = w * V.u * (.5 + n); g.beginPath(); g.moveTo(F.cx + cos(a) * r1, F.cy + sin(a) * r1 * .82); g.lineTo(F.cx + cos(b) * r2, F.cy + sin(b) * r2 * .82); g.stroke(); }
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },

  /* The sharp lip of the event horizon, brighter on the approaching side */
  drawHorizon(g, F) {
    const P = F.P, V = F.V, vis = P.sing * (1 - smooth(3.4, 3.7, F.T)); if (vis < .02) return;
    g.globalCompositeOperation = 'lighter'; const N = 120;
    for (const [w, al, c, o] of [[7, .16, INK.violet, 1.012], [2.6, .42, INK.pale, 1.004], [1, .95, [255, 252, 246], 1]]) for (let i = 0; i < N; i++) {
      const a = i / N * TAU, b = (i + 1.1) / N * TAU, r1 = P.Rp * Field.horizon(a, F) * o, r2 = P.Rp * Field.horizon(b % TAU, F) * o, beam = .22 + .78 * pow(.5 - .5 * cos(a - 2.7 + sin(F.t * .4) * .4 + Math.PI), 1.7);
      g.globalAlpha = al * vis * beam; g.strokeStyle = rgba(c, 1); g.lineWidth = w * V.u * min(3, sqrt(P.zoom));
      g.beginPath(); g.moveTo(F.cx + cos(a) * r1, F.cy + sin(a) * r1); g.lineTo(F.cx + cos(b) * r2, F.cy + sin(b) * r2); g.stroke();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },

  /* Tendrils: Bézier limbs whose control points drift through noise */
  drawTendrils(g, F) {
    const P = F.P, V = F.V, vis = smooth(2.2, 2.9, F.T) * (1 - smooth(3.3, 3.6, F.T)); if (vis < .01) return;
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const t of this.tendrils) {
      const pulse = .35 + .65 * smooth(-.25, .55, Noise.at(F.t * t.sp * 1.3, t.s)); const a = t.a + F.t * .16 * t.w + Noise.at(F.t * .3, t.s + 7) * .5, L = P.Rp * (1.1 + t.l * 1.7) * vis * (.6 + pulse * .6);
      const r0 = P.Rp * Field.horizon((a % TAU + TAU) % TAU, F), n = q => Noise.at(F.t * .7 + q, t.s + q * 3);
      const at = (rr, o) => [F.cx + cos(a + o) * rr, F.cy + sin(a + o) * rr * .94];
      const p0 = at(r0 * .97, 0), p1 = at(r0 + L * .28, t.w * (.24 + n(1) * .4)), p2 = at(r0 + L * .62, t.w * (.62 + n(2) * .7)), p3 = at(r0 + L * .86, t.w * (1.05 + n(3) * .8));
      const seg = 18; let q = p0;
      for (let i = 1; i <= seg; i++) {
        const u = i / seg, v = 1 - u, b0 = v * v * v, b1 = 3 * v * v * u, b2 = 3 * v * u * u, b3 = u * u * u, j = (Noise.at(i * .9, F.t * 2.2 + t.s) * 9 * u) * V.u;
        const p = [p0[0] * b0 + p1[0] * b1 + p2[0] * b2 + p3[0] * b3 + j, p0[1] * b0 + p1[1] * b1 + p2[1] * b2 + p3[1] * b3 - j], fade = pow(v, 1.25) * pulse * vis;
        g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(p[0], p[1]);
        g.strokeStyle = rgba(t.c, 1); g.globalAlpha = fade * .16; g.lineWidth = (11 * v + 2) * V.u; g.stroke();
        g.strokeStyle = '#f1ebff'; g.globalAlpha = fade * .85; g.lineWidth = (2.3 * v + .35) * V.u; g.stroke(); q = p;
      }
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },

  /* Real perspective: x = X·f/z. Streak length is the distance covered in one exposure. */
  drawTravel(g, F, q) {
    const P = F.P, V = F.V, vis = smooth(3.12, 3.5, F.T) * (1 - smooth(4.75, 5.15, F.T)); if (vis < .01) return;
    const Z = P.travel * 2600 + F.t * 40, foc = V.M * .62, R = V.M * .5, blur = 24 + 330 * P.speed, warm = smooth(3.9, 4.6, F.T), n = floor(this.ns * Quality.density), A = this.st, LEN = 4200, sway = z => z * z * 1.1e-6;
    const clipR = P.exitR;                                                                  // nothing is drawn over the city once it opens
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt';
    const tint = F.tint, cols = tint ? [[tint.a.mid, -1], [tint.b.mid, 1], [tint.b.light, 0]] : [[[255, 92, 150], -1], [[96, 232, 255], 1], [warm > .5 ? [255, 214, 170] : [236, 232, 255], 0]], ca = 1.4 + 5 * P.speed;
    for (const [c, off] of cols) {
      g.strokeStyle = rgba(c, 1); if (off && q.dpr <= 1 && q.rings === 0) continue;
      for (let i = 0; i < n; i++) {
        const k = i * 6, L = A[k + 5]; if (L === 2 && off) continue; let z = ((A[k + 2] - Z * (L === 0 ? .52 : L === 1 ? 1 : 1.75)) % LEN + LEN) % LEN + 40; const z2 = z + blur * A[k + 3], s1 = foc / z, s2 = foc / z2, a = A[k] + z * .00012 * P.twist, rr = A[k + 1] * R * 1.6;
        const e1 = rr * s1, e2 = rr * s2; if (e2 > V.D * .75 || e1 < clipR) continue; const cs = cos(a), sn = sin(a), ox = P.swayX * sway(z), oy = P.swayY * sway(z);
        const o = off * ca * e1 / V.M; const near = 1 - z / LEN; g.globalAlpha = clamp(near * near * vis * (.18 + A[k + 4] * .9) * (off ? .55 : 1) * (L === 2 ? .3 : 1)); if (L === 2) {                                                     // closest layer: far out of focus, a soft smear and no edge
          const a1 = e1 + o, a2 = max(e2, clipR) + o, hl = abs(a1 - a2) * .62 + 4, hw = min(20, (4 + s1 * 6) * V.u), mid = (a1 + a2) / 2; g.save(); g.translate(F.cx + ox + cs * mid, F.cy + oy + sn * mid); g.rotate(a); g.globalAlpha = min(1, g.globalAlpha * 2.2); g.drawImage(Sprites.glow(c), -hl, -hw, hl * 2, hw * 2); g.restore(); continue;
        }
        g.lineWidth = min(5, (.5 + s1 * (L ? 1.1 : .7)) * V.u);
        g.beginPath(); g.moveTo(F.cx + ox + cs * (e1 + o), F.cy + oy + sn * (e1 + o)); g.lineTo(F.cx + ox + cs * (max(e2, clipR) + o), F.cy + oy + sn * (max(e2, clipR) + o)); g.stroke();
      }
    }
    /* energy waves: torn hoops rushing past */
    for (const h of this.hoops) {
      const z = ((h.z - Z * .8) % 5600 + 5600) % 5600 + 60, s = foc / z, r = h.r * R * 1.75 * s; if (r > V.D || r < clipR) continue; const al = pow(1 - z / 5660, 2.2) * vis * .75;
      g.strokeStyle = rgba(tint ? tint.b.light : warm > .02 ? [lerp(h.c[0], 255, warm), lerp(h.c[1], 176, warm), lerp(h.c[2], 104, warm)].map(round) : h.c, 1); const N = 44;
      for (let i = 0; i < N; i++) { const u = Noise.at(i / N * 16, h.s + F.t * .4, 15, 255); if (u < -.12) continue; const a = i / N * TAU + h.s, b = a + TAU / N * 1.05, k = 1 + u * .12; g.globalAlpha = clamp(al * (u + .3)); g.lineWidth = (1 + 5 * s * u) * V.u; g.beginPath(); g.moveTo(F.cx + cos(a) * r * k, F.cy + sin(a) * r * k); g.lineTo(F.cx + cos(b) * r * k, F.cy + sin(b) * r * k); g.stroke(); }
    }
    g.globalCompositeOperation = 'source-over';
    /* pieces of the name fall through with the visitor and are overtaken */
    const S = Fracture.shards; if (S.length) for (const f of this.fly) {
      const z = f.z - Z * f.v; if (z < 60 || z > 5200) continue; const s = foc / z, e = f.r * R * 1.5 * s; if (e > V.D || e < clipR) continue;
      drawShard(g, S[f.k * S.length | 0], F.cx + cos(f.a) * e, F.cy + sin(f.a) * e, s * 2.1 * f.s * V.S, f.wx * F.T, f.wy * F.T, f.wz * F.T, clamp(3 * (1 - z / 5200)) * clamp((z - 60) / 160) * vis, .22 + .4 * f.h + .4 * P.core, 0, 0);
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  }
};

/* One fragment: rotate in 3D, project, draw its own piece of the lettering.
   A flat piece in 3D is an affine image on screen, so setTransform is exact
   up to the small perspective change across the piece itself. */
function drawShard(g, s, X, Y, sc, ax, ay, az, alpha, heat, stretch, dir) {
  const cx = cos(ax), sx = sin(ax), cy = cos(ay), sy = sin(ay), cz = cos(az), sz = sin(az), k = sc / Type.scale;
  let a = cy * cz * k, b = cy * sz * k, c = (sx * sy * cz - cx * sz) * k, d = (sx * sy * sz + cx * cz) * k;
  if (stretch > .001) {                                                                     // tidal stretching toward the singularity
    const ux = cos(dir), uy = sin(dir), m = stretch, n = 1 / sqrt(1 + stretch) - 1, t = (p, q) => { const al = p * ux + q * uy, pe = -p * uy + q * ux; return [p + ux * al * m - uy * pe * n, q + uy * al * m + ux * pe * n]; };
    [a, b] = t(a, b); [c, d] = t(c, d);
  }
  const nz = cx * cy;                                                                       // facing ratio
  g.setTransform(a, b, c, d, X, Y); g.globalAlpha = alpha;
  g.drawImage(Fracture.atlas, s.u, s.v, s.w, s.h, -s.px, -s.py, s.w, s.h);
  const gl = pow(max(0, sin(ax * 1.1 + ay * .7 + .4)), 9) * (1 - abs(nz) * .3);
  if (gl > .04 || heat > .02) {
    g.globalCompositeOperation = 'lighter';
    if (gl > .04) { g.globalAlpha = clamp(gl * alpha * .9); g.drawImage(Fracture.glint, s.u, s.v, s.w, s.h, -s.px, -s.py, s.w, s.h); }
    if (heat > .02) { g.globalAlpha = clamp(heat * alpha); g.drawImage(Fracture.hot, s.u, s.v, s.w, s.h, -s.px, -s.py, s.w, s.h); }
    g.globalCompositeOperation = 'source-over';
  }
}

/* ---------------------------------------------- the nickname, drawn live -- */
const NameView = {
  arcs: [], hot: { x: 600, y: 300, a: 0 },
  size(V) {
    /* soft silhouettes of the word: one to darken space behind it, one to light it */
    const w = 260, h = 150, c = makeCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true }), k = 200 / NAME.w;
    g.setTransform(k, 0, 0, k, 30, 28); Type.letters.forEach(L => g.fill(L.path));
    const im = g.getImageData(0, 0, w, h), a = new Float32Array(w * h), wide = new Float32Array(w * h);
    for (let i = 0; i < a.length; i++) a[i] = wide[i] = im.data[i * 4 + 3]; boxBlur(a, w, h, 3); boxBlur(wide, w, h, 9);
    const tint = (f, r2, g2, b2, m) => { const o = makeCanvas(w, h), og = o.getContext('2d'), oi = og.createImageData(w, h); for (let i = 0; i < f.length; i++) { oi.data[i * 4] = r2; oi.data[i * 4 + 1] = g2; oi.data[i * 4 + 2] = b2; oi.data[i * 4 + 3] = min(255, f[i] * m); } og.putImageData(oi, 0, 0); return o; };
    this.shade = tint(a, 2, 2, 4, 1.25); this.under = tint(wide, 122, 78, 255, 1.3); this.sb = [-30 / k, -28 / k, w / k, h / k];
    const s = min(1, 900 / (NAME.w * V.S)); this.rs = V.S * s; this.refl = makeCanvas((NAME.w + 40) * this.rs, (NAME.h + 40) * this.rs); this.env = makeCanvas(256, 124);
    this.rays = makeCanvas(V.W / 4, V.H / 4); this.rays2 = makeCanvas(V.W / 4, V.H / 4);
    this.rg = scaled(this.rays, .25); this.r2g = this.rays2.getContext('2d');
  },

  step(F) {
    const V = F.V, m = F.mouse, live = 1 - smooth(0, .3, F.T), dt = F.dt;
    F.energy = 0;
    const nx = (m.x - V.nx) / V.S, ny = (m.y - V.ny) / V.S; F.nameX = nx; F.nameY = ny;
    Type.letters.forEach((L, i) => {
      const b = L.body, dx = max(b[0] - nx, 0, nx - b[2]), dy = max(b[1] - ny, 0, ny - b[3]), d = hypot(dx, dy);
      const want = (m.in ? smooth(330, 10, d) : F.focus ? .75 : 0) * live;
      L.energy = approach(L.energy, want, want > L.energy ? 4.5 : 1.7, dt); F.energy = max(F.energy, L.energy);
      /* each letter is its own body on its own spring */
      const ax = m.in ? clamp((nx - L.cx) / 420, -1, 1) : 0, ay = m.in ? clamp((ny - L.cy) / 420, -1, 1) : 0, still = F.reduced ? 0 : 1;
      const tx = (ax * 15 * L.energy + (i - 1) * 9 * F.energyLag + sin(F.t * .37 + i * 1.9) * 2.2 * still - F.px * 7) * live, ty = (ay * 12 * L.energy + sin(F.t * .52 + i * 2.3) * 5.5 * still - F.py * 6) * live, tr = (ax * ay * .012 + (i - 1) * .006 * L.energy + sin(F.t * .29 + i) * .0026 * still) * live;
      const st = 46, dm = exp(-7.5 * dt); L.vx = (L.vx + (tx - L.x) * st * dt) * dm; L.vy = (L.vy + (ty - L.y) * st * dt) * dm; L.vr = (L.vr + (tr - L.r) * st * dt) * dm;
      L.x += L.vx * dt * 6; L.y += L.vy * dt * 6; L.r += L.vr * dt * 6;
      if (F.T > .3) { const k = 1 - smooth(.3, .42, F.T); L.x *= k; L.y *= k; L.r *= k; }                    // locked in place before anything breaks
    });
    F.energyLag = approach(F.energyLag || 0, F.energy, 3, dt);
    /* fractures wake up near the pointer */
    let hot = null, hd = 1e9; for (const e of Fracture.edges) {
      if (!e.inside) continue; const L = Type.letters[e.letter]; let w = 0;
      if (L.energy > .05 && m.in) { const d = hypot(e.mx - nx, e.my - ny); if (d < hd) { hd = d; hot = e; } w = d < 190 ? pow(1 - d / 190, 1.5) * L.energy * e.w : 0; } else if (F.focus) w = e.rest * .7 * live;
      if (w || e.heat > .004) e.heat = approach(e.heat, w * live, w > e.heat ? 7 : 1.6, dt); else e.heat = 0;
    }
    /* energy gathers at the point of metal nearest to the pointer, and slides along it */
    const H = this.hot, hw = hot && F.energy > .04 ? smooth(230, 20, hd) * F.energy * live : 0; if (hot) { const jump = H.a < .02; H.x = jump ? hot.mx : approach(H.x, hot.mx, 11, dt); H.y = jump ? hot.my : approach(H.y, hot.my, 11, dt); } H.a = approach(H.a, hw, 7, dt);
    /* small discharges between the pointer and the metal */
    if (F.energy > .42 && m.in && !F.reduced && F.t > (this.nextArc || 0) && F.T === 0) {
      this.nextArc = F.t + .16 + Math.random() * .5;
      for (let k = 0; k < 14; k++) { const e = Fracture.edges[Math.random() * Fracture.edges.length | 0]; if (!e.inside) continue; const d = hypot(e.mx - nx, e.my - ny); if (d > 60 && d < 300) { this.arcs.push({ x: e.mx, y: e.my, born: F.t, s: Math.random() * 99, l: .22 + Math.random() * .16 }); e.heat = 1; break; } }
    }
    this.arcs = this.arcs.filter(a => F.t - a.born < a.l);
  },

  place(g, F, L) {
    const V = F.V, S = V.S * (1 + .012 * (F.energyLag || 0)), c = cos(L.r) * S, s = sin(L.r) * S, ox = V.nx + (L.cx + L.x) * V.S, oy = V.ny + (L.cy + L.y) * V.S;
    g.setTransform(c, s, -s, c, ox - L.cx * c + L.cy * s, oy - L.cx * s - L.cy * c);
  },

  /* glowing cracks of one letter, grouped by strength so each group is one stroke call */
  cracks(g, F, li, gain) {
    const T = F.T, grow = T > .38, P = F.P, w = 1 + 1.1 * P.crack;
    const groups = [[], [], [], []];
    for (const e of Fracture.edges) {
      if (!e.inside || e.letter !== li) continue;
      let v = e.rest * (.1 + .13 * (1 + sin(e.ph * 2.2 - F.t * 1.5))) * F.intro.name + e.heat * .95, p = 1;
      if (grow) { const q = clamp((T - e.t0) / (e.t1 - e.t0)); if (q > 0) { v = max(v, (.1 + .2 * e.w * .5 + e.flow * 1.25) * (.55 + .45 * P.crack) * (1 + .16 * sin(F.t * 5 + e.ph * 3))); if (q < 1 && e.rest * .2 + e.heat < .3) p = q; } }
      if (v < .035) continue; groups[v < .17 ? 0 : v < .38 ? 1 : v < .7 ? 2 : 3].push(e, p);
    }
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
    groups.forEach((G, k) => {
      if (!G.length) return; g.beginPath();
      for (let i = 0; i < G.length; i += 2) {
        const L = G[i].line, p = G[i + 1], n = L.length - 1;
        if (p >= 1) { g.moveTo(L[0][0], L[0][1]); for (let q = 1; q <= n; q++) g.lineTo(L[q][0], L[q][1]); }
        else { const f = G[i].flip, at = j => L[f ? n - j : j], end = p * n; g.moveTo(at(0)[0], at(0)[1]); for (let q = 1; q <= n; q++) { if (q <= end) g.lineTo(at(q)[0], at(q)[1]); else { const u = end - (q - 1), a = at(q - 1), b = at(q); g.lineTo(lerp(a[0], b[0], u), lerp(a[1], b[1], u)); break; } } }
      }
      const a = [.13, .3, .62, 1][k] * gain, wd = [.6, .75, 1, 1.7][k];
      g.globalAlpha = a * .17; g.strokeStyle = '#7a35ff'; g.lineWidth = 15 * w * wd * .7; g.stroke();
      g.globalAlpha = a * .42; g.strokeStyle = '#a77bff'; g.lineWidth = 4.8 * w * wd * .7; g.stroke();
      g.globalAlpha = a; g.strokeStyle = '#f0ebff'; g.lineWidth = 1.2 * w * wd * .8; g.stroke();
    });
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },

  /* Volumetric light. A lamp behind the word is masked by the letters, then
     smeared away from the eye of the "a" by repeated scaling. The dark gaps in
     the result are the shadows the letters cast through the dust. */
  drawRays(g, F, q) {
    const P = F.P, V = F.V, s = this.rays, w = s.width, h = s.height; if (!q.rays || F.T > 2.5) return;
    const power = (F.intro.name * (.34 + .5 * F.energyLag) * (1 - .8 * P.silence) + P.crackLight * 1.1 + F.eye * .5) * (1 - .72 * smooth(1.25, 1.6, F.T)) * (1 - smooth(1.7, 2.4, F.T)); if (power < .02) return;
    const r = this.rg; r.setTransform(1, 0, 0, 1, 0, 0); r.globalCompositeOperation = 'source-over'; r.globalAlpha = 1; r.fillStyle = '#000'; r.fillRect(0, 0, V.W, V.H);
    r.globalCompositeOperation = 'lighter'; const R = 200 * V.S; r.globalAlpha = .5; r.drawImage(Sprites.glow(INK.cold), F.cx - R, F.cy - R, R * 2, R * 2); r.globalAlpha = .4; r.drawImage(Sprites.glow(INK.violet), F.cx - R * 3, F.cy - R * 1.9, R * 6, R * 3.8);
    r.globalCompositeOperation = 'source-over'; r.globalAlpha = 1; r.fillStyle = '#000';
    if (F.T < 1.2) { for (const L of Type.letters) { this.place(r, F, L); r.fill(L.path); } if (P.crack > 0 || F.energyLag > .1) Type.letters.forEach((L, i) => { this.place(r, F, L); this.cracks(r, F, i, 1); }); }
    r.setTransform(1, 0, 0, 1, 0, 0);
    const cx = F.cx / 4, cy = F.cy / 4, t = this.r2g; let a = s, b = this.rays2;
    for (const k of [1.045, 1.09, 1.19, 1.4]) { const o = b === s ? r : t; if (o === r) { r.globalAlpha = 1; r.globalCompositeOperation = 'source-over'; r.drawImage(a, 0, 0, V.W, V.H); r.globalAlpha = .5; r.drawImage(a, (cx - cx * k) * 4, (cy - cy * k) * 4, V.W * k, V.H * k); r.globalAlpha = 1; } else { t.globalAlpha = 1; t.drawImage(a, 0, 0); t.globalAlpha = .5; t.drawImage(a, cx - cx * k, cy - cy * k, w * k, h * k); } [a, b] = [b, a]; }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = clamp(power); g.drawImage(a, 0, 0, V.W, V.H); if (power > 1) { g.globalAlpha = clamp(power - 1); g.drawImage(a, 0, 0, V.W, V.H); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },

  drawShade(g, F) {
    if (F.T > 1.9) return; const V = F.V, [x, y, w, h] = this.sb, k = F.intro.name * (1 - smooth(1.25, 1.8, F.T));
    g.setTransform(V.S, 0, 0, V.S, V.nx, V.ny); g.globalAlpha = .86 * k; g.drawImage(this.shade, x, y, w, h);
    g.globalCompositeOperation = 'lighter'; const n = .5 + .5 * Noise.at(F.t * .5, 3); g.globalAlpha = clamp((.05 + .06 * n + .17 * F.energyLag + F.P.crackLight * .26) * k); g.drawImage(this.under, x, y + 14, w, h);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },

  drawLetters(g, F, q) {
    const V = F.V, P = F.P, vis = F.intro.name, m = F.mouse; if (vis < .005) return;
    const key = -2.15 + .75 * sin(F.t * .17), eye = P.crackLight + F.eye * .75;
    for (const L of Type.letters) {
      this.place(g, F, L); g.globalAlpha = clamp(vis * 2); g.drawImage(L.base, L.ox, L.oy, L.w, L.h);
      const mx = m.x - (V.nx + L.cx * V.S), my = m.y - (V.ny + L.cy * V.S);
      lightWeights(key, (.3 + .7 * vis) * F.intro.key * (1 - .74 * P.silence)); lightWeights(key + Math.PI * .92, .2 * vis, true);
      if (L.energy > .02) lightWeights(atan2(my, mx), L.energy * .36, true); if (eye > .02) lightWeights(atan2(NAME.cy - L.cy, NAME.cx - L.cx + .01), eye * .8, true);
      g.globalCompositeOperation = 'lighter';
      for (let a = 0; a < LIGHTS; a++) { let w = lightW[a]; if (w < .02) continue; g.globalAlpha = min(1, w); g.drawImage(L.light[a], L.ox, L.oy, L.w, L.h); if (w > 1) { g.globalAlpha = min(1, w - 1); g.drawImage(L.light[a], L.ox, L.oy, L.w, L.h); } }
      /* edge light, then the two colour planes pulling apart */
      g.globalAlpha = clamp((.1 + .12 * sin(F.t * .6 + L.cx) * .5 + .45 * L.energy + eye * .5) * vis); g.drawImage(L.rim, L.ox, L.oy, L.w, L.h);
      const o = (1 + 4.5 * L.energy + 7 * P.crack + P.silence * 1.5) * ZAY_CONFIG.intensity.chroma; g.globalAlpha = clamp((.16 + .42 * L.energy + .4 * P.crack) * vis);
      g.drawImage(L.rimR, L.ox - o, L.oy, L.w, L.h); g.drawImage(L.rimC, L.ox + o, L.oy, L.w, L.h);
      g.globalCompositeOperation = 'source-over';
    }
    this.reflection(g, F);
    Type.letters.forEach((L, i) => { this.place(g, F, L); g.save(); g.clip(L.path); this.cracks(g, F, i, 1); g.restore(); });
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    const h = this.hot; if (h.a > .02) {
      const x = V.nx + h.x * V.S, y = V.ny + h.y * V.S, R = 62 * V.S; g.globalCompositeOperation = 'lighter'; g.globalAlpha = h.a * .5; g.drawImage(Sprites.glow(INK.pale), x - R, y - R, R * 2, R * 2);
      g.fillStyle = '#efeaff'; for (let k = 0; k < 9; k++) { const u = (F.t * (.5 + k * .043) + k * .377) % 1, d = (1 - u) * (1 - u) * 88 * V.S, a = k * 2.4 + u * 2.2, sz = (1 + u) * V.u; g.globalAlpha = h.a * sin(u * Math.PI) * .75; g.fillRect(x + cos(a) * d - sz / 2, y + sin(a) * d - sz / 2, sz, sz); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    this.drawArcs(g, F);
  },

  /* The metal mirrors the nebula and the travelling light sweep */
  reflection(g, F) {
    const e = this.env, eg = e.getContext('2d'), r = this.refl, rg = r.getContext('2d'), k = this.rs, V = F.V, w = e.width, h = e.height;
    eg.globalCompositeOperation = 'source-over'; eg.globalAlpha = 1; eg.drawImage(Backdrop.nebula, 260 + F.px * 90 + sin(F.t * .05) * 80, 120 + F.py * 60, 512, 250, 0, 0, w, h);
    eg.globalCompositeOperation = 'lighter'; eg.globalAlpha = .8; eg.drawImage(e, 0, 0); eg.drawImage(e, 0, 0);
    const c = Idle.at('sweep', F), sw = Idle.on.sweep; if (c >= 0) { const q = c * c * (3 - 2 * c), x = lerp(-90, w + 90, sw.dir > 0 ? q : 1 - q), b = 34 * sw.w, gr = eg.createLinearGradient(x - b, 0, x + b, sw.tilt); gr.addColorStop(0, 'rgba(200,212,255,0)'); gr.addColorStop(.44, 'rgba(214,222,255,.35)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(.56, 'rgba(214,222,255,.35)'); gr.addColorStop(1, 'rgba(200,212,255,0)');
    eg.globalAlpha = 1 - .9 * F.P.silence; eg.fillStyle = gr; eg.fillRect(0, 0, w, h); }
    if (F.energyLag > .02 && F.mouse.in) { const s = 74, mx = F.nameX / NAME.w * w, my = F.nameY / NAME.h * h; let best = Type.letters[0]; for (const L of Type.letters) if (L.energy > best.energy) best = L;
      /* brushed metal answers a lamp with a streak across the direction it comes from */
      const an = atan2(F.nameY - best.cy, F.nameX - best.cx) + Math.PI / 2; eg.save(); eg.translate(mx, my); eg.rotate(an); eg.globalAlpha = clamp(F.energyLag * .62); eg.scale(1.75, .6); eg.drawImage(Sprites.glow(INK.pale), -s, -s, s * 2, s * 2); eg.scale(.7, .28); eg.drawImage(Sprites.glow(INK.silver), -s, -s, s * 2, s * 2); eg.restore(); }
    rg.setTransform(1, 0, 0, 1, 0, 0); rg.globalCompositeOperation = 'source-over'; rg.clearRect(0, 0, r.width, r.height);
    for (const L of Type.letters) { rg.setTransform(k, 0, 0, k, (20 + L.x) * k, (20 + L.y) * k); rg.drawImage(L.gloss, L.ox, L.oy, L.w, L.h); }
    rg.setTransform(1, 0, 0, 1, 0, 0); rg.globalCompositeOperation = 'source-in'; rg.drawImage(e, 0, 0, r.width, r.height);
    g.setTransform(V.S, 0, 0, V.S, V.nx, V.ny); g.globalCompositeOperation = 'lighter'; g.globalAlpha = clamp(F.intro.name * F.intro.key); g.drawImage(r, -20, -20, NAME.w + 40, NAME.h + 40); g.globalCompositeOperation = 'source-over';
  },

  drawArcs(g, F) {
    if (!this.arcs.length) return; const V = F.V, m = F.mouse; g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const a of this.arcs) {
      const age = (F.t - a.born) / a.l, al = pow(1 - age, 1.4) * smooth(0, .12, age), x0 = V.nx + a.x * V.S, y0 = V.ny + a.y * V.S, x1 = a.tx === undefined ? m.x : V.nx + a.tx * V.S, y1 = a.tx === undefined ? m.y : V.ny + a.ty * V.S, dx = x1 - x0, dy = y1 - y0, L = hypot(dx, dy) || 1, n = 11;
      g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i < n; i++) { const t = i / n, o = Noise.at(i * 1.7 + a.s, a.s + age * 1.5) * L * .16 * sin(t * Math.PI); g.lineTo(x0 + dx * t - dy / L * o, y0 + dy * t + dx / L * o); } g.lineTo(x1, y1);
      g.strokeStyle = '#8b4dff'; g.lineWidth = 7 * V.u; g.globalAlpha = al * .16; g.stroke(); g.strokeStyle = '#efe9ff'; g.lineWidth = 1.1 * V.u; g.globalAlpha = al * .85; g.stroke();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },

  /* Fragment motion is closed-form in T, so it can be scrubbed either way:
       burst   p = p0 + v·(1 - e^-kt)/k          drag-limited launch
       orbit   r = R0·(1 - u)^0.8, angle ~ -ln(1 - u)   faster as it falls
     and the two are blended while gravity takes over.                         */
  drawShards(g, F, back) {
    const T = F.T, V = F.V, S = V.S, P = F.P, { cosT, sinT, cosR, sinR } = F.plane, drift = sin(F.t * .32) * .12; this.tick = (this.tick || 0) + 1; if (T < 1.2 || T > 3.7) return;
    for (const s of Fracture.shards) {
      const tau = max(0, T - s.birth), x0 = V.nx + s.cx * S, y0 = V.ny + s.cy * S; let x = x0, y = y0, z = 0, ax = 0, ay = 0, az = 0, sc = S, heat, stretch = 0, dir = 0;
      if (tau <= 0) { if (back) continue; const j = smooth(.14, 0, s.birth - T) * 2.2 * S; x += Noise.at(F.t * 21, s.r1 * 90) * j; y += Noise.at(F.t * 21, s.r2 * 90) * j; heat = .95; }
      else {
        const e = (1 - exp(-2.1 * tau)) / 2.1, sp = (1 - exp(-1.1 * tau)) / 1.1 + tau * .16;
        let ex = s.vx * e * S * 1.15, ey = s.vy * e * S * 1.15 + tau * tau * 16 * S, ez = s.vz * e * S; x += ex; y += ey; z = ez; ax = s.wx * sp; ay = s.wy * sp; az = s.wz * sp;
        heat = exp(-tau * 2.6) * .95 + .05;
        const g0 = 1.98 + s.r3 * .28, ta = 2.95 + s.r4 * .5, u = clamp((T - g0) / (ta - g0)); if (u >= 1) continue;
        if (u > 0) {
          const w = smooth(0, .42, u), qx = x - F.cx, qy = y - F.cy, th = atan2(qy * 1.15 + z * .55, qx), R0 = clamp(hypot(qx, qy, z * .6), 190 * S, 900 * S), r = R0 * pow(1 - u, .8) + P.Rp / P.zoom * .5 * u, a = th - Math.log(1 - .985 * u) * (.95 + s.r1 * .55) + drift * w;
          const ox = r * cos(a), od = r * sin(a), oh = (s.r2 - .5) * .24 * r, oz = od * cosT - oh * sinT, oy = od * sinT * 1.7 + oh * cosT;
          x = lerp(x, F.cx + ox * cosR - oy * sinR, w); y = lerp(y, F.cy + ox * sinR + oy * cosR, w); z = lerp(z, oz, w);
          stretch = pow(u, 5) * 3.4; dir = atan2(F.cy - y, F.cx - x); sc *= 1 - .66 * smooth(.55, 1, u); heat = max(heat, smooth(.35, .95, u) * .9, P.light * .34 * exp(-hypot(x - F.cx, y - F.cy) / (420 * S)));
        }
      }
      if ((z > 0) !== back && tau > 0) continue; if (tau <= 0 && back) continue;
      const p = V.foc / max(V.foc * .18, V.foc + z); x = F.cx + (x - F.cx) * p; y = F.cy + (y - F.cy) * p;
      if (P.zoom > 1) { x = F.cx + (x - F.cx) * P.zoom; y = F.cy + (y - F.cy) * P.zoom; }
      if (x < -200 || y < -200 || x > V.W + 200 || y > V.H + 200) continue;
      if (stretch > .004 || heat > .3 && tau > .05) {                                           // a thread of light along the path just travelled
        const o = s._k === this.tick - 2 && s._z > 0 ? s : null, dx = o ? x - s._x : 0, dy = o ? y - s._y : 0, l = hypot(dx, dy);
        if (l > .6 && l < 160) { const m = min(9, 70 * V.u / l * min(1, l / 9)); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#a585ff'; g.lineWidth = max(.7, 1.6 * p * V.u); g.globalAlpha = clamp(heat * .5); g.beginPath(); g.moveTo(x, y); g.lineTo(x - dx * m, y - dy * m); g.stroke(); g.globalCompositeOperation = 'source-over'; }
      }
      s._x = x; s._y = y; s._z = 1; s._k = this.tick;
      drawShard(g, s, x, y, sc * p, ax, ay, az, clamp(1.15 - max(0, p - 1.7) * .6), heat, stretch, dir);
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  }
};

/* A context whose setTransform works in CSS pixels whatever the buffer scale. */
function scaled(c, k) {
  const g = c.getContext('2d'), raw = g.setTransform.bind(g); g.setTransform = (a, b, cc, d, e, f) => raw(a * k, b * k, cc * k, d * k, e * k, f * k); g.setTransform(1, 0, 0, 1, 0, 0); return g;
}

/* ================================= 13  DIMENSION 01, CYBER REALITY ======= */
/* A street in true perspective, seen from inside the place where the tunnel
   ends. The drawn city below is there from the first moment; the painted one
   replaces it as soon as it has loaded, and is what visitors normally see. */
const City = {
  HY: .56, CAM: 74, tex: [], towers: [],
  async build() {
    const r = rng(2077); this.tex = [];
    for (let k = 0; k < 7; k++) {
      const w = 160, h = 900, c = makeCanvas(w, h), g = c.getContext('2d'); g.fillStyle = ['#0a1216', '#0c1113', '#0b1519', '#110f10', '#0a1014', '#0d1518', '#0f1214'][k]; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '42,60,66'},${r() * .22})`; if (r() < .5) g.fillRect(r() * w, 0, 2 + r() * 14, h); else g.fillRect(0, r() * h, w, 2 + r() * 22); }
      const cw = [10, 9, 16, 12, 9, 22, 11][k], ch = [13, 15, 11, 19, 12, 14, 26][k], warm = r() < .6, dens = [.24, .3, .24, .2, .3, .28, .2][k];
      for (let y = 6; y < h - 10; y += ch) {
        const floor1 = r() < .07 ? .95 : r() < .3 ? .02 : dens;
        for (let x = 4; x < w - cw; x += cw) { if (r() > floor1) { g.fillStyle = 'rgba(80,112,122,.07)'; g.fillRect(x, y, cw * .62, ch * .5); continue; } const b = .25 + r() * r() * .75, t = r(); g.fillStyle = t < (warm ? .74 : .3) ? `rgba(255,${170 + r() * 50 | 0},${98 + r() * 50 | 0},${b})` : `rgba(${150 + r() * 40 | 0},${222 + r() * 20 | 0},232,${b * .8})`; g.fillRect(x, y, cw * .62, ch * .5); }
      }
      if (k === 2 || k === 5) { g.fillStyle = k === 2 ? 'rgba(255,72,92,.9)' : 'rgba(120,236,240,.8)'; g.fillRect(k === 2 ? 74 : 22, 0, 2.4, h); }
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(5,8,10,${.4 + r() * .5})`; g.fillRect(r() * w, r() * h, 5 + r() * 20, 4 + r() * 11); }      // plant, pipes, balconies
      this.tex.push(c);
    }
    Assets.tick(3); await Assets.breathe();
    this.towers = [];
    for (const side of [-1, 1]) { let z = -5300, i = 0; while (z < 7200) { const d = 220 + r() * 420; this.towers.push({ side, z0: z, z1: z + d, x: 330 + r() * 70 + (r() < .24 ? 170 : 0), w: 260 + r() * 460, h: lerp(420 + pow(r(), 1.7) * 2100, 260 + r() * 620, smooth(1500, 5200, z)), t: r() * 7 | 0, sign: z > -200 && r() < .62 ? this.sign(r, i) : null, by: 110 + r() * 300, sw: 44 + r() * 54, fl: r() }); z += d + (r() < .28 ? 60 + r() * 130 : 6); i++; } }
    this.towers.sort((a, b) => b.z0 - a.z0);

    /* sky: smog lit from underneath by the city */
    const w = 512, h = 288, c = this.sky = makeCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = y / h, u = abs(x / w - .5) * 2, n = Noise.fbm(x / w * 6, pow(v, 1.6) * 9, 4), k = (y * w + x) * 4, glow = exp(-pow((1 - v) * 1.9, 2)) * exp(-u * u * 1.7) * (.72 + n * .6), cl = smooth(-.1, .6, n) * v;
      const g2 = glow * glow; im.data[k] = 5 + glow * 92 + g2 * 150 + cl * 22; im.data[k + 1] = 15 + glow * 76 + g2 * 66 + cl * 34; im.data[k + 2] = 20 + glow * 62 + g2 * 8 + cl * 38; im.data[k + 3] = 255;
    }
    g.putImageData(im, 0, 0); if (Assets.images.citySky) g.drawImage(Assets.images.citySky, 0, 0, w, h);
    /* distant blocks, two depths */
    this.far = [0, 1].map(k => { const c2 = makeCanvas(1024, 240), f = c2.getContext('2d'); let x = 0; while (x < 1024) { const bw = 14 + r() * 46, bh = (k ? 30 : 60) + pow(r(), 2) * 120 * (1 - abs(x / 512 - 1) * .3); f.fillStyle = k ? '#3a2a24' : '#6e4a34'; f.fillRect(x, 240 - bh, bw, bh); if (r() < .3) f.fillRect(x + bw / 2, 240 - bh - 26, 1.4, 26); for (let i = 0; i < bw * bh / 90; i++) if (r() < .3) { f.fillStyle = `rgba(255,${170 + r() * 60 | 0},130,${.15 + r() * .5})`; f.fillRect(x + r() * bw, 240 - r() * bh, 1.4, 1.2); } x += bw + r() * 5; } return c2; });
    /* puddles: where the road is a mirror and where it is only damp */
    const pd = this.road = makeCanvas(256, 256), pg = pd.getContext('2d'), pi = pg.createImageData(256, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const k = (y * 256 + x) * 4, n = Noise.fbm(x / 32, y / 32, 4, 7, 7); pi.data[k] = 5; pi.data[k + 1] = 9; pi.data[k + 2] = 11; pi.data[k + 3] = lerp(40, 226, smooth(-.22, .2, n)) - Noise.at(x / 2, y / 2, 127, 127) * 16; }
    pg.putImageData(pi, 0, 0);
    this.holo(); this.cars = Array.from({ length: 15 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (30 + r() * 95), y: -(330 + r() * 640), z: r() * 7000, v: (i % 2 ? -1 : 1) * (330 + r() * 420), s: .7 + r() * .7 }));
    this.drops = new Float32Array(420 * 4); for (let i = 0; i < this.drops.length; i += 4) { this.drops[i] = (r() - .5) * 900; this.drops[i + 1] = r(); this.drops[i + 2] = 60 + pow(r(), 1.5) * 1500; this.drops[i + 3] = .7 + r() * .6; }
    Assets.tick(3); await Assets.breathe();
  },
  /* Signs use an invented script. No real brands, no fake Japanese. */
  sign(r, i) {
    const n = 3 + (r() * 3 | 0), c = makeCanvas(44, n * 44 + 12), g = c.getContext('2d'), col = [[255, 176, 104], [255, 66, 88], [168, 240, 238], [255, 226, 190]][r() * 4 | 0], inv = r() < .3;
    g.fillStyle = inv ? rgba(col, .92) : 'rgba(6,10,12,.9)'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = rgba(col, .85); g.lineWidth = 2; g.strokeRect(2, 2, 40, c.height - 4);
    g.strokeStyle = inv ? '#0a0d0f' : rgba(col, 1); g.lineWidth = 3.2; g.lineCap = 'square';
    for (let k = 0; k < n; k++) { const y = 12 + k * 44, L = (a, b, d, e) => { g.beginPath(); g.moveTo(9 + a * 13, y + b * 13); g.lineTo(9 + d * 13, y + e * 13); g.stroke(); }; const f = r() * 5 | 0; L(0, 0, 2, 0); if (f !== 1) L(1, 0, 1, 2); if (f % 2) L(0, 1, 2, 1); if (f < 3) L(0, 2, 2, 2); if (f === 1 || f === 4) { L(0, 0, 0, 2); L(2, 0, 2, 1); } if (f === 2) { L(2, 0, 2, 2); L(0, 1, 0, 2); } if (f === 0) L(1, 1, 2, 2); }
    return { c, col, flick: r() < .28 ? r() * 20 : 0 };
  },
  /* the name got here first */
  holo() {
    const c = this.hc = makeCanvas(620, 300), g = c.getContext('2d'); g.setTransform(.48, 0, 0, .48, 12, 8);
    for (const L of Type.letters) { g.fillStyle = 'rgba(255,190,128,.34)'; g.fill(L.path); g.strokeStyle = 'rgba(255,226,196,.95)'; g.lineWidth = 5; g.stroke(L.path); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.62)'; for (let y = 0; y < 300; y += 4) g.fillRect(0, y, 620, 1.7);
  },
  size(V, q) { const k = this.rk = q.rings ? .4 : .3; this.rc = makeCanvas(V.W * k, V.H * k); this.rg = scaled(this.rc, k); },
  surfaces() { return [this.tex, this.sky, this.far, this.road, this.hc, this.rc, this.towers.filter(t => t.sign).map(t => t.sign.c)]; },

  draw(g, F, q) {
    const p = this.paint, V0 = F.V; if (p) { this.mix = min(1, (this.mix || 0) + F.dt * 1.4); if (this.mix >= 1) { this.drawPaint(g, F, q); return; } }
    this.drawBuilt(g, F, q); if (p) { const L = Layers.spare(V0, q); this.drawPaint(L.g, F, q); plain(L.g); plain(g); g.globalAlpha = smooth(0, 1, this.mix); g.drawImage(L.c, 0, 0, V0.W, V0.H); g.globalAlpha = 1; }
  },

  /* ---- the painted city ---- */
  async load(R, job) {
    const k = R.scale, w = 1800 * k, far = await Pic.load('cyber-far', job, w), near = await Pic.load('cyber-near', job, w); if (!far || !near) return null;
    const P = { far, near, cast: [], ads: [], n: 0, u: 0, v: 0, hover: 0, ad: makeCanvas(456, 256), adN: 0, adT: -9, tick: -1 };
    for (const n of ['cyber-a', 'cyber-b', 'cyber-c']) { const c = await Pic.load(n, job, 700 * k); if (c) { P.cast.push(await this.ghost(c, job, P.cast.length)); } }
    for (const n of ['art-runner', 'art-ronin', 'art-mech']) { const c = await Pic.load(n, job, 480); if (c) P.ads.push(c); } P.fog = await mist(job, [190, 120, 96], 3); return P;
  },
  /* a person as light: the painting, and the same painting as a projection */
  async ghost(c, job, i) {
    const h = makeCanvas(c.width, c.height), g = h.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'color'; g.fillStyle = ['#36dcff', '#ff9a4c', '#4dffd0'][i % 3]; g.globalAlpha = .85; g.fillRect(0, 0, h.width, h.height); g.globalCompositeOperation = 'destination-in'; g.globalAlpha = 1; g.drawImage(c, 0, 0);
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.42)'; const s = max(3, round(c.height / 260)); for (let y = 0; y < h.height; y += s) g.fillRect(0, y, h.width, max(1, s * .42)); await job.breathe(); return { real: c, holo: h, grains: new Grains(c, { low: 2200, medium: 4200, high: 7500, ultra: 10000 }[Quality.tier], 7 + i), col: [[70, 222, 255], [255, 156, 84], [90, 255, 214]][i % 3] };
  },
  /* where a point of the painting is on screen: horizon at 63 % of its height */
  frame(F) {
    const V = F.V, hy = V.H * this.HY, W = V.W, H = V.H, fall = clamp((F.T - 4.05) / 1.45), e = 1 - pow(1 - fall, 2.2), Z = (F.dolly || 0) / 950, R = F.T < 5.45 && F.P.exitR ? F.P.exitR : 1e9, base = max(W * 1.06 / 1344, (H - hy) * 1.05 / 283, hy * 1.03 / 485), cov = min(1, 1.12 * R / min(W * .53, hy)), s = max(lerp(.4, 1, e), cov), far = base * s * (1 + .03 * e) * exp(.15 * max(0, Z)), near = base * max(s, cov) * (1 + .07 * e) * exp(.36 * max(0, Z));
    return { hy, far, near, X: (x, k, p) => W / 2 + (x - 672) * k - F.px * p * V.u, Y: (y, k, p) => hy + (y - 485) * k - F.py * p * .5 * V.u };
  },
  /* a picture on a wall seen at an angle: thin upright strips */
  wall(g, c, f, k, p, Q, a) { const [x0, a0, b0, x1, a1, b1] = Q, n = 24; g.globalAlpha = a; for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n, X = f.X(lerp(x0, x1, u), k, p), y0 = f.Y(lerp(a0, a1, u + .5 / n), k, p), y1 = f.Y(lerp(b0, b1, u + .5 / n), k, p); g.drawImage(c, u * c.width, 0, c.width / n, c.height, X, y0, f.X(lerp(x0, x1, v), k, p) - X + .7, y1 - y0); } g.globalAlpha = 1; },
  signs: [[262, 60, 150, [255, 110, 120]], [262, 232, 190, [60, 226, 220]], [466, 270, 110, [255, 150, 60]], [622, 118, 70, [255, 70, 220]], [1090, 120, 120, [255, 150, 70]], [1026, 280, 60, [255, 150, 60]], [835, 170, 90, [80, 240, 255]], [1262, 116, 150, [80, 220, 235]], [56, 288, 90, [255, 110, 60]], [614, 338, 50, [255, 170, 60]]],
  advert(F, P) {                                                                   // what the big screens are showing, refreshed twelve times a second
    const k = floor(F.t * 12); if (k === P.tick || !P.ads.length) return; P.tick = k; const g = P.ad.getContext('2d'), a = F.t - P.adT, W = 456, H = 256, gl = a < .6 ? 1 - a / .6 : 0; if (a > 7.5 || a < 0) { P.adT = F.t; P.adN++; }
    const c = P.ads[P.adN % P.ads.length], z = max(W / c.width, H / c.height) * (1.12 + .05 * sin(F.t * .4)), iw = W / z, ih = H / z, sx = (c.width - iw) / 2, sy = clamp((c.height - ih) * (c.height > c.width ? .16 : .5), 0, c.height - ih); plain(g); for (let i = 0; i < 16; i++) { const o = Noise.at(i * 1.7, k * .71) * W * .5 * gl; g.drawImage(c, sx, sy + ih * i / 16, iw, ih / 16, o, H * i / 16, W, H / 16 + .5); }
    g.fillStyle = 'rgba(0,10,14,.34)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1.6); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(90,240,255,${.1 + gl * .5})`; g.fillRect(0, wrap(F.t * 70, H + 60) - 60, W, 44); g.fillStyle = 'rgba(255,235,210,.9)'; g.fillRect(0, H - 22, W, 1); for (let i = 0; i < 34; i++) { const x = wrap(i * 21 - F.t * 46, 714) - 20, n = abs(Noise.at(i * 3.3, 4)); g.fillRect(x, H - 15, 3 + n * 12, 8); } plain(g);
  },
  drawPaint(g, F, q) {
    const V = F.V, W = V.W, H = V.H, P = this.paint, f = this.frame(F), { hy } = f, C = Registry.by.cyber, t = F.t, live = F.T >= 5.45, taps = live ? C.taps : [], u = V.u; plain(g); this.advert(F, P);
    let out = 0; for (const T of taps) if (T.emp) { const a = t - T.t; out = max(out, a < 1.5 ? smooth(0, .06, a) * (1 - smooth(.5, 1.5, a)) : 0); }
    /* the far city, and the street as a surface of water */
    const k = f.far, iw = P.far.width, ih = P.far.height, m = iw / 1344, x0 = f.X(0, k, 10), yT = f.Y(0, k, 10), hz = f.Y(485, k, 10); g.fillStyle = '#04090b'; g.fillRect(0, 0, W, H); g.drawImage(P.far, 0, 0, iw, 487 * m, x0, yT, 1344 * k, 487 * k);
    const st = max(1.5, (q.rings ? 2.5 : 5) * (H / 900)); for (let y = hz; y < H + st; y += st) { const v = (y - hz) / (H - hz), sy = 485 + (y - hz) / k, w = 1 / (v + .1); let o = (Noise.at(w * 4 + t * .5, t * .35) * 10 + Noise.at(w * 15 - t, 7) * 4) * v * u, dy = 0; if (F.mouse.in && live) { const e = (y - F.mouse.y) / (40 * u); o += exp(-e * e) * sin(t * 9 + y * .2) * min(10, F.mouse.speed * .012); } g.drawImage(P.far, 0, min(ih - 3, sy * m), iw, max(1, st / k * m), x0 + o, y, 1344 * k, st + .8); }
    /* signs that hum, stutter and lose power */
    g.globalCompositeOperation = 'lighter'; this.signs.forEach(([x, y, r, c], i) => { const n = Noise.at(t * (1.4 + i % 3), i * 9.1), fl = n > .46 ? .15 : .75 + n * .3, near = i === 0 || i === 1 || i === 4 || i > 6 && i < 9, kk = near ? f.near : k; glowAt(g, c, f.X(x, kk, near ? 30 : 10), f.Y(y, kk, near ? 30 : 10), r * 2 * kk, .26 * fl * (1 - out)); }); g.globalCompositeOperation = 'source-over';
    const cam = { cz: (F.dolly || 0) * .6, x: F.px * 40, foc: max(W * .74, H * .86), hy, h: this.CAM }; this.air(g, F, cam, false); plain(g);
    /* the near side of the street */
    const nk = f.near; g.drawImage(P.near, f.X(0, nk, 30), f.Y(0, nk, 30), 1344 * nk, 768 * nk); const A1 = [150, 107, 306, 376, 238, 357], A2 = [160, -118, 70, 376, 22, 186]; this.wall(g, P.ad, f, nk, 30, A1, .94 * (1 - out)); P.box = [f.X(150, nk, 30), f.Y(107, nk, 30), f.X(376, nk, 30), f.Y(357, nk, 30)];
    const on = P.box, over = live && F.mouse.in && F.mouse.x > on[0] && F.mouse.x < on[2] && F.mouse.y > on[1] && F.mouse.y < on[3]; P.over = approach(P.over || 0, over ? 1 : 0, 6, F.dt); if (over) F.hot = 1; if (P.over > .02) { g.globalCompositeOperation = 'lighter'; this.wall(g, P.ad, f, nk * (1 + .03 * P.over), 34, A1, .45 * P.over); g.globalCompositeOperation = 'source-over'; }
    drift(g, P.fog, t, 14, hy - 60 * u, 130 * u, .3, W * 1.4);
    if (P.cast.length) this.person(g, F, q, P, f, live, out);
    if (out > .01) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = out * .86; g.fillStyle = '#0a1418'; g.fillRect(0, 0, W, H); plain(g); for (const T of taps) if (T.emp) { const a = t - T.t, r = easeOut(a / 1.1) * V.D * .7; if (a > 1.1) continue; g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#8ff4ff'; g.globalAlpha = (1 - a / 1.1) * .8; g.lineWidth = 2 * u; g.beginPath(); for (let i = 0; i <= 70; i++) { const an = i / 70 * TAU, rr = r * (1 + (i % 5 ? 0 : .05) + Noise.at(i * .7, t * 9) * .06); g.lineTo(T.x + cos(an) * rr, T.y + sin(an) * rr); } g.stroke(); for (let i = 0; i < 5; i++) bolt(g, T.x, T.y, T.x + cos(i * 1.3 + T.s * 9) * r, T.y + sin(i * 1.3 + T.s * 9) * r * .7, floor(t * 16) + i * 7, 1.2 * u, [90, 230, 255], (1 - a / 1.1) * .8, 1); plain(g); } }
    this.rain(g, F, cam); lamp(g, F, [120, 190, 200], 230 * u, live ? .3 : 0);
  },
  /* the figure in the street: a projection until somebody comes close */
  person(g, F, q, P, f, live, out) {
    const V = F.V, t = F.t, N = P.cast.length, narrow = V.W < V.H, z = f.near * (narrow ? .7 : .8), G = P.cast[P.n % N], r = G.real, h = 610 * z * (V.H < 420 ? 1.04 : 1), w = h * r.width / r.height, k = h / r.height, cx = f.X(narrow ? 700 : 942, f.near, 46), foot = min(V.H * 1.03, f.Y(742, f.near, 46)), cy = foot - h / 2, show = live ? 1 : smooth(4.9, 5.45, F.T); if (show < .01) return;
    P.at = [cx, cy, w, h]; const m = F.mouse, over = live && m.in && abs(m.x - cx) < w * .42 && abs(m.y - cy) < h * .5; if (over) F.hot = 1; P.hover = approach(P.hover, over ? 1 : 0, 4, F.dt); if (P.v) { P.u += P.v * F.dt; if (P.v > 0 && P.u >= 1) { P.u = 1; P.v = -.72; P.n++; return; } if (P.v < 0 && P.u <= 0) P.u = P.v = 0; }
    const hv = P.hover, c = G.col, fl = .82 + .18 * Noise.at(t * 7, 3), a = show * (1 - out * .9);
    /* the projector in the ground, and its cone of light */
    g.globalCompositeOperation = 'lighter'; const ry = foot - h * .01; for (let i = 0; i < 3; i++) { g.strokeStyle = rgba(c, 1); g.globalAlpha = a * (.75 - i * .2); g.lineWidth = (2.4 - i * .6) * V.u; g.beginPath(); g.ellipse(cx, ry, w * (.36 + i * .07 + .01 * sin(t * 2 + i)), w * (.36 + i * .07) * .17, 0, t * (i % 2 ? .6 : -.4), t * (i % 2 ? .6 : -.4) + TAU * (.62 + i * .1)); g.stroke(); }
    const L = g.createLinearGradient(0, ry, 0, cy - h * .55); L.addColorStop(0, rgba(c, .3)); L.addColorStop(1, rgba(c, 0)); g.fillStyle = L; g.globalAlpha = a * .4 * fl; g.beginPath(); g.moveTo(cx - w * .2, ry); g.lineTo(cx + w * .2, ry); g.lineTo(cx + w * .62, cy - h * .55); g.lineTo(cx - w * .62, cy - h * .55); g.fill(); glowAt(g, c, cx, cy, h * .62, a * .13); g.globalCompositeOperation = 'source-over';
    if (P.u > 0) { G.grains.draw(g, r, smooth(0, 1, P.u), cx, cy, k, a, P.v > 0 ? 1 : -1, -.5); return; }
    /* slices slip out of register; the painting shows through where the hand is */
    const n = 26, X = cx - w / 2, Y = cy - h / 2, jit = Noise.at(t * 1.7, 5) > .4 ? 1 : 0, scan = wrap(t * .33, 1.3) * n; for (let i = 0; i < n; i++) { const e = exp(-pow((i / n - (m.y - Y) / h) * 5, 2)) * hv * min(1, m.speed / 900), o = (jit * Noise.at(i * .8, floor(t * 15)) * 34 * (1 - hv) + e * Noise.at(i * 1.3, floor(t * 22)) * 60) * V.u, sy = r.height * i / n, sh = r.height / n, dy = Y + h * i / n, dh = h / n + .6; if (hv < .98) { g.globalAlpha = a * (1 - hv) * fl; g.drawImage(G.holo, 0, sy, r.width, sh, X + o, dy, w, dh); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (1 - hv) * (abs(i - scan) < 1.2 ? .9 : .28); g.drawImage(G.holo, 0, sy, r.width, sh, X + o, dy, w, dh); g.globalCompositeOperation = 'source-over'; } if (hv > .02) { g.globalAlpha = a * hv; g.drawImage(r, 0, sy, r.width, sh, X + o, dy, w, dh); if (abs(o) > 3) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .5; g.drawImage(G.holo, 0, sy, r.width, sh, X - o * 1.6, dy, w, dh); g.globalCompositeOperation = 'source-over'; } } }
    if (q.mid) { g.globalAlpha = .2 * a; for (let i = 0; i < 14; i++) { const v = i / 14, y = ry + v * (V.H - ry); if (y > V.H) break; g.drawImage(G.holo, 0, r.height * (1 - v * .3 - .022), r.width, r.height * .022, X + Noise.at(i * .9, t * 1.6) * 16 * v * V.u, y, w, (V.H - ry) / 14 + 1); } }
    g.globalAlpha = 1;
  },
  tap(F, T) { const P = this.paint; if (!P) return; const a = P.at, b = P.box; if (a && !P.v && abs(T.x - a[0]) < a[2] * .42 && abs(T.y - a[1]) < a[3] * .5) { P.v = .8; P.u = .001; return; } if (b && T.x > b[0] && T.x < b[2] && T.y > b[1] && T.y < b[3]) { P.adT = F.t; P.adN++; return; } T.emp = 1; },

  /* ---- the drawn city ---- */
  drawBuilt(g, F, q) {
    const V = F.V, hy = V.H * this.HY, T = F.T, fall = clamp((T - 4.05) / 1.5), cz = -5000 * pow(1 - fall, 3.1) + sin(F.t * .06) * 46 * fall + (F.dolly || 0); this.speed = 1 - fall;
    const cam = { cz, x: F.px * 62 + sin(F.t * .09) * 9, foc: max(V.W * .74, V.H * .86), hy, h: this.CAM + F.py * -14 };
    this.world(this.rg, F, q, cam, true);
    this.world(g, F, q, cam, false);
    this.ground(g, F, q, cam); this.world2(g, F, q, cam); this.rain(g, F, cam);
  },

  world(g, F, q, cam, mir) {                                                      // sky and everything far away
    const V = F.V, { hy } = cam, W = V.W, H = V.H; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const flip = () => { if (mir) g.setTransform(1, 0, 0, -1, 0, hy * 2); };
    flip(); const ox = -cam.x * .3; g.drawImage(this.sky, -W * .06 + ox * .4, -H * .02, W * 1.12, hy * 1.02 + 2);
    const s = max(W, H * 1.3); g.globalAlpha = .75; g.drawImage(this.far[0], W / 2 - s * .52 + ox * .6, hy - s * .17, s * 1.04, s * .172); g.globalAlpha = 1; this.gate(g, F, cam); g.globalAlpha = .82; g.drawImage(this.far[1], W / 2 - s * .6 + ox, hy - s * .125, s * 1.2, s * .127);
    const G = V.M * .62; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; g.drawImage(Sprites.glow(INK.amber), W / 2 - G + ox * .5, hy - G * .72, G * 2, G * 1.44); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.setTransform(1, 0, 0, 1, 0, 0); if (mir) { this.boxes(g, F, q, cam, true); this.air(g, F, cam, true); }
  },
  world2(g, F, q, cam) { this.boxes(g, F, q, cam, false); this.air(g, F, cam, false); },

  /* a gate the size of a mountain, standing in the smog */
  gate(g, F, cam) {
    const V = F.V, k = V.M * .00104 * (1 + .25 * clamp((F.T - 4.05) / 1.5)), x = V.W / 2 - cam.x * .42, y = cam.hy; g.save(); g.transform(k, 0, 0, k, x, y); g.fillStyle = 'rgba(44,25,23,.93)';
    g.beginPath(); g.moveTo(-250, -318); g.quadraticCurveTo(0, -286, 250, -318); g.lineTo(243, -276); g.quadraticCurveTo(0, -252, -243, -276); g.closePath(); g.fill();
    g.fillRect(-196, -222, 392, 21); g.fillRect(-12, -262, 24, 46); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 134, -270); g.lineTo(s * 162, -270); g.lineTo(s * 180, 10); g.lineTo(s * 144, 10); g.closePath(); g.fill(); }
    const b = .35 + .65 * smooth(.2, 1, sin(F.t * 1.5)); g.globalCompositeOperation = 'lighter'; for (const [a, c] of [[-247, -314], [247, -314], [-196, -212], [196, -212]]) { g.globalAlpha = b; g.drawImage(Sprites.glow([255, 48, 62]), a - 13, c - 13, 26, 26); } g.restore();
  },

  boxes(g, F, q, cam, mir) {
    const V = F.V, { foc, hy, cz, h: ch } = cam, cx = V.W / 2, NEAR = 26, m = mir ? -1 : 1, SH = 900 * 3.1, strips = mir ? 4 : q.strips;
    for (const b of this.towers) {
      if (b.z1 - cz < NEAR + 6 || b.z0 - cz > 6900) continue; const za = max(b.z0 - cz, NEAR), zb = b.z1 - cz, sa = foc / za, sb = foc / zb, wx = b.side * b.x - cam.x, wo = b.side * (b.x + b.w) - cam.x;
      const X = (x, s) => cx + x * s, Y = (y, s) => hy + (y * m + ch) * s, tex = this.tex[b.t], xa = X(wx, sa), xb = X(wx, sb); if (b.side < 0 ? xb < -4 : xb > V.W + 4) continue;
      const vis = min(b.h, SH), sy = 900 * (1 - vis / SH), sh = 900 - sy, haze = d => 1 - exp(-max(0, d - 260) / 2500);
      /* street-facing wall: vertical strips spaced evenly on screen, so the texture is perspective-correct */
      const xl = max(0, min(xa, xb)), xr = min(V.W, max(xa, xb)), N = ceil((xr - xl) / (mir ? 9 : strips)), L = b.z1 - b.z0;
      for (let i = 0; i < N; i++) {                                                 // one thin column at a time, each at its own true depth
        const x0 = lerp(xl, xr, i / N), x1 = lerp(xl, xr, (i + 1) / N), s0 = ((x0 + x1) / 2 - cx) / wx; if (s0 <= 0) continue;
        const u0 = clamp((zb - foc / max(1e-4, (x0 - cx) / wx)) / L), u1 = clamp((zb - foc / max(1e-4, (x1 - cx) / wx)) / L), top = Y(-b.h, s0), bot = Y(0, s0), uw = max(.6, abs(u1 - u0) * 159), us = min(u0, u1) * 159;
        if (mir) g.setTransform(1, 0, 0, -1, 0, top + bot);
        g.drawImage(tex, us, sy, uw, sh, x0, min(top, bot), x1 - x0 + .6, abs(bot - top));
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      const quad = (x0, s0, x1, s1) => { g.beginPath(); g.moveTo(x0, Y(-b.h, s0)); g.lineTo(x1, Y(-b.h, s1)); g.lineTo(x1, Y(0, s1) + m); g.lineTo(x0, Y(0, s0) + m); g.closePath(); g.fill(); };
      const near = exp(-abs(wx) / 900), hz = haze((za + zb) / 2), h2 = hz * hz, fc = [lerp(16, 176, h2) * (.6 + near * .46), lerp(38, 104, hz) * (.7 + near * .34), lerp(47, 74, hz)].map(v => v | 0);
      g.fillStyle = rgba(fc, hz * .84); quad(xa, sa, xb, sb);
      /* end wall facing the visitor */
      if (b.z0 - cz > NEAR) { const x1 = X(wo, sa), l = min(xa, x1), w = abs(x1 - xa); if (l < V.W && l + w > 0) { const y0 = Y(-b.h, sa), y1 = Y(0, sa); g.save(); g.transform(1, 0, 0, m, 0, 0); g.drawImage(tex, 0, sy, 159, sh, l, m * (mir ? y0 : y0), w, m * (y1 - y0)); g.restore(); const h0 = haze(za); g.fillStyle = `rgba(3,6,8,${.34 * (1 - h0)})`; g.fillRect(l, min(y0, y1), w, abs(y1 - y0)); g.fillStyle = rgba(fc, h0 * .86); g.fillRect(l, min(y0, y1), w, abs(y1 - y0)); } }
      const sg = b.sign; if (sg && za > 60) {
        const d = za - 4, s = foc / d, w = b.sw * s, h = w * sg.c.height / sg.c.width, x = X(wx, s) - (b.side > 0 ? w : 0), y = Y(-b.by, s) - (mir ? 0 : h), on = sg.flick ? (Noise.at(F.t * 3.1, sg.flick) > -.28 ? 1 : .3) : 1, a = (1 - haze(d) * .62) * on; if (x > V.W || x + w < 0) continue;
        g.globalAlpha = a; if (mir) { g.setTransform(1, 0, 0, -1, 0, 2 * y + h); } g.drawImage(sg.c, x, y, w, h); g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'lighter'; const G = max(w, h) * 1.25; g.globalAlpha = a * .3; g.drawImage(Sprites.glow(sg.col), x + w / 2 - G, y + h / 2 - G, G * 2, G * 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      }
    }
  },

  air(g, F, cam, mir) {                                                            // traffic and the hologram
    const V = F.V, { foc, hy, cz, h: ch } = cam, cx = V.W / 2, m = mir ? -1 : 1; g.globalCompositeOperation = 'lighter';
    for (const c of this.cars) { const z = ((c.z + F.t * c.v - cz) % 7000 + 7000) % 7000; if (z < 90 || z > 6400) continue; const s = foc / z, x = cx + (c.x - cam.x) * s, y = hy + (c.y * m + ch) * s, z2 = z + (c.v > 0 ? -150 : 150), s2 = foc / max(60, z2), a = (1 - z / 6600) * .9 * smooth(90, 420, z), r = (4 + 13 * s) * c.s * V.u, col = c.v > 0 ? [255, 60, 70] : [255, 224, 184];
      g.globalAlpha = a * .32; g.strokeStyle = rgba(col, 1); g.lineWidth = min(3, .5 + s); g.beginPath(); g.moveTo(x, y); g.lineTo(cx + (c.x - cam.x) * s2, hy + (c.y * m + ch) * s2); g.stroke(); g.globalAlpha = a; g.drawImage(Sprites.glow(col), x - r, y - r, r * 2, r * 2); }
    const vis = smooth(4.7, 5.4, F.T), z = 1350 - cz * .25; if (vis > .01) {
      const s = foc / z, narrow = V.W < V.H, w = (narrow ? 330 : 540) * s, h = w * 300 / 620, x = cx + ((narrow ? 0 : 60) - cam.x) * s - w / 2, y = hy + ((narrow ? -430 : -440) * m + ch) * s - h / 2 + sin(F.t * .7) * 3, N = 15, band = (F.t * .27 % 1.5) * N, gl = Noise.at(F.t * 1.9, 4) > .42 ? 1 : 0;
      for (let i = 0; i < N; i++) { const k = mir ? N - 1 - i : i, o = (gl ? Noise.at(i * .9, floor(F.t * 14)) * 26 : 0) + Noise.at(i * .5, F.t * .8) * 2, b = abs(k - band) < 1.4 ? 1.5 : 1; g.globalAlpha = clamp(vis * (.5 + .13 * Noise.at(F.t * 4, 8)) * b); if (mir) { g.setTransform(1, 0, 0, -1, 0, 2 * (y + i * h / N) + h / N); g.drawImage(this.hc, 0, k * 20, 620, 20, x + o * s, y + i * h / N, w, h / N); g.setTransform(1, 0, 0, 1, 0, 0); } else g.drawImage(this.hc, 0, k * 20, 620, 20, x + o * s, y + i * h / N, w, h / N); }
      const G = w * .62; g.globalAlpha = vis * .16; g.drawImage(Sprites.glow(INK.amber), x + w / 2 - G, y + h / 2 - G, G * 2, G * 2);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },

  ground(g, F, q, cam) {
    const V = F.V, { hy, foc, cz, h: ch } = cam, H = V.H, k = this.rk, rc = this.rc, st = ceil((q.rings ? 3 : 5) * V.dpr) / V.dpr, y0 = floor(hy * V.dpr) / V.dpr; g.fillStyle = '#04080a'; g.fillRect(0, hy, V.W, H - hy + 1); g.imageSmoothingEnabled = true;
    for (let y = y0; y < H; y += st) {
      const d = max(0, y - hy) / (H - hy), z = foc * ch / max(.6, y - hy + .6), wz = z + cz, sy = clamp((y + Noise.at(wz * .02, F.t * 1.1) * 9 * d + d * 5) * k, hy * k, rc.height - 2), o = (Noise.at(wz * .055, F.t * 1.6) * 15 + Noise.at(y * .31, F.t * 2.6) * 5) * d;
      g.globalAlpha = 1; g.drawImage(rc, 0, sy, rc.width, st * k + 1.2, o - 14, y, V.W + 28, st);
      const s = foc / z, u = 128 + cam.x * .26, sw = clamp(V.W / s * .26, 6, 256); g.globalAlpha = .8; g.drawImage(this.road, clamp(u - sw / 2, 0, 256 - sw), ((wz * .16) % 254 + 254) % 254, sw, 1, 0, y, V.W, st);
    }
    g.globalAlpha = 1; const f = g.createLinearGradient(0, hy - 4, 0, hy + H * .13); f.addColorStop(0, 'rgba(232,140,82,.5)'); f.addColorStop(1, 'rgba(120,80,60,0)'); g.fillStyle = f; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .4; g.fillRect(0, hy - 4, V.W, H * .13 + 4); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },

  rain(g, F, cam) {
    const V = F.V, { foc, hy, cz, h: ch } = cam, D = this.drops, n = floor(D.length / 4 * Quality.density), v = F.reduced ? 0 : 1; g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#c9dade'; g.fillStyle = '#d8e6e8';
    for (let i = 0; i < n; i++) {
      const k = i * 4, z = ((D[k + 2] - cz * .5) % 1500 + 1500) % 1500 + 60, s = foc / z, fy = (D[k + 1] + F.t * 1.35 * D[k + 3] * v) % 1, y = -900 * (1 - fy), x = D[k] - y * .07 - cam.x, X = V.W / 2 + x * s, Y = hy + (y + ch) * s, l = 40 * s; if (X < -20 || X > V.W + 20 || Y > V.H + 80 || Y < -80) continue;
      const near = 1 - z / 1560; g.globalAlpha = clamp(.05 + near * near * .3); g.lineWidth = min(1.6, .5 + s * .22); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 2.8 * s, Y - l); g.stroke();
      if (fy > .93 && z < 900) { const q = (fy - .93) / .07, gx = V.W / 2 + (D[k] - cam.x) * s, gy = hy + ch * s, r = q * 9 * s; g.globalAlpha = (1 - q) * .4 * near; g.lineWidth = .8; g.beginPath(); g.ellipse(gx, gy, r, r * .3, 0, 0, TAU); g.stroke(); }
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
};

/* ================================================ 14  POST-PROCESSING ==== */
const Post = {
  size(V, q) {
    this.a = makeCanvas(V.W / 4, V.H / 4); this.b = makeCanvas(V.W / 8, V.H / 8); this.c = makeCanvas(V.W / 16, V.H / 16); this.fb = makeCanvas(V.W / 2, V.H / 2); this.has = false;
    if (!this.grain) { const c = this.grain = makeCanvas(192, 192), g = c.getContext('2d'), im = g.createImageData(192, 192), r = rng(8); for (let i = 0; i < im.data.length; i += 4) { const v = r() < .5 ? 0 : 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = r() * 255; } g.putImageData(im, 0, 0); }
    this.vig = null; this.pat = null;
  },
  /* A small lens of bent space travels with the pointer: what lies under it is
     redrawn from nested discs, each a little more magnified than the last. */
  refract(g, cv, F, q) {
    const a = F.energyLag * ZAY_CONFIG.intensity.lensing, m = F.mouse; if (!q.refract || !m.in || F.T !== 0 || F.reduced || a < .05) return;
    const V = F.V, R = 74 * V.u, N = q.refract, d = V.dpr, S = ceil(R * 2), c = this.rf || (this.rf = makeCanvas(1, 1)), px = ceil(S * d); if (c.width !== px) c.width = c.height = px;
    const cg = c.getContext('2d'), x0 = m.x - R, y0 = m.y - R; cg.globalCompositeOperation = 'copy'; cg.drawImage(cv, -x0 * d, -y0 * d);
    for (let i = 0; i < N; i++) { const t = 1 - i / N, r = R * t, k = 1 + .13 * a * pow(1 - t * t, 1.5) + .012 * a; g.save(); g.beginPath(); g.arc(m.x, m.y, r, 0, TAU); g.clip(); g.drawImage(c, 0, 0, px, px, m.x - R * k, m.y - R * k, px / d * k, px / d * k); g.restore(); }
  },
  draw(g, cv, F, q) {
    const V = F.V, P = F.P, W = V.W, H = V.H, I = ZAY_CONFIG.intensity;
    /* Motion blur: the last frame, slightly enlarged about the vanishing point.
       The trail fades by elapsed time, so it looks the same at 60 and 180 Hz. */
    const sp = P.speed;
    if (sp > .02 && q.rings) {
      const f = this.fb, fg = f.getContext('2d'); if (this.has) { const k = 1 + 1.9 * sp * F.dt, x = F.cx - F.cx * k, y = F.cy - F.cy * k; g.globalAlpha = .62 * sp * exp(-F.dt * 9); g.drawImage(f, x, y, W * k, H * k); g.globalAlpha = 1; }
      fg.drawImage(cv, 0, 0, f.width, f.height); this.has = true;
    } else this.has = false;
    if (q.bloom && I.bloom) {
      const A = this.a, B = this.b, C = this.c, ag = A.getContext('2d'), bg = B.getContext('2d'), cg = C.getContext('2d');
      ag.globalCompositeOperation = 'copy'; ag.drawImage(cv, 0, 0, A.width, A.height); ag.globalCompositeOperation = 'multiply'; ag.drawImage(A, 0, 0);                        // squaring keeps only bright areas
      bg.globalCompositeOperation = 'copy'; bg.drawImage(A, 0, 0, B.width, B.height); cg.globalCompositeOperation = 'copy'; cg.drawImage(B, 0, 0, C.width, C.height);
      bg.globalCompositeOperation = 'lighter'; bg.drawImage(C, 0, 0, B.width, B.height); ag.globalCompositeOperation = 'lighter'; ag.drawImage(B, 0, 0, A.width, A.height);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = .36 * I.bloom * F.glare; g.drawImage(A, 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    if (!this.vig) { const r = hypot(W, H) / 2, v = this.vig = g.createRadialGradient(W / 2, H * .48, r * .34, W / 2, H * .48, r * 1.04); v.addColorStop(0, 'rgba(2,2,4,0)'); v.addColorStop(.6, 'rgba(2,2,4,.32)'); v.addColorStop(1, 'rgba(1,1,3,.86)'); this.pat = g.createPattern(this.grain, 'repeat'); }
    g.fillStyle = this.vig; g.globalAlpha = 1; g.fillRect(0, 0, W, H);
    /* the light contracts toward the name just before it breaks */
    if (P.silence > .01) { const r = V.D * lerp(.75, .33, P.silence), v = g.createRadialGradient(F.cx, F.cy, r * .3, F.cx, F.cy, r * 1.5); v.addColorStop(0, 'rgba(0,0,2,0)'); v.addColorStop(1, 'rgba(0,0,2,.9)'); g.fillStyle = v; g.globalAlpha = P.silence; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    if (I.grain) { const s = floor(F.t * 24), ox = s * 73 % 192, oy = s * 131 % 192; g.save(); g.translate(-ox, -oy); g.fillStyle = this.pat; g.globalAlpha = .034 * I.grain; g.fillRect(0, 0, W + 192, H + 192); g.restore(); g.globalAlpha = 1; }
    if (F.veil > .003) { g.fillStyle = '#020203'; g.globalAlpha = F.veil; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  }
};

/* =============================== 15  DIMENSION REGISTRY + LIFECYCLE ======= */
/* A dimension is its entry in ZAY_CONFIG.dimensions plus the functions given to
   Registry.define. Everything else in the engine only talks to this interface:

     build(R, job)      make textures and layouts, store them in R. Call
                        `await job.breathe()` often: it keeps the page smooth
                        and stops the work if the visitor turns away.
     size(R, V, q)      optional: things that depend on the frame
     draw(g, F, q, S)   one frame. S.z is the position of the camera on the way
                        through: -1 to 0 arriving, 0 to 1 resting, 1 to 2 leaving
     tap(F, S)          optional: the visitor clicked or tapped the scene
     mouth(a, F)        optional: outline of the hole it opens in a direct journey
     release(R)         optional: anything besides the canvases in R           */
const CANCELLED = Symbol('cancelled');

const Registry = {
  list: [], by: {}, opened: new Set(), visited: new Set(['origin']), signals: new Set(), onOpen: null,
  define(id, impl) {
    const c = ZAY_CONFIG.dimensions.find(d => d.id === id); if (!c || this.by[id]) return;
    const d = Object.assign({ status: 'cold', R: null, shown: 0, seenAt: -1e9, draws: 0, frame: -1, ev: {}, nextEv: {}, taps: [], buildMs: 0, times: 0 }, c, impl);
    this.by[id] = d; this.list = ZAY_CONFIG.dimensions.map(x => this.by[x.id]).filter(Boolean);
  },
  isOpen(d) { return !!d && (!d.unlock || this.opened.has(d.id)); },
  route() { return this.list.filter(d => this.isOpen(d)); },
  open(id) { const d = this.by[id]; if (!d || this.isOpen(d)) return false; this.opened.add(id); if (this.onOpen) this.onOpen(d); return true; },
  close(id) { return this.opened.delete(id); },
  visit(d) { if (!this.visited.has(d.id)) { this.visited.add(d.id); this.check(); } },
  signal(name) { if (!this.signals.has(name)) { this.signals.add(name); this.check(); } },
  check() {
    for (const d of this.list) {
      const u = d.unlock; if (!u || u.sealed || this.opened.has(d.id)) continue;
      if ((u.visited || []).every(x => this.visited.has(x)) && (u.signals || []).every(x => this.signals.has(x))) this.open(d.id);
    }
  }
};

/* One dimension is built at a time, in small slices. `want` is called every frame
   with what is needed now and what is probably next; work that is no longer on
   the list is cancelled, and what nobody has looked at for a while is released. */
const Lifecycle = {
  job: null, clock: 0, log: [], cancelled: 0,
  want(now, soon, F) {
    this.clock += F.dt; for (const d of now) d.seenAt = this.clock;
    const list = [...now, ...soon].filter(d => d.status === 'cold' || d.status === 'stale'), first = list[0], j = this.job;
    if (j) {
      const still = now.includes(j.d) || soon.includes(j.d); j.urgent = now.includes(j.d);
      if (!still || (first && now.includes(first) && !j.urgent)) { j.dead = true; this.cancelled++; this.job = null; }
      else return;
    }
    if (first) { this.load(first, now.includes(first)); return; }
    const M = ZAY_CONFIG.memory, idle = this.built().filter(d => !d.resident && !now.includes(d) && !soon.includes(d)).sort((a, b) => a.seenAt - b.seenAt);
    if (idle.length && (idle.length > M.keep || this.clock - idle[0].seenAt > M.after)) this.release(idle[0]);
  },
  async load(d, urgent) {
    const job = this.job = {
      d, urgent, dead: false, at: performance.now(),
      async breathe() {
        if (this.dead) throw CANCELLED;
        if (performance.now() - this.at > (this.urgent ? 14 : 4)) { await new Promise(r => setTimeout(r, this.urgent ? 0 : 5)); this.at = performance.now(); }
        if (this.dead) throw CANCELLED;
      }
    };
    const t0 = performance.now(), old = d.R, R = {}; d.status = old ? 'renewing' : 'loading';
    try {
      const V = App.F.V, face = d.face && document.fonts && document.fonts.load ? document.fonts.load(d.face).catch(() => 0) : 0;
      R.scale = Layers.artScale(V); R.art = await Art.load(d, job); await d.build(R, job); await job.breathe(); if (d.size) d.size(R, V, Quality.q); await Promise.race([face, new Promise(r => setTimeout(r, 1500))]);
      if (job.dead) throw CANCELLED;
      d.R = R; d.status = 'ready'; if (old) Layers.dispose(old); d.buildMs = performance.now() - t0; d.times++; this.log.push(d.id);
    } catch (e) {
      Layers.dispose(R); if (d.release && !old && e !== CANCELLED) d.release(R); d.status = old ? 'stale' : 'cold';
      if (e !== CANCELLED) { d.status = old ? 'ready' : 'failed'; if (window.console) console.error('[zay] ' + d.id, e); }      // a dimension that cannot be built is shown as its own haze
    } finally { if (this.job === job) this.job = null; }
  },
  built() { return Registry.list.filter(d => d.R); },
  release(d) { if (!d.R || d.resident) return; if (d.release) d.release(d.R); Layers.dispose(d.R); d.R = null; d.status = 'cold'; d.shown = 0; d.ev = {}; d.nextEv = {}; d.taps.length = 0; },
  /* the frame or the quality changed: refit what is in use, forget the rest */
  refit(V, q, now) {
    for (const d of this.built()) {
      if (d.resident) continue; const off = !d.fixed && d.R.scale && abs(Layers.artScale(V) / d.R.scale - 1) > .34;
      if (!now.includes(d)) { if (off) { this.release(d); continue; } } else if (off && d.status === 'ready') d.status = 'stale';
      if (d.size) d.size(d.R, V, q);
    }
  }
};

/* ------------------------------------------- shared surfaces and tools -- */
const Layers = {
  c: null, g: null, idle: 0,
  /* the one spare picture of the whole frame, shared by every transition */
  spare(V, q) {
    const k = V.dpr * (q.mid === 2 ? 1 : q.mid ? .8 : .6), w = round(V.W * k), h = round(V.H * k); this.idle = 0;
    if (!this.c || this.c.width !== w || this.c.height !== h) { if (!this.c) this.c = makeCanvas(w, h); else { this.c.width = w; this.c.height = h; } this.g = scaled(this.c, k); this.k = k; }
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; return this;
  },
  rest(dt) { if (this.c && (this.idle += dt) > 6) { this.c.width = this.c.height = 0; this.c = this.g = null; } },
  artScale(V) { return clamp(max(V.W / 1600, V.H / 900) * V.dpr, .5, 1.5); },
  each(o, fn, depth = 0) { if (!o || depth > 6) return; if (o instanceof HTMLCanvasElement) { fn(o); return; } if (Array.isArray(o) || Object.getPrototypeOf(o) === Object.prototype) for (const k in o) if (typeof o[k] === 'object') this.each(o[k], fn, depth + 1); },
  dispose(R) { this.each(R, c => { c.width = c.height = 0; }); },
  bytes(R) { let n = 0; this.each(R, c => { n += c.width * c.height * 4; }); return n; }
};

/* ART: artwork slots. In `art.layers` of a dimension, add for example
     { src: './assets/anime/cliff.webp', depth: .6, over: true, blend: 'source-over' }
   Layers with `over` are drawn in front of the procedural scene, the others
   behind it. A missing file is skipped. depth 0 = far away, 1 = at the lens. */
const Art = {
  async load(d, job) {
    const L = (d.art && d.art.layers || []).filter(a => a.src), im = await Promise.all(L.map((a, i) => Assets.image(d.id + '.' + i, a.src))); await job.breathe();
    return L.map((a, i) => ({ a, im: im[i] })).filter(x => x.im);
  },
  draw(g, F, S, over) {
    if (S.R && S.R.art) for (const { a, im } of S.R.art) if (!!a.over === over) { S.layer(g, a.depth || 0); g.globalAlpha = a.alpha || 1; g.globalCompositeOperation = a.blend || 'source-over'; const k = max(1720 / im.width, 970 / im.height); g.drawImage(im, -im.width * k / 2, -im.height * k / 2, im.width * k, im.height * k); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.setTransform(1, 0, 0, 1, 0, 0);
  }
};

/* What a scene is told about itself this frame. World units: 1600 x 900 around
   the centre, scaled to cover the frame. fx moves the subject beside the text
   on wide frames and back to the middle on narrow ones. */
const Scene = {
  make(d, F, z) {
    const V = F.V, s = max(V.W / 1600, V.H / 900), wide = clamp((V.W / V.H - .9) / .75), S = {
      d, R: d.R, z, s, wide, fx: 250 * wide, amt: (d.detail ? d.detail[Quality.tier] : 1) * Quality.density, rich: Quality.order.indexOf(Quality.tier) >= Quality.order.indexOf(d.needs || 'low'),
      hw: V.W / s / 2, hh: V.H / s / 2, inn: clamp(z + 1), out: clamp(z - 1), t: F.t, mx: 0, my: 0, hot: 0,
      zoom: depth => exp(z * depth * .42),
      layer(g, depth, ox = 0, oy = 0) { const k = s * S.zoom(depth); g.setTransform(k, 0, 0, k, V.W / 2 - F.px * depth * 46 * s + ox * k, V.H / 2 - F.py * depth * 26 * s + oy * k); },
      /* pointer in the units of a layer */
      point(depth) { const k = s * S.zoom(depth); return [(F.mouse.x - V.W / 2 + F.px * depth * 46 * s) / k, (F.mouse.y - V.H / 2 + F.py * depth * 26 * s) / k]; }
    };
    S.hot = F.mouse.in && !F.reduced ? 1 : 0; [S.mx, S.my] = S.point(.5); return S;
  },
  /* random events, with the same rules as the Origin's */
  events(d, F, resting) {
    for (const k in d.idle || {}) {
      const e = d.ev[k], [a, b] = d.idle[k], again = () => F.t + (a + Math.random() * (b - a)) / max(1e-3, ZAY_CONFIG.idle.rate);
      if (e && F.t - e.t0 > 9) d.ev[k] = null; if (d.nextEv[k] === undefined) d.nextEv[k] = F.t + 1.2 + (again() - F.t) * .5;
      if (resting && !F.reduced && ZAY_CONFIG.idle.rate > 0 && F.t > d.nextEv[k]) { d.ev[k] = { t0: F.t, r: Math.random(), r2: Math.random(), r3: Math.random() }; d.nextEv[k] = again(); }
    }
    while (d.taps.length && F.t - d.taps[0].t > 5) d.taps.shift();
  },
  age: (d, k, F) => d.ev[k] ? F.t - d.ev[k].t0 : -1,

  draw(g, F, q, d, z) {
    const V = F.V, c = d.colors; d.draws++; d.frame = App.count; d.shown = d.R ? min(1, d.shown + F.dt * 3.2) : 0;
    if (d.shown < 1) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; const h = g.createRadialGradient(V.W / 2, V.H * .55, 0, V.W / 2, V.H * .55, V.D * .6), m = c.mid.map(v => v * .5 | 0); h.addColorStop(0, rgba(m, 1)); h.addColorStop(1, rgba(c.deep, 1)); g.fillStyle = h; g.fillRect(0, 0, V.W, V.H); }
    if (!d.R) return;
    const S = Scene.make(d, F, z); Art.draw(g, F, S, false); d.draw(g, F, q, S); Art.draw(g, F, S, true);
    if (d.shown < 1) { g.fillStyle = rgba(c.deep, 1); g.globalAlpha = 1 - d.shown; g.fillRect(0, 0, V.W, V.H); g.globalAlpha = 1; }
  }
};

/* Paint a texture from a function of (u, v), a few rows at a time. */
async function bake(w, h, job, fn) {
  w = round(w); h = round(h); const c = makeCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), D = im.data, o = [0, 0, 0, 255];
  for (let y = 0, i = 0; y < h; y++) { for (let x = 0; x < w; x++, i += 4) { o[3] = 255; fn(x / w, y / h, o); D[i] = o[0]; D[i + 1] = o[1]; D[i + 2] = o[2]; D[i + 3] = o[3]; } if (y % 6 === 5) await job.breathe(); }
  g.putImageData(im, 0, 0); return c;
}
/* A drawing in world units (0,0 in the middle), kept as one picture. */
function plate(w, h, k, fn) { const c = makeCanvas(w * k, h * k), g = c.getContext('2d'); g.setTransform(k, 0, 0, k, w * k / 2, h * k / 2); fn(g); c.ww = w; c.wh = h; return c; }
const put = (g, c, x = 0, y = 0, k = 1) => g.drawImage(c, x - c.ww * k / 2, y - c.wh * k / 2, c.ww * k, c.wh * k);
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k | 0, a[1] + (b[1] - a[1]) * k | 0, a[2] + (b[2] - a[2]) * k | 0];
const wrap = (v, n) => ((v % n) + n) % n;

/* Origin and Cyber Reality already existed: here they only join the registry. */
Registry.define('origin', { status: 'ready', R: {}, shown: 1, build() {}, draw(g, F, q) { const T = F.T, P = F.P, x = F.cx, y = F.cy; F.cx = F.V.ex; F.cy = F.V.ey; F.T = 0; F.P = Scene.still || (Scene.still = {}); portalAt(0, F.V, F.P); App.drawOrigin(g, F, q); F.T = T; F.P = P; F.cx = x; F.cy = y; } });
Registry.define('cyber', {
  async build(R, job) { await job.breathe(); if (!City.live) { await City.build(); City.live = true; City.size(App.F.V, Quality.q); } R.surfaces = City.surfaces(); R.paint = await City.load(R, job); City.paint = R.paint; },
  size(R, V, q) { City.size(V, q); R.surfaces = City.surfaces(); },
  release() { City.live = false; City.paint = null; City.mix = 0; },
  draw(g, F, q, S) { const T = F.T; F.T = 5.5; F.dolly = max(0, S.z) * 950 + min(0, S.z) * 1600; City.draw(g, F, q); F.T = T; F.dolly = 0; },
  tap(F, T) { City.tap(F, T); },
  mouth: a => { const c = cos(a), s = sin(a), e = max(abs(c), abs(s)); return (.86 / e) * (1 + (Noise.at(floor(a * 7) * .9, 4) > .15 ? .1 : 0)); }
});

/* ======================================= 15b  LIVING ARTWORK ============== */
/* Everything painted goes through here. A picture can breathe (Living), burst
   into real fragments with weight and spin (Pieces), or blow away as grains of
   its own colour (Grains). None of it needs more than Canvas 2D. */
const trace = (g, P, ox = 0, oy = 0) => { g.beginPath(); for (let i = 0; i < P.length; i++) i ? g.lineTo(P[i][0] + ox, P[i][1] + oy) : g.moveTo(P[0][0] + ox, P[0][1] + oy); g.closePath(); };
const plain = g => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
const glowAt = (g, c, x, y, r, a) => { if (a < .004) return; g.globalAlpha = min(1, a); g.drawImage(Sprites.glow(c), x - r, y - r, r * 2, r * 2); };
const nearer = (P, a, b) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[0] - a[0], ny = b[1] - a[1], s = p => (p[0] - mx) * nx + (p[1] - my) * ny, o = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], u = s(p), v = s(q); if (u <= 0) o.push(p); if (u * v < 0) { const k = u / (u - v); o.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } } return o; };
const cellsOf = (pts, box) => pts.map(p => { let P = box; for (const o of pts) if (o !== p && P.length) P = nearer(P, p, o); return { p, P }; }).filter(c => c.P.length > 2);

const Pic = {
  url: n => './assets/art/' + n + '.webp',
  /* a picture as a canvas, never larger than it will be seen */
  async load(n, job, w = 4096) {
    const im = await Assets.image('art.' + n, this.url(n)); delete Assets.images['art.' + n]; if (job) await job.breathe(); if (!im) return null;
    const k = min(1, w / im.naturalWidth), c = makeCanvas(im.naturalWidth * k, im.naturalHeight * k), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); if (job) await job.breathe(); return c;
  },
  /* its pixels, or null where the browser does not allow reading them */
  data(c) { try { return c.getContext('2d').getImageData(0, 0, c.width, c.height); } catch (e) { return null; } },
  cover(g, c, w, h, ox = 0, oy = 0) { const k = max(w / c.width, h / c.height); g.drawImage(c, -c.width * k / 2 + ox, -c.height * k / 2 + oy, c.width * k, c.height * k); }
};

/* A still painting that moves like cloth and hair do. `sway` lists soft patches:
   [x, y, radius x, radius y, how far x, how far y, phase, turns], all as parts of
   the picture. A short seamless loop is painted once and then only shown. */
const Living = {
  async make(c, sway, n, job) {
    const L = { w: c.width, h: c.height, f: [c], still: c }; if (!c || n < 2 || !sway.length) return L; const src = Pic.data(c); if (!src) return L;
    const w = c.width, h = c.height, S = new Uint32Array(src.data.buffer), G = 8, gw = ceil(w / G) + 2, gh = ceil(h / G) + 2, out = [], dx = new Float32Array(gw * gh), dy = new Float32Array(gw * gh);
    for (let f = 0; f < n; f++) {
      dx.fill(0); dy.fill(0); const ph = f / n * TAU;
      for (const [sx, sy, rx, ry, ax, ay, p0, tn = 1] of sway) { const x0 = max(0, floor((sx - rx) * w / G)), x1 = min(gw - 1, ceil((sx + rx) * w / G)), y0 = max(0, floor((sy - ry) * h / G)), y1 = min(gh - 1, ceil((sy + ry) * h / G)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const u = (x * G / w - sx) / rx, v = (y * G / h - sy) / ry, d = u * u + v * v; if (d >= 1) continue; const e = (1 - d) * (1 - d), q = ph * tn + p0 - (u * 1.7 + v * 1.3); dx[y * gw + x] += e * ax * w * (sin(q) + .35 * sin(q * 2 + 1)); dy[y * gw + x] += e * ay * h * (cos(q) + .35 * cos(q * 2 + 2)); } }
      const o = makeCanvas(w, h), og = o.getContext('2d'), im = og.createImageData(w, h), D = new Uint32Array(im.data.buffer);
      for (let y = 0; y < h; y++) {
        const gy = y / G, j = gy | 0, fy = gy - j; for (let x = 0; x < w; x++) {
          const gx = x / G, i = gx | 0, fx = gx - i, a = j * gw + i, k0 = (1 - fx) * (1 - fy), k1 = fx * (1 - fy), k2 = (1 - fx) * fy, k3 = fx * fy, X = dx[a] * k0 + dx[a + 1] * k1 + dx[a + gw] * k2 + dx[a + gw + 1] * k3, Y = dy[a] * k0 + dy[a + 1] * k1 + dy[a + gw] * k2 + dy[a + gw + 1] * k3;
          if (X < .02 && X > -.02 && Y < .02 && Y > -.02) { D[y * w + x] = S[y * w + x]; continue; }
          const px = x - X, py = y - Y, ix = floor(px), iy = floor(py); if (ix < 0 || iy < 0 || ix >= w - 1 || iy >= h - 1) { D[y * w + x] = S[min(h - 1, max(0, iy)) * w + min(w - 1, max(0, ix))]; continue; }
          const u = px - ix, v = py - iy, q = iy * w + ix, A = S[q], B = S[q + 1], C = S[q + w], E = S[q + w + 1]; if (A === B && C === E && A === C) { D[y * w + x] = A; continue; }
          const wa = (1 - u) * (1 - v) * (A >>> 24), wb = u * (1 - v) * (B >>> 24), wc = (1 - u) * v * (C >>> 24), wd = u * v * (E >>> 24), al = wa + wb + wc + wd; if (al < .5) continue; const z = 1 / al;
          D[y * w + x] = al + .5 << 24 | ((A >> 16 & 255) * wa + (B >> 16 & 255) * wb + (C >> 16 & 255) * wc + (E >> 16 & 255) * wd) * z << 16 | ((A >> 8 & 255) * wa + (B >> 8 & 255) * wb + (C >> 8 & 255) * wc + (E >> 8 & 255) * wd) * z << 8 | ((A & 255) * wa + (B & 255) * wb + (C & 255) * wc + (E & 255) * wd) * z;
        }
        if (y % 24 === 23) await job.breathe();
      }
      og.putImageData(im, 0, 0); out.push(o); await job.breathe();
    }
    L.f = out; return L;
  },
  /* u: position in the loop, in turns */
  draw(g, L, u, x, y, w, h, a = 1) { const n = L.f.length, p = wrap(u, 1) * n, i = floor(p) % n, k = p - floor(p); g.globalAlpha = a; g.drawImage(L.f[i], x, y, w, h); if (n > 1 && k > .02) { g.globalAlpha = a * k; g.drawImage(L.f[(i + 1) % n], x, y, w, h); } g.globalAlpha = 1; },
  frame(L, u) { return L.f[floor(wrap(u, 1) * L.f.length) % L.f.length]; }
};

/* A picture cut into fragments. Each one carries its own piece of the painting
   and has a position, a speed, a spin and a tumble. `hold` is how strongly they
   remember where they belong: 0 lets go, 1 puts the picture back together. */
class Pieces {
  constructor(c, n, seed, edge, alpha) {
    const r = rng(seed), w = c.width, h = c.height, A = w / h, nx = max(3, round(sqrt(n * A))), ny = max(3, round(n / nx)), pts = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) pts.push([(x + .5 + (r() - .5) * .94) / nx * w, (y + .5 + (r() - .5) * .94) / ny * h]);
    /* only neighbours can cut a cell, which keeps hundreds of them quick */
    const box = [[0, 0], [w, 0], [w, h], [0, h]], cell = i => { const cx = i % nx, cy = i / nx | 0, p = pts[i]; let P = box; for (let y = max(0, cy - 2); y <= min(ny - 1, cy + 2); y++) for (let x = max(0, cx - 2); x <= min(nx - 1, cx + 2); x++) { const o = pts[y * nx + x]; if (o !== p && P.length) P = nearer(P, p, o); } return P; };
    let seen = null; if (alpha) { const s = makeCanvas(nx * 4, ny * 4), sg = s.getContext('2d'); sg.drawImage(c, 0, 0, s.width, s.height); const d = Pic.data(s); if (d) seen = (x, y) => d.data[((min(s.height - 1, y / h * s.height | 0)) * s.width + min(s.width - 1, x / w * s.width | 0)) * 4 + 3] > 24; }
    this.w = w; this.h = h; this.p = []; const cut = []; let sx = 0, sy = 0, row = 0; const W = max(1024, ceil(sqrt(w * h * 1.9)));
    for (let i = 0; i < pts.length; i++) { const P = cell(i); if (P.length < 3) continue; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, mx = 0, my = 0; for (const [x, y] of P) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); mx += x; my += y; } mx /= P.length; my /= P.length; if (seen && !seen(mx, my) && !P.some(p => seen((p[0] + mx) / 2, (p[1] + my) / 2))) continue; x0 = floor(x0) - 1; y0 = floor(y0) - 1; const bw = ceil(x1) - x0 + 1, bh = ceil(y1) - y0 + 1; if (sx + bw > W) { sx = 0; sy += row; row = 0; } cut.push([P, x0, y0, sx, sy]); this.p.push({ sx, sy, w: bw, h: bh, ox: x0 - mx, oy: y0 - my, hx: mx - w / 2, hy: my - h / 2, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, f: 0, vf: 0, r1: r(), r2: r(), r3: r() }); sx += bw + 1; row = max(row, bh + 1); }
    this.c = makeCanvas(W, sy + row); const g = this.c.getContext('2d'); for (const [P, x0, y0, X, Y] of cut) { g.save(); g.translate(X - x0, Y - y0); trace(g, P); g.lineJoin = 'round'; g.save(); g.clip(); g.drawImage(c, 0, 0); g.restore(); if (edge) { g.globalCompositeOperation = 'source-atop'; g.strokeStyle = edge; g.lineWidth = max(1.2, w / 420); g.stroke(); } g.restore(); }
    this.loose = 0; this.hold = 1; this.age = 9;
  }
  /* a blow at (x, y), in the picture's own units from its middle */
  blow(x, y, power, spin = 1) { for (const p of this.p) { const dx = p.hx + p.x - x, dy = p.hy + p.y - y, d = hypot(dx, dy) + this.w * .06, v = power * this.w * (.5 + p.r1) / (1 + pow(d / (this.w * .5), 2) * 1.2), a = atan2(dy, dx) + (p.r2 - .5) * .7; p.vx += cos(a) * v; p.vy += sin(a) * v; p.va += (p.r3 - .5) * 16 * spin; p.vf += (p.r2 - .5) * 18 * spin; } this.hold = 0; this.loose = 1; this.age = 0; }
  /* wind(p) may add a force; at(p) may move the place a fragment wants to be */
  step(dt, o = {}) {
    this.age += dt; if (!this.loose && !o.at && !o.mouse) return; const H = this.hold * this.hold, k = 90 * H, damp = exp(-dt * (.9 + 11 * this.hold)), G = (o.gravity || 0) * this.w, m = o.mouse; let far = 0; const n = min(3, ceil(dt / .017)), s = dt / n, dm = pow(damp, 1 / n);
    for (const p of this.p) for (let j = 0; j < n; j++) {
      let tx = 0, ty = 0; if (o.at) { const q = o.at(p); tx = q[0]; ty = q[1]; } let ax = (tx - p.x) * k, ay = (ty - p.y) * k + G * (1 - H); if (m && m.f) { const dx = p.hx + p.x - m.x, dy = p.hy + p.y - m.y, d2 = dx * dx + dy * dy, R = this.w * .16, e = exp(-d2 / (R * R)); if (e > .01) { const d = sqrt(d2) + 1; ax += (dx / d * m.f + (m.vx || 0) * .9) * e * this.w * .02; ay += (dy / d * m.f + (m.vy || 0) * .9) * e * this.w * .02; p.va += (p.r3 - .5) * e * m.f * s * 2; } } if (o.wind) { const q = o.wind(p); ax += q[0] * this.w; ay += q[1] * this.w; }
      p.vx = (p.vx + ax * s) * dm; p.vy = (p.vy + ay * s) * dm; p.x += p.vx * s; p.y += p.vy * s; const tw = o.at && H > .2 ? hypot(tx, ty) / this.w : 0; p.va = (p.va + (tw * (p.r3 - .5) * 5 - this.near(p.a)) * k * .8 * s) * dm; p.vf = (p.vf + (tw * (p.r2 - .5) * 7 - this.near(p.f)) * k * .8 * s) * dm; p.a += p.va * s; p.f += p.vf * s; far = max(far, abs(p.x) + abs(p.y) + abs(this.near(p.a)) * 40 + abs(this.near(p.f)) * 40);
    }
    this.far = far / this.w; if (this.hold >= .97 && this.far < .004 && !(m && m.f > .5)) { this.loose = 0; for (const p of this.p) p.x = p.y = p.vx = p.vy = p.a = p.va = p.f = p.vf = 0; } else this.loose = 1;
  }
  near(a) { return a - round(a / TAU) * TAU; }
  /* (cx, cy, k) puts the middle of the picture on screen; all in CSS pixels */
  draw(g, cx, cy, k, a = 1, lit = 0, fade) {
    for (const p of this.p) { const c = cos(p.a) * k, s = sin(p.a) * k, f = cos(p.f), al = fade ? a * fade(p) : a; if (al < .01) continue; g.globalAlpha = al; g.setTransform(c, s, -s * f, c * f, cx + (p.hx + p.x) * k, cy + (p.hy + p.y) * k); g.drawImage(this.c, p.sx, p.sy, p.w, p.h, p.ox, p.oy, p.w, p.h); if (lit && f < .8) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * lit * (1 - abs(f)); g.drawImage(this.c, p.sx, p.sy, p.w, p.h, p.ox, p.oy, p.w, p.h); g.globalCompositeOperation = 'source-over'; } }
    plain(g);
  }
}

/* A picture that is carried off as grains of its own paint. u: 0 whole, 1 gone.
   Everything is a function of u, so it runs backwards as well as forwards. */
class Grains {
  constructor(c, n, seed) {
    const r = rng(seed), A = c.width / c.height, nx = round(sqrt(n * A)), ny = round(n / nx), s = makeCanvas(nx, ny), d = (s.getContext('2d').drawImage(c, 0, 0, nx, ny), Pic.data(s)), q = v => min(255, (v >> 5) * 36 + 10), by = new Map(); this.c = c; this.w = c.width; this.h = c.height; this.seed = seed;
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = (y * nx + x) * 4; if (d && d.data[i + 3] < 90) continue; const k = d ? `rgb(${q(d.data[i])},${q(d.data[i + 1])},${q(d.data[i + 2])})` : '#9ab'; if (!by.has(k)) by.set(k, []); const u = (x + r()) / nx, v = (y + r()) / ny; by.get(k).push({ x: (u - .5) * this.w, y: (v - .5) * this.h, t: this.when(u, v), r1: r(), r2: r(), s: .6 + r() * 1.1 }); }
    this.by = [...by]; this.cell = c.width / nx; this.m = makeCanvas(48, 72); this.mi = this.m.getContext('2d').createImageData(48, 72); this.o = makeCanvas(c.width, c.height);
  }
  when(u, v) { return clamp(.06 + (.5 * u + .22 * v) + Noise.fbm(u * 5 + this.seed, v * 6, 3) * .34, .01, .74); }
  draw(g, src, u, cx, cy, k, a = 1, wind = 1, up = -.35) {
    if (u <= 0) { g.globalAlpha = a; g.drawImage(src, cx - this.w * k / 2, cy - this.h * k / 2, this.w * k, this.h * k); g.globalAlpha = 1; return; }
    if (u < .8) { const D = this.mi.data; if (!this.th) { this.th = new Float32Array(48 * 72); for (let y = 0; y < 72; y++) for (let x = 0; x < 48; x++) this.th[y * 48 + x] = this.when(x / 47, y / 71); } for (let i = 0; i < this.th.length; i++) D[i * 4 + 3] = clamp((this.th[i] - u) / .05 + .5) * 255; this.m.getContext('2d').putImageData(this.mi, 0, 0); const o = this.o.getContext('2d'); o.globalCompositeOperation = 'copy'; o.drawImage(src, 0, 0, this.w, this.h); o.globalCompositeOperation = 'destination-in'; o.drawImage(this.m, 0, 0, this.w, this.h); g.globalAlpha = a; g.drawImage(this.o, cx - this.w * k / 2, cy - this.h * k / 2, this.w * k, this.h * k); }
    const W = this.w * k; for (const [c, L] of this.by) { g.fillStyle = c; for (const p of L) { const e = (u - p.t + .02) / .27; if (e <= 0 || e >= 1) continue; const q = e * e, z = this.cell * k * 1.15 * p.s * (1 - q * .7), n = Noise.at(p.x / this.w * 4 + e * 1.4, p.y / this.h * 5 + 9), m = Noise.at(p.x / this.w * 4 + 20, p.y / this.h * 5 + e * 1.4); g.globalAlpha = a * (1 - q); g.fillRect(cx + p.x * k + W * wind * (q * (.25 + p.r1 * .55) + n * q * .5) - z / 2, cy + p.y * k + W * (q * up * (.3 + p.r2) + m * q * .45) - z / 2, z, z); } } g.globalAlpha = 1;
  }
}

/* Lightning, from one point to another. The same seed draws the same bolt. */
function bolt(g, x0, y0, x1, y1, seed, w, col, a, forks = 2) {
  if (a < .01) return; const D = hypot(x1 - x0, y1 - y0) + .1, nx = -(y1 - y0) / D, ny = (x1 - x0) / D, n = clamp(D / 13, 20, 64) | 0, P = []; for (let i = 0; i <= n; i++) { const u = i / n, e = sin(u * Math.PI) * D, o = (Noise.at(u * 3 + seed * 7.3, seed * 1.7) * .16 + Noise.at(u * 11 + seed * 3.1, seed * 5.3) * .06 + Noise.at(u * n * .9, seed * 9.7) * .02) * e; P.push([x0 + (x1 - x0) * u + nx * o, y0 + (y1 - y0) * u + ny * o]); }
  g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round'; for (const [k, c, al] of [[9, col, .16], [3.4, col, .5], [1, [255, 255, 255], 1]]) { g.strokeStyle = rgba(c, 1); g.lineWidth = w * k; g.globalAlpha = a * al; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
  for (let f = 0; f < forks; f++) { const i = min(n - 2, 4 + floor(abs(Noise.at(seed * 3 + f * 5.7, 4)) * n)), p = P[i], q = Noise.at(seed + f * 2.9, 8) * 2.4, L = D * (.16 + .2 * abs(Noise.at(seed, f * 3.3))), an = atan2(y1 - y0, x1 - x0) + q; bolt(g, p[0], p[1], p[0] + cos(an) * L, p[1] + sin(an) * L, seed + f * 11.3 + 1, w * .55, col, a * .7, f ? 0 : forks - 1); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
/* how bright a strike of a given age is: two beats, then gone */
const strike = a => a < 0 || a > .9 ? 0 : exp(-a * 9) + .8 * exp(-pow((a - .19) / .05, 2));

/* The pointer as a lamp: the painting underneath really gets brighter there. */
function lamp(g, F, rgb, r, a) { if (!F.mouse.in || F.reduced || a < .01) return; plain(g); g.globalCompositeOperation = 'color-dodge'; g.globalAlpha = a; g.drawImage(Sprites.glow(rgb), F.mouse.x - r, F.mouse.y - r, r * 2, r * 2); plain(g); }
/* Drifting mist made once, reused everywhere, tinted by the place it is in. */
async function mist(job, rgb, seed) { return bake(512, 160, job, (u, v, o) => { const n = Noise.fbm(u * 8 + seed * 8, v * 3 + seed, 5, 7, 255); o[0] = rgb[0]; o[1] = rgb[1]; o[2] = rgb[2]; o[3] = 230 * smooth(-.3, .8, n) * pow(sin(v * Math.PI), 1.3); }); }
function drift(g, c, t, speed, y, h, a, w = 1750) { const o = wrap(t * speed, w); g.globalAlpha = a; for (let i = -2; i < 2; i++) g.drawImage(c, i * w + o, y, w + 2, h); g.globalAlpha = 1; }
/* ================================= 16  DIMENSIONS 02 TO 06 ================ */
/* Each block is one world. They share nothing but the tools above, so any of
   them can be repainted alone. Paintings live in assets/art, layered by depth. */

/* Flames, auras, smoke: a painting of fire on black, rising through itself. */
function rise(g, c, t, x, y, w, h, a, n = 3, rate = .55, mode = 'screen') {
  if (!c || a < .01) return; g.globalCompositeOperation = mode; for (let i = 0; i < n; i++) { const u = wrap(t * rate + i / n + (x * .37 % 1), 1), e = sin(u * Math.PI), f = (i + floor(t * rate + i / n)) % 2 ? -1 : 1, H = h * (.82 + .42 * u); g.globalAlpha = min(1, a * e); g.save(); g.translate(x + Noise.at(t * .8 + i * 5, x * .01) * w * .05, y - h * .1 * u); g.scale(f, 1); g.drawImage(c, -w / 2, -H, w, H); g.restore(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
const tintOf = (c, col) => { const o = makeCanvas(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = rgba(col, 1); g.fillRect(0, 0, o.width, o.height); return o; };
const MAPPED = 1720 / 1344;                                                        // painting pixels to world units
const onPlate = (g, c, pan = 0) => { if (c) g.drawImage(c, -860 + pan, -491.5, 1720, 983); };
const loops = { low: 1, medium: 5, high: 7, ultra: 9 };
const shards = { low: 110, medium: 230, high: 400, ultra: 620 };

/* A painted figure: moving hair and cloth, glowing eyes, and a body that can
   fly apart and find its way back. `meta` comes from CAST in the config. */
async function figure(id, job, k, n) {
  const m = CAST[id], c = await Pic.load(m.src, job, 580 * k); if (!c) return null; const L = await Living.make(c, m.sway, n, job); await job.breathe(); const pc = new Pieces(c, shards[Quality.tier], 40 + m.src.length, null, true); await job.breathe();
  return { m, L, pc, w: c.width, h: c.height };
}

/* ---------------------------------------------- 02  The Anime Abyss ------ */
Registry.define('anime', {
  async build(R, job) {
    const r = rng(77), k = R.scale, w = 1800 * k; [R.far, R.near] = [await Pic.load('anime-far', job, w), await Pic.load('anime-near', job, w)]; R.cast = [];
    for (const id of ['storm', 'frost', 'ember', 'blade']) { const f = await figure(id, job, k, loops[Quality.tier]); if (f) R.cast.push(f); }
    const au = await Pic.load('fx-aura', job, 380); if (au) for (const f of R.cast) f.aura = tintOf(au, f.m.col.map(v => min(255, v + 40))); R.fog = await mist(job, [236, 150, 220], 1);
    R.petals = Array.from({ length: 150 }, () => ({ x: r() * 2, y: r(), d: .25 + pow(r(), 1.6) * 1.5, s: .5 + r(), v: .5 + r(), a: r() * TAU, dx: 0, dy: 0 })); R.rocks = Array.from({ length: 16 }, () => ({ x: (r() - .5) * 900, y: r(), s: 6 + r() * r() * 30, a: r() * 9, P: Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU, q = .6 + r() * .5; return [cos(a) * q, sin(a) * q]; }) })); R.n = 0; R.go = null; R.charge = 0; R.near2 = 0;
  },
  place(S) { return [S.fx * 1.12 + 40 * S.wide, S.wide < .4 ? 40 : 96, 1010]; },
  tap(F, T) {
    const R = this.R, d_ = this; if (!R || !R.cast.length) return; if (R.full > .45 || F.t - (R.freed || -9) < .5) { d_.taps.pop(); return; }
    if (R.over && !R.go) { const f = R.cast[R.n]; f.pc.blow(R.lx, R.ly, .8); R.go = { t: F.t, from: R.n, to: (R.n + 1) % R.cast.length, set: false }; F.jolt = 9; T.hit = 1; return; } T.slash = 1; F.jolt = 5;
  },
  draw(g, F, q, S) {
    const { R, d, t, hw, hh } = S, pan = -10 * (1 - S.wide), V = F.V, surge = Scene.age(d, 'surge', F), su = surge >= 0 ? smooth(0, .5, surge) * (1 - smooth(1.6, 4, surge)) : 0, la = Scene.age(d, 'lightning', F), fl = strike(la), C = R.cast, G = R.go, still = F.t === R.at; R.at = F.t; const dt = still ? 0 : F.dt;
    /* holding the pointer gathers power, letting go releases it */
    const m = F.mouse; R.hold = m.down && S.inn >= 1 && S.out <= 0 ? (R.hold || 0) + dt : 0; if (m.down) R.full = R.charge; else if (R.full > .45) { d.taps.push({ x: m.x, y: m.y, t: F.t, s: Math.random(), blast: R.full }); R.freed = F.t; F.jolt = 16 * R.full; for (const p of R.petals) { p.dx = (Math.random() - .5) * 1600; p.dy = -Math.random() * 900; } R.full = 0; } else R.full = 0; R.charge = approach(R.charge, R.hold > .28 ? 1 : 0, R.hold > .28 ? 1.1 : 3, dt); if (R.charge > .3 && m.down) F.jolt = max(F.jolt || 0, 5 * R.charge);
    let blast = 0; for (const T of d.taps) if (T.blast) blast = max(blast, exp(-(F.t - T.t) * 2.6) * T.blast); const pow1 = min(1.4, su * .6 + R.charge + blast), cur = C[R.n], col = cur ? cur.m.col : [226, 44, 128];
    S.layer(g, .04); onPlate(g, R.far, pan); if (fl > .02) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = fl * .4; onPlate(g, R.far, pan); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    g.globalCompositeOperation = 'lighter'; glowAt(g, [255, 226, 246], -345 + pan, -310, 420, .08 + .04 * sin(t * .7)); g.globalCompositeOperation = 'source-over'; drift(g, R.fog, t, 7, 40, 260, .26); drift(g, R.fog, t + 60, -11, 150, 230, .32);
    if (fl > .02) { const e = d.ev.lightning, x = lerp(-700, 700, e.r); S.layer(g, .06); bolt(g, x, -520, x + (e.r2 - .5) * 420, 90 + e.r3 * 120, floor(e.r * 99) + (la > .14 ? 3 : 0), 2.2, [220, 150, 255], fl, 3); }
    S.layer(g, .22); onPlate(g, R.near, pan); g.globalAlpha = 1;
    /* the figure */
    const [X, Y, H] = this.place(S), D = .5; if (cur) {
      const f = cur, u = t / 4.6, W = H * f.w / f.h, kz = S.s * S.zoom(D); S.layer(g, D); const bob = sin(t * 1.1) * 5 - R.charge * 26, x0 = X - W / 2, y0 = Y - H / 2 + bob, p = S.point(D), lx = (p[0] - X) / W, ly = (p[1] - Y - bob) / H, over = S.hot && S.inn >= 1 && S.out <= 0 && abs(lx) < .34 && abs(ly) < .5; R.over = over; R.lx = lx * f.w; R.ly = ly * f.h; if (over) F.hot = 1; R.near2 = approach(R.near2, over ? 1 : 0, 4, dt); const whole = !G && f.pc.hold >= 1 && !f.pc.loose, al = G ? 1 - smooth(.7, 1.3, F.t - G.t) : 1;
      g.globalCompositeOperation = 'lighter'; glowAt(g, col, X, Y - 60, 560, .28 + pow1 * .4); g.globalCompositeOperation = 'source-over'; if (f.aura) { const A = (.42 + pow1 * .5 + R.near2 * .22) * al; rise(g, f.aura, t, X, Y + H * .56, W * (1.25 + pow1 * .35), H * (1.16 + pow1 * .28), A, S.rich ? 4 : 2, .7 + pow1 * .5); }
      /* loose stone answers to power */
      const up = clamp(.15 + pow1); g.globalAlpha = 1; for (const k of R.rocks) { const v = wrap(k.y + t * .03 * (1 + up), 1), s = k.s * (.6 + up * .5); g.save(); g.translate(X + k.x * (1 + pow1 * .2), Y + H * .5 - v * H * 1.1); g.rotate(k.a + t * .3); g.scale(s, s); trace(g, k.P); g.globalAlpha = sin(v * Math.PI) * up; g.fillStyle = '#160a1e'; g.fill(); g.strokeStyle = rgba(col, .8); g.lineWidth = 1.6 / s; g.stroke(); g.restore(); }
      S.layer(g, D); if (whole) { Living.draw(g, f.L, u, x0, y0, W, H); if (pow1 > .1 || fl > .05) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = min(.5, pow1 * .2 + fl * .4); g.drawImage(Living.frame(f.L, u), x0, y0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } }
      else { const sc = kz * H / f.h, sx = V.W / 2 - F.px * D * 46 * S.s + X * kz, sy = V.H / 2 - F.py * D * 26 * S.s + (Y + bob) * kz; f.pc.step(dt, { gravity: G ? .12 : 0, mouse: { x: R.lx, y: R.ly, f: min(30, m.speed * .03), vx: m.vx * .02, vy: m.vy * .02 } }); f.pc.draw(g, sx, sy, sc, al, .9); if (!G) { f.pc.hold = min(1, f.pc.hold + dt * .75); } S.layer(g, D); }
      /* eyes: the light comes from inside */
      if (whole || f.pc.hold > .8) { const b = .55 + .25 * sin(t * 2.1) + R.near2 * .8 + pow1; g.globalCompositeOperation = 'lighter'; for (const [ex, ey, es] of f.m.eyes) { const x = x0 + ex * W, y = y0 + ey * H; glowAt(g, f.m.eye, x, y, 24 * es * (1 + pow1 * .7), b * .55); glowAt(g, [255, 255, 255], x, y, 6 * es, b * .7); g.save(); g.translate(x, y); g.scale(1, .06); glowAt(g, f.m.eye, 0, 0, 170 * es * (.4 + R.near2 + pow1), b * .8); g.restore(); } g.globalCompositeOperation = 'source-over'; }
      /* sparks between the hand and the pointer */
      if (over || pow1 > .3) { const a = floor(t * 14), hx = x0 + f.m.hand[0] * W, hy = y0 + f.m.hand[1] * H; if (whole) { if (over) bolt(g, hx, hy, p[0], p[1], a * 3.1, 1.1, f.m.eye, .55 * R.near2, 1); if (pow1 > .3) for (let i = 0; i < 3; i++) { const an = Noise.at(a * .7, i * 9) * 6; bolt(g, X, Y, X + cos(an) * 520, Y + sin(an) * 520, a + i * 17, 1.4, f.m.eye, .5 * min(1, pow1), 1); } } S.layer(g, D); }
    }
    if (G) { const a = F.t - G.t; if (!G.set && a > 1.05) { G.set = true; R.n = G.to; const c = C[G.to].pc, f = C[G.to]; for (const p of c.p) { const an = p.r1 * TAU, q = f.w * (.7 + p.r2 * 1.1); p.x = cos(an) * q - p.hx * .5; p.y = sin(an) * q * 1.2 - p.hy * .5; p.a = (p.r3 - .5) * 9; p.f = (p.r1 - .5) * 9; p.vx = -sin(an) * f.w * 1.2; p.vy = cos(an) * f.w * 1.2; } c.hold = .12; c.loose = 1; R.go = null; const o = C[G.from].pc; o.hold = 1; o.loose = 0; for (const p of o.p) p.x = p.y = p.vx = p.vy = p.a = p.va = p.f = p.vf = 0; } }
    /* wind made visible */
    const gust = .3 + su + (m.in ? min(1, abs(m.vx) / 1600) : 0); g.globalAlpha = 1; const np = R.petals.length * min(1, S.amt); for (let i = 0; i < np; i++) { const b = R.petals[i], W = hw * 2.6; b.dx *= exp(-dt * 1.6); b.dy *= exp(-dt * 1.6); b.gx = (b.gx || 0) + (30 + 160 * gust * b.v) * dt * (.4 + b.d) + b.dx * dt; b.gy = (b.gy || 0) + (26 * b.v - 120 * R.charge) * dt + b.dy * dt; S.layer(g, b.d); const x = wrap(b.x * W + b.gx + sin(t * b.v + b.a) * 24, W) - W / 2, y = wrap(b.y * hh * 2.4 + b.gy + cos(t * .7 * b.v + b.a) * 20, hh * 2.4) - hh * 1.2, s = 5.5 * b.s; g.translate(x, y); g.rotate(b.a + t * b.v); g.scale(1, .45 + .5 * sin(t * 2.2 * b.v + b.a)); g.globalAlpha = b.d > 1.3 ? .35 : .85; g.fillStyle = i % 5 ? '#f48bd6' : '#ffe3f6'; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .9, s, 0); g.quadraticCurveTo(0, s * .7, -s, 0); g.fill(); }
    plain(g); lamp(g, F, [190, 110, 180], 250 * V.u, .3 * S.inn);
    for (const T of d.taps) { const a = F.t - T.t; if (T.blast && a < 1.2) { g.globalCompositeOperation = 'lighter'; const [X2, Y2] = [V.W / 2 + X * S.s, V.H / 2 + Y * S.s], r = easeOut(a / 1.1) * V.D * .8; for (const [w, al] of [[40, .2], [10, .6], [2, 1]]) { g.strokeStyle = rgba(w > 5 ? col : [255, 255, 255], 1); g.globalAlpha = al * (1 - a / 1.2); g.lineWidth = w * V.u; g.beginPath(); g.ellipse(X2, Y2, r, r * .62, -.1, 0, TAU); g.stroke(); } g.globalAlpha = exp(-a * 7) * .8 * T.blast; g.fillStyle = '#fff'; g.fillRect(0, 0, V.W, V.H); plain(g); } if (T.slash && a < .75) this.slash(g, F, q, T, a, col); }
  },
  /* one cut through the picture itself: the two halves slip, then close */
  slash(g, F, q, T, a, col) {
    const V = F.V, an = -.62 + (T.s - .5) * 1.7, c = cos(an), s = sin(an), L = V.D, k = easeOut(a / .09), off = 34 * V.u * (exp(-a * 5) - exp(-a * 40)) * (F.reduced ? 0 : 1); if (off > .6 && g === App.g) { const sp = Layers.spare(V, q); sp.g.globalCompositeOperation = 'copy'; sp.g.drawImage(App.cv, 0, 0, V.W, V.H); sp.g.globalCompositeOperation = 'source-over'; for (const sd of [-1, 1]) { g.save(); plain(g); g.beginPath(); g.moveTo(T.x - c * L, T.y - s * L); g.lineTo(T.x + c * L, T.y + s * L); g.lineTo(T.x + c * L - s * L * sd, T.y + s * L + c * L * sd); g.lineTo(T.x - c * L - s * L * sd, T.y - s * L + c * L * sd); g.closePath(); g.clip(); g.drawImage(sp.c, c * off * sd, s * off * sd, V.W, V.H); g.restore(); } }
    plain(g); g.globalCompositeOperation = 'lighter'; const f = 1 - smooth(.08, .7, a); for (const [w, cc, al] of [[34, col, .25], [9, col, .8], [3, [255, 255, 255], 1]]) { g.fillStyle = rgba(cc, 1); g.globalAlpha = al * f; const W = w * V.u * f, e = L * .6 * k; g.beginPath(); g.moveTo(T.x - c * e, T.y - s * e); g.lineTo(T.x - s * W / 2, T.y + c * W / 2); g.lineTo(T.x + c * e, T.y + s * e); g.lineTo(T.x + s * W / 2, T.y - c * W / 2); g.fill(); } plain(g);
  },
  mouth: (a, F) => 1 + .5 * pow(1 - min(1, abs(Noise.at(a / TAU * 16, F.t * 1.4, 15)) * 2.2), 2)
});

/* ------------------------------------------- 03  The Fallen Kingdom ------ */
Registry.define('fallen', {
  async build(R, job) {
    const r = rng(1181), k = R.scale, w = 1800 * k; [R.far, R.mid, R.near] = [await Pic.load('fallen-far', job, w), await Pic.load('fallen-mid', job, w), await Pic.load('fallen-near', job, w)];
    const n = loops[Quality.tier], dr = await Pic.load('fallen-dragon', job, 900 * min(1, k)); if (dr) R.dragon = await Living.make(dr, CAST.dragon.sway, n, job); const kn = await Pic.load('fallen-knight', job, 460 * k); if (kn) R.knight = await Living.make(kn, CAST.knight.sway, n, job);
    const wr = await Pic.load('fallen-wraith', job, 420 * k); if (wr) { R.wraith = wr; R.gone = new Grains(wr, 1700, 4); } R.fire = await Pic.load('fx-fire', job, 640); R.blast = await Pic.load('fx-blast', job, 512); R.fog = await mist(job, [150, 112, 84], 5); R.dark = await mist(job, [22, 18, 20], 8);
    R.runes = plate(640, 640, k, g => { g.strokeStyle = '#ffb066'; g.lineCap = 'square'; g.lineWidth = 3; for (const q of [296, 214, 204]) { g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke(); } g.lineWidth = 6; for (let i = 0; i < 22; i++) { g.save(); g.rotate(i / 22 * TAU); g.translate(0, -254); const f = r() * 5 | 0, l = (a, b, c, e) => { g.beginPath(); g.moveTo(a * 13, b * 22); g.lineTo(c * 13, e * 22); g.stroke(); }; l(0, -1, 0, 1); if (f < 3) l(0, -1, 1, -.3); if (f % 2) l(0, 0, -1, .7); if (f > 1) l(0, .1, 1, .8); if (f === 4) l(-1, -1, 0, -.4); g.restore(); } g.lineWidth = 2.5; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, b = (i + 3) / 7 * TAU; g.beginPath(); g.moveTo(cos(a) * 204, sin(a) * 204); g.lineTo(cos(b) * 204, sin(b) * 204); g.stroke(); } });
    R.ash = Array.from({ length: 150 }, () => ({ x: r() * 2, y: r(), d: .2 + pow(r(), 1.7) * 1.6, s: .5 + r(), v: .5 + r(), a: r() * TAU })); R.embers = Array.from({ length: 130 }, () => ({ x: r() * 2, y: r(), d: .3 + r() * 1.3, s: .5 + r() * r() * 1.8, v: .5 + r(), a: r() * TAU })); R.heat = 0; R.breath = []; R.rub = []; R.rx = 0; R.ry = 0;
  },
  tap(F, T) {
    const R = this.R; if (!R) return; if (R.wOver) { R.wGo = F.t; T.hit = 1; return; } if (T.y < F.V.H * .55 && R.dragon) { if (!R.fly || F.t - R.fly.t > 11) { R.fly = { t: F.t - .6, dir: T.x > F.V.W / 2 ? 1 : -1, y: Math.random() }; T.call = 1; } else { R.fly.aim = [T.x, T.y, F.t]; } return; } T.boom = 1; F.jolt = 15; R.heat = min(1.6, R.heat + .5);
  },
  draw(g, F, q, S) {
    const { R, d, t, hw, hh } = S, V = F.V, still = R.at === F.t, dt = still ? 0 : F.dt, pan = lerp(-315, 0, S.wide), M = MAPPED, P = (x, y) => [(x - 672) * M + pan, (y - 384) * M], EM = [255, 126, 46], la = Scene.age(d, 'storm', F), fl = strike(la), toll = Scene.age(d, 'toll', F), tl = toll >= 0 ? exp(-toll * .9) : 0; R.at = F.t; R.heat = max(0, R.heat - dt * .09);
    S.layer(g, .03); onPlate(g, R.far, pan); drift(g, R.dark, t, 16, -520, 300, .75, 2200); drift(g, R.dark, t + 40, 9, -420, 260, .5, 1900);
    if (fl > .02) { const e = d.ev.storm, x = lerp(-620, 500, e.r) + pan; g.globalCompositeOperation = 'lighter'; g.globalAlpha = fl * .5; onPlate(g, R.far, pan); glowAt(g, [196, 206, 255], x, -420, 620, fl * .8); bolt(g, x, -520, x + (e.r2 - .5) * 320, -40 + e.r3 * 170, floor(e.r * 99) + (la > .14 ? 5 : 0), 2, [186, 200, 255], fl, 3); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    /* far away, others of its kind */
    if (R.dragon) for (let i = 0; i < 3; i++) { const u = wrap(t * (.011 + i * .003) + i * .37, 1), a = u * TAU, x = -215 + pan + cos(a) * (420 + i * 90), y = -330 + sin(a * 2) * 50 + i * 38, w = 74 + i * 26, dir = -sin(a) > 0 ? 1 : -1; g.save(); g.translate(x, y); g.scale(dir * CAST.dragon.face, 1); g.rotate(sin(t * .7 + i) * .1); const fr = Living.frame(R.dragon, t * .55 + i * .3), h = w * fr.height / fr.width; g.globalCompositeOperation = 'multiply'; g.globalAlpha = .9; g.drawImage(R.dragon.sil || (R.dragon.sil = this.shade(fr)), -w / 2, -h / 2 * (1 + .25 * sin(t * 3 + i)), w, h * (1 + .25 * sin(t * 3 + i))); g.restore(); }
    S.layer(g, .1); onPlate(g, R.mid, pan); if (fl > .02) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = fl * .3; onPlate(g, R.mid, pan); g.globalCompositeOperation = 'source-over'; }
    /* the castle burns */
    const hot = .75 + R.heat * .6 + tl * .3; for (const [x, y, w, h, a] of [[846, 600, 120, 130, .85], [932, 446, 70, 80, .8], [800, 660, 150, 80, .6]]) { const [X, Y] = P(x, y); rise(g, R.fire, t + x, X, Y + h * .12, w * M * 1.45, h * M * (.9 + R.heat * .35), a * hot, 3, .8); g.globalCompositeOperation = 'lighter'; glowAt(g, EM, X, Y - h * .4, w * 2.6, (.3 + .1 * Noise.at(t * 5, x)) * hot); g.globalCompositeOperation = 'source-over'; }
    if (R.heat > .05) for (const [x, y, w, h] of [[840, 210, 60, 150], [1010, 250, 70, 130], [768, 260, 50, 110], [905, 320, 100, 190]]) { const [X, Y] = P(x, y); rise(g, R.fire, t + y, X, Y + 8, w * M * 1.5, h * M * min(1.05, R.heat + .3), min(1, R.heat * 1.2), 3, .9); }
    drift(g, R.fog, t, 18, 120, 250, .55); this.fly(g, F, q, S, P, dt); S.layer(g, .3); drift(g, R.fog, t + 30, -24, 230, 240, .5, 2000);
    /* something stands among the trees, for as long as it is not looked at */
    if (R.wraith) { const h2 = Scene.age(d, 'haunt', F), [X, Y] = [S.wide > .4 ? -300 : -60 + pan * .1, 70 + sin(t * .8) * 10], H = 430, W = H * R.wraith.width / R.wraith.height, p = S.point(.3), over = h2 > .6 && h2 < 8 && S.hot && abs(p[0] - X) < W * .4 && abs(p[1] - Y) < H * .5; R.wOver = over && !R.wGo; if (R.wOver) F.hot = 1; let al = h2 >= 0 ? smooth(0, 2, h2) * (1 - smooth(6.6, 8.4, h2)) : 0, u = 0; if (R.wGo) { u = clamp((F.t - R.wGo) / 2.2); if (u >= 1) { R.wGo = 0; d.ev.haunt = null; al = 0; } else al = max(al, .95); } al = max(al, fl > .3 && h2 < 0 ? fl * .5 : 0); if (al > .01) { const kz = S.s * S.zoom(.3), sx = V.W / 2 - F.px * .3 * 46 * S.s + X * kz, sy = V.H / 2 - F.py * .3 * 26 * S.s + Y * kz; plain(g); R.gone.draw(g, R.wraith, u, sx, sy, kz * H / R.wraith.height, al * .93, .8, -.6); S.layer(g, .3); if (!u) { g.globalCompositeOperation = 'lighter'; for (const [ex, ey] of CAST.wraith.eyes) glowAt(g, EM, X - W / 2 + ex * W + clamp((p[0] - X) / 300, -1, 1) * 3 * S.hot, Y - H / 2 + ey * H, 20, al * (.7 + .3 * sin(t * 3))); g.globalCompositeOperation = 'source-over'; } } }
    S.layer(g, .34); onPlate(g, R.near, pan); drift(g, R.fog, t + 9, 34, 330, 230, .38, 1900);
    /* the ring in the ground follows the hand */
    const p = S.point(.55); if (S.hot && p[1] > 170 && S.inn >= 1) { R.rx = approach(R.rx, p[0], 5, dt); R.ry = approach(R.ry, p[1], 5, dt); R.rn = approach(R.rn || 0, 1, 3, dt); } else R.rn = approach(R.rn || 0, 0, 2, dt); if (R.rn > .02) { S.layer(g, .55); g.translate(R.rx, R.ry); g.scale(.55, .15); g.rotate(t * .2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = R.rn * .85; put(g, R.runes); g.rotate(-t * .5); g.globalAlpha = R.rn * .4; put(g, R.runes, 0, 0, .6); S.layer(g, .55); g.translate(R.rx, R.ry); g.scale(1, .3); glowAt(g, EM, 0, 0, 260, R.rn * .5); g.globalCompositeOperation = 'source-over'; }
    if (R.knight) { const f = R.knight, H = S.wide > .4 ? 640 : 470, W = H * f.w / f.h, X = S.wide > .4 ? min(500, S.hw - 300) : 70, Y = S.wide > .4 ? hh * 1.02 - H * .46 : 60; S.layer(g, .62); Living.draw(g, f, t / 4, X - W / 2, Y - H / 2, W, H); if (fl > .05) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = fl * .5; g.drawImage(Living.frame(f, t / 4), X - W / 2, Y - H / 2, W, H); g.globalCompositeOperation = 'source-over'; } g.globalAlpha = 1; }
    const gu = Scene.age(d, 'gust', F), gust = gu >= 0 ? smooth(0, 1, gu) * (1 - smooth(2, 5, gu)) : 0; g.globalCompositeOperation = 'lighter'; const ne = R.embers.length * min(1, S.amt) * (.6 + min(.4, R.heat)); for (let i = 0; i < ne; i++) { const b = R.embers[i], W = hw * 2.4; S.layer(g, b.d); const u = wrap(b.y + t * .05 * b.v, 1), x = wrap(b.x * W + Noise.at(b.a, t * .22) * 140 + t * 16 + gust * 90 * b.v, W) - W / 2, y = hh * 1.2 - u * hh * 2.2; glowAt(g, i % 4 ? EM : [255, 214, 140], x, y, 8 * b.s, (1 - u) * (.5 + .5 * sin(t * 6 * b.v + b.a)) * (1 + gust)); }
    g.globalCompositeOperation = 'source-over'; const na = R.ash.length * min(1, S.amt); for (let i = 0; i < na; i++) { const b = R.ash[i], W = hw * 2.6; S.layer(g, b.d); const y = wrap(b.y + t * .026 * b.v * (.6 + b.d * .5), 1) * hh * 2.5 - hh * 1.25, x = wrap(b.x * W + sin(t * .5 * b.v + b.a) * 34 + t * 18 + gust * 130 * b.d, W) - W / 2, s = 2.5 * b.s; g.translate(x, y); g.rotate(b.a + t * b.v * .7); g.globalAlpha = b.d > 1.2 ? .3 : .55; g.fillStyle = b.d > 1.2 ? '#6d6a62' : '#b9b4a6'; g.fillRect(-s, -s * .45 * (1 + sin(t * 2 * b.v + b.a) * .6), s * 2, s * .9); }
    plain(g); lamp(g, F, [200, 130, 70], 260 * V.u, .34 * S.inn);
    for (const T of d.taps) { const a = F.t - T.t; if (T.boom && a < 2.4) { this.boom(g, F, R, T.x, T.y, a, 250 * V.u, T.s); } if (T.call && a < 1.2) { g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#ffd9a0'; for (let i = 0; i < 3; i++) { const b = a - i * .14; if (b < 0) continue; g.globalAlpha = (1 - a / 1.2) * .7; g.lineWidth = 1.5; g.beginPath(); g.arc(T.x, T.y, b * 160 * V.u, 0, TAU); g.stroke(); } plain(g); } }
  },
  shade(c) { const o = makeCanvas(160, 160 * c.height / c.width), g = o.getContext('2d'); g.drawImage(c, 0, 0, o.width, o.height); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(16,9,8,.92)'; g.fillRect(0, 0, 160, 160); return o; },
  boom(g, F, R, x, y, a, r, s) { const V = F.V; g.globalCompositeOperation = 'screen'; const k = easeOut(a / .5, 3), f = 1 - smooth(.12, 1, a); if (R.blast && f > .01) { for (let i = 0; i < 2; i++) { g.save(); g.translate(x, y - r * .25 * k); g.rotate(s * 6 + i * 2 + a * .3); g.globalAlpha = f * (i ? .7 : 1); const z = r * (.3 + k * (i ? 1.35 : 1)); g.drawImage(R.blast, -z, -z, z * 2, z * 2); g.restore(); } } g.globalCompositeOperation = 'lighter'; glowAt(g, [255, 170, 80], x, y, r * 2.4, .9 * exp(-a * 5)); for (let i = 0; i < 40; i++) { const an = -Math.PI * abs(Noise.at(i * 3.7, s * 90)) * 1.6 + .3, v = r * (1 + 2.2 * abs(Noise.at(i * 1.9, 4))), X = x + cos(an) * v * a * .9, Y = y + sin(an) * v * a * 1.2 + a * a * r * 1.3; glowAt(g, [255, 140, 56], X, Y, (4 + i % 5 * 2) * V.u, 1 - a / 2.4); } plain(g); },
  /* the great one crosses the sky, and sometimes speaks */
  fly(g, F, q, S, P, dt) {
    const { R, d, t } = S, V = F.V; if (!R.dragon) return; const e = d.ev.dragon; if (e && e !== R.eSeen) { R.eSeen = e; if (!R.fly || F.t - R.fly.t > 13) R.fly = { t: F.t, dir: e.r < .5 ? 1 : -1, y: e.r2 }; } const L = R.fly, D = .2; S.layer(g, D); if (L) {
      const a = F.t - L.t, u = a / 10; if (u < 1.05) {
        const W = S.wide > .4 ? 620 : 360, sp = S.hw + W * .7, x = L.dir * lerp(-sp, sp, u), y = -250 + L.y * 60 + sin(u * 5) * 46 - sin(u * Math.PI) * 30, flap = sin(a * 3.1), fr = R.dragon, H = W * fr.h / fr.w, s = CAST.dragon.face * L.dir; g.save(); g.translate(x, y - flap * 12); g.rotate(L.dir * (.05 * cos(u * 5) - .06)); g.scale(s, 1); for (const top of [0, 1]) { g.save(); g.beginPath(); g.rect(-W, top ? -H * 2 : 0, W * 2, H * 2 + (top ? .7 : 0)); if (top) g.transform(1, 0, .16 * flap, .8 + .36 * flap, 0, 0); g.clip(); Living.draw(g, fr, a * .5, -W / 2, -H / 2, W, H); g.restore(); } g.restore();
        /* fire */
        const want = L.aim ? F.t - L.aim[2] < 1.6 : (L.dir > 0 ? u > .34 && u < .56 : u > .15 && u < .34), [mx, my] = CAST.dragon.mouth, hx = x + s * (mx - .5) * W, hy = y - flap * 12 + (my - .5) * H; g.globalCompositeOperation = 'lighter'; glowAt(g, [255, 140, 50], hx, hy, 60, want ? 1 : .35 + .2 * sin(t * 4)); if (want && dt) { let [tx, ty] = P(900, 400); if (L.aim) { tx = (L.aim[0] - V.W / 2) / (S.s * S.zoom(D)); ty = (L.aim[1] - V.H / 2) / (S.s * S.zoom(D)); } if ((tx - hx) * L.dir < 120) tx = hx + L.dir * 120; const dx = tx - hx, dy = ty - hy, l = hypot(dx, dy) + 1; for (let i = 0; i < 4; i++) R.breath.push({ x: hx, y: hy, vx: dx / l * 640 + (Math.random() - .5) * 130 + L.dir * 60, vy: dy / l * 640 + (Math.random() - .5) * 130, t: F.t, l: .5 + Math.random() * .5 * l / 500, r: Math.random() * 6 }); R.heat = min(1.5, R.heat + dt * .9); F.jolt = max(F.jolt || 0, 4); if (Math.random() < dt * 7) R.rub.push({ x: P(820 + Math.random() * 230, 0)[0], y: P(0, 150 + Math.random() * 130)[1], t: F.t, v: (Math.random() - .5) * 120, s: 5 + Math.random() * 12, r: Math.random() * 6 }); }
      } else if (a > 14) R.fly = null;
    }
    g.globalCompositeOperation = 'screen'; for (let i = R.breath.length - 1; i >= 0; i--) { const b = R.breath[i], a = F.t - b.t; if (a > b.l || a < 0) { R.breath.splice(i, 1); continue; } b.x += b.vx * dt; b.y += b.vy * dt; const u = a / b.l, z = 24 + u * 120; if (R.blast) { g.save(); g.translate(b.x, b.y); g.rotate(b.r + a * 2); g.globalAlpha = min(1, (1 - u) * 1.2) * .55; g.drawImage(R.blast, -z, -z, z * 2, z * 2); g.restore(); } else glowAt(g, [255, 150, 60], b.x, b.y, z, 1 - u); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.fillStyle = '#17110e'; for (let i = R.rub.length - 1; i >= 0; i--) { const b = R.rub[i], a = F.t - b.t; if (a > 2.4) { R.rub.splice(i, 1); continue; } g.save(); g.translate(b.x + b.v * a, b.y + a * a * 260); g.rotate(b.r + a * 3); g.fillRect(-b.s, -b.s * .7, b.s * 2, b.s * 1.4); g.restore(); }
  },
  mouth(a, F) { const x = cos(a), y = sin(a), side = abs(x) > .001 ? .72 / abs(x) : 9, top = y < 0 ? 1.28 / (abs(y) * 1.02 + abs(x) * .86) : .98 / max(.001, y); return min(side, top) * (1 + Noise.at(a / TAU * 24, F.t * .8, 23) * .1); }
});

/* --------------------------------------- 04  The Fractured Universe ------ */
/* A gallery with no walls. Every painting is a sheet of glass: it leans toward
   the hand, bursts where it is touched, and scrolling takes it apart or puts it
   back together. What returns after a break is always the next picture. */
Registry.define('fractured', {
  async build(R, job) {
    const r = rng(4242), k = R.scale; R.far = await Pic.load('fractured-far', job, 1800 * k); R.near = await Pic.load('fractured-near', job, 1800 * k);
    R.stars = Array.from({ length: 200 }, () => [(r() - .5) * 2300, (r() - .5) * 1300, .5 + pow(r(), 5) * 2, r()]); R.art = R.art || []; R.wall = [];
    for (const n of GALLERY) { const c = await Pic.load(n, job, 860 * min(1.15, k)); if (!c) continue; const lim = min(1, 700 * min(1.2, k) / c.height); let p = c; if (lim < 1) { p = makeCanvas(c.width * lim, c.height * lim); p.getContext('2d').drawImage(c, 0, 0, p.width, p.height); c.width = c.height = 0; } R.wall.push({ c: p, A: p.width / p.height }); await job.breathe(); }
    for (const w of R.wall) { w.pc = new Pieces(w.c, shards[Quality.tier] * 1.15, 11 + R.wall.indexOf(w), 'rgba(214,246,255,.6)'); await job.breathe(); }
    /* windows into the other worlds, for the rifts */
    R.views = []; for (const n of ['cyber-far', 'anime-far', 'fallen-far', 'forbidden-far']) { const c = await Pic.load(n, job, 900 * min(1, k)); if (c) R.views.push(c); }
    /* splinters that fill the space, each with its own cut of some picture */
    R.panes = Array.from({ length: 44 }, (_, i) => { const n = 3 + (r() * 3 | 0), P = [], a0 = r() * TAU, el = .4 + r() * .6; for (let j = 0; j < n; j++) { const a = a0 + (j + (r() - .5) * .7) / n * TAU, q = 100 * (.6 + r() * .5); P.push([cos(a) * q, sin(a) * q * el]); } const side = i % 2 ? 1 : -1; return { P, u: r(), v: r(), n: i, x: side * (300 + r() * 1100), y: (r() - .5) * 1200, z: 240 + i * 70 + r() * 90, s: .25 + r() * r() * 1.1, a: r() * TAU, va: (r() - .5) * .3, b: r() * TAU, vb: .1 + r() * .26, c: r() * TAU, vc: .08 + r() * .24, ox: 0, oy: 0 }; }).sort((a, b) => b.z - a.z);
    R.n = 0; R.spin = 0; R.spinV = 0; R.tx = R.ty = 0; R.back = 0; R.rifts = []; R.glass = Array.from({ length: 70 }, () => ({ a: r() * TAU, d: r(), s: 2 + r() * r() * 10, w: r() * 9 }));
  },
  tap(F, T) {
    const R = this.R; if (!R || !R.wall.length) return; const H = R.hit;
    if (H && R.inside && !R.back) { const w = R.wall[R.n]; w.pc.blow(R.lx, R.ly, 1.9, 1.2); R.back = F.t; F.jolt = 13; T.hit = 1; return; }
    if (R.over >= 0) { R.next = R.over; w2(R); return; } R.rifts.push({ x: T.x, y: T.y, t: F.t, s: T.s, v: R.views.length ? floor(T.s * 97) % R.views.length : -1 }); if (R.rifts.length > 3) R.rifts.shift(); F.jolt = 11; T.rift = 1; for (const w of [R.wall[R.n]]) if (R.at0) w.pc.blow((T.x - R.at0[0]) / R.at0[2], (T.y - R.at0[1]) / R.at0[2], .32, .5); R.recover = F.t;
    function w2(R) { const a = R.wall[R.n].pc; a.blow(0, 0, 1.1, 1); R.back = F.t - .55; F.jolt = 7; }
  },
  draw(g, F, q, S) {
    const { R, d, t, fx } = S, V = F.V, still = R.at === F.t, dt = still ? 0 : F.dt, CY = [130, 226, 255], qk = Scene.age(d, 'quake', F), quake = qk >= 0 ? exp(-qk * 1.1) * smooth(0, .15, qk) : 0, m = F.mouse; R.at = F.t;
    S.layer(g, .03); onPlate(g, R.far); g.fillStyle = '#dff6ff'; const ns = R.stars.length * min(1, S.amt); for (let i = 0; i < ns; i++) { const s = R.stars[i]; g.globalAlpha = .2 + .6 * abs(Noise.at(s[3] * 90, t * .5)); g.fillRect(s[0], s[1], s[2], s[2]); }
    g.globalCompositeOperation = 'lighter'; const [cx, cy, cr] = CORE.fractured; glowAt(g, CY, cx, cy, cr * 2.6 * (1 + .05 * sin(t * .6) + quake * .4), .16 + quake * .5); glowAt(g, [240, 252, 255], cx, cy, cr * (1 + quake), .16 + .08 * sin(t * .9) + quake * .3);
    if (S.rich) { const ray = g.createRadialGradient(cx, cy, 40, cx, cy, 760); ray.addColorStop(0, 'rgba(191,240,255,1)'); ray.addColorStop(1, 'rgba(191,240,255,0)'); g.fillStyle = ray; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * .03, w = .015 + .022 * abs(Noise.at(i * 3, t * .4)); g.globalAlpha = .13 + quake * .2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + cos(a - w) * 800, cy + sin(a - w) * 800); g.lineTo(cx + cos(a + w) * 800, cy + sin(a + w) * 800); g.fill(); } } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    S.layer(g, .16, sin(t * .11) * 12, cos(t * .13) * 9); if (R.near) onPlate(g, R.near); plain(g);
    /* splinters of glass, flown through; the hand and every blast push them */
    const foc = 900, cam = S.z * 720, np = R.panes.length * min(1, S.amt); const splint = front => { for (let i = 0; i < np; i++) {
      const p = R.panes[i], z = p.z - cam + 240; if (z < 90 || (z < 620) !== front) continue; const s = foc / z, a = smooth(90, 300, z) * (1 - smooth(2700, 3400, z)); if (a < .01) continue; let X = (p.x + p.ox - F.px * 90) * s * (V.W < V.H ? .5 : 1), Y = (p.y + p.oy - F.py * 50) * s; const sx = V.W / 2 + X * S.s, sy = V.H / 2 + Y * S.s, sz = p.s * s * 1.1; if (abs(X) > S.hw + 140 * sz || abs(Y) > S.hh + 140 * sz) continue;
      if (dt) { p.ox *= exp(-dt * .5); p.oy *= exp(-dt * .5); if (S.hot) { const ex = sx - m.x, ey = sy - m.y, e = hypot(ex, ey) + 1, f = exp(-e / (110 * V.u)) * (140 + min(1200, m.speed) * .9) * dt; p.ox += ex / e * f / s; p.oy += ey / e * f / s; p.spin = min(6, (p.spin || 0) + f * .02); } for (const T of d.taps) { const ag = F.t - T.t; if (ag > 1.4) continue; const ex = sx - T.x, ey = sy - T.y, e = hypot(ex, ey) + 1, f = exp(-pow((e - ag * 1100 * V.u) / (170 * V.u), 2)) * 1500 * dt * (1 - ag / 1.4); p.ox += ex / e * f / s; p.oy += ey / e * f / s; p.spin = min(9, (p.spin || 0) + f * .03); } p.spin = (p.spin || 0) * exp(-dt * .8); p.a += dt * (p.va + p.spin * .4 * (i % 2 ? 1 : -1)); p.b += dt * (p.vb + p.spin); p.c += dt * p.vc; }
      const ax = sin(p.b) * 1.1, ay = sin(p.c) * 1.1, ca = cos(ax), sa = sin(ax), cb = cos(ay), sb = sin(ay), cz = cos(p.a), sn = sin(p.a), K = sz * S.s; g.setTransform(cb * cz * K, cb * sn * K, (sa * sb * cz - ca * sn) * K, (sa * sb * sn + ca * cz) * K, sx, sy); const W = R.wall.length ? R.wall[p.n % R.wall.length].c : null, shine = pow(max(0, sin(ax * 1.6 + ay * 1.2 + t * .1 + p.a)), 8);
      trace(g, p.P); g.save(); g.clip(); if (W && W.width) { g.globalAlpha = a * (.5 + .3 * abs(ca * cb)); const e = W.width * .4; g.drawImage(W, p.u * (W.width - e), p.v * max(0, W.height - e), e, min(e, W.height), -110, -110, 220, 220); } g.globalAlpha = a; g.fillStyle = `rgba(214,246,255,${.05 + shine * .5})`; g.fillRect(-120, -120, 240, 240); g.restore(); g.globalCompositeOperation = 'lighter'; const lw = 1.3 / max(.3, sz); g.lineJoin = 'round'; if (S.rich) { g.lineWidth = lw * 2.4; g.globalAlpha = a * .4; g.strokeStyle = '#ff5a4a'; trace(g, p.P, lw * 1.6, 0); g.stroke(); g.strokeStyle = '#2f9dff'; trace(g, p.P, -lw * 1.6, 0); g.stroke(); } g.lineWidth = lw; g.globalAlpha = a * .75; g.strokeStyle = '#eafaff'; trace(g, p.P); g.stroke(); g.globalCompositeOperation = 'source-over';
    } plain(g); }; splint(false);
    this.rifts(g, F, S, R); if (R.wall.length) this.gallery(g, F, q, S, dt, quake); splint(true);
    /* shock fronts bend what is behind them */
    for (const T of d.taps) { const a = F.t - T.t; if (a > .9) continue; g.globalCompositeOperation = 'lighter'; for (const [w, c, al] of [[26, '#6fdcff', .22], [3, '#f2fdff', .9]]) { g.strokeStyle = c; g.globalAlpha = al * (1 - a / .9); g.lineWidth = w * V.u * (1 - a); g.beginPath(); g.arc(T.x, T.y, easeOut(a / .9) * 460 * V.u, 0, TAU); g.stroke(); } glowAt(g, [220, 248, 255], T.x, T.y, 300 * V.u, exp(-a * 9)); const n = T.hit ? 46 : 20; for (let i = 0; i < n; i++) { const an = Noise.at(i * 3.1, T.s * 50) * 7, v = (.3 + abs(Noise.at(i, 7))) * 700 * V.u, x = T.x + cos(an) * v * a, y = T.y + sin(an) * v * a + a * a * 160, z = (2 + i % 4 * 2) * V.u; g.save(); g.translate(x, y); g.rotate(i + a * 9); g.globalAlpha = 1 - a / .9; g.fillStyle = '#dff8ff'; g.beginPath(); g.moveTo(-z, z); g.lineTo(z, z * .4); g.lineTo(0, -z * 1.4); g.fill(); g.restore(); } } plain(g); lamp(g, F, [110, 170, 200], 210 * V.u, .28 * S.inn);
  },
  gallery(g, F, q, S, dt, quake) {
    const { R, t } = S, V = F.V, m = F.mouse, N = R.wall.length, narrow = S.wide < .4, rest = S.inn >= 1 && S.out <= 0, z0 = S.z;
    /* the ring behind: other pictures, waiting */
    const cx = V.W / 2 + S.fx * .92 * S.s, cy = V.H * (narrow ? .37 : .47), box = min(V.H * (narrow ? .42 : .66), V.W * (narrow ? .74 : .5)); R.over = -1; const show = smooth(-.6, 0, S.z) * (1 - smooth(1, 1.7, S.z)); R.spin = approach(R.spin, R.n, 3, dt);
    const order = []; for (let i = 0; i < N; i++) { let o = i - R.spin; o -= round(o / N) * N; order.push([i, o]); } order.sort((a, b) => abs(b[1]) - abs(a[1])); for (const [i, o] of order) { if (i === R.n || abs(o) < .5 && i === R.n) continue; const w = R.wall[i], a = o / N * TAU, X = cx + sin(a) * V.W * (narrow ? .6 : .52) + sin(t * .3 + i * 2) * 8 * V.u - F.px * 16 * V.u, Y = cy + cos(t * .37 + i * 1.7) * 14 * V.u + sin(i * 2.4) * V.H * .17 - cos(a) * V.H * .05, dz = .2 + .17 * (1 + cos(a)), h = box * dz, W = h * min(1.5, w.A), H = W / w.A, sq = .55 + .35 * abs(cos(a)), al = show * (.34 + .4 * dz * 2) * (1 - quake * .3); if (al < .02) continue; const over = rest && S.hot && abs(m.x - X) < W * sq / 2 && abs(m.y - Y) < H / 2 && !R.inside; if (over) { R.over = i; F.hot = 1; } const sk = sin(a) * .16; g.setTransform(sq, sk, 0, 1, X, Y); g.globalAlpha = min(1, al + (over ? .4 : 0)); g.drawImage(w.c, -W / 2, -H / 2, W, H); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (over ? .9 : .4); g.strokeStyle = '#d6f6ff'; g.lineWidth = over ? 2 : 1; g.strokeRect(-W / 2, -H / 2, W, H); g.globalCompositeOperation = 'source-over'; } plain(g);
    /* the one in front. z decides how whole it is: 1 in the middle of the stretch */
    const w = R.wall[R.n], pc = w.pc, H0 = w.A > 1 ? box / w.A * 1.32 : box * 1.04, W0 = H0 * w.A, k = H0 / pc.h, u = z0 < .5 ? clamp((.33 - z0) / 1) : clamp((z0 - .7) / .85), spread = F.reduced ? 0 : pow(u, 1.35) * (z0 > .5 ? 1.5 : 1.15), sgn = z0 > .5 ? 1 : -1;
    R.at0 = [cx, cy, k]; const inX = (m.x - cx) / k, inY = (m.y - cy) / k, inside = rest && S.hot && abs(inX) < pc.w / 2 && abs(inY) < pc.h / 2; R.inside = inside; R.hit = 1; R.lx = inX; R.ly = inY; if (inside) F.hot = 1; R.tx = approach(R.tx, inside ? inX / pc.w * 2 : F.px * .25, 6, dt); R.ty = approach(R.ty, inside ? inY / pc.h * 2 : F.py * .25, 6, dt);
    if (R.back) { const a = F.t - R.back; if (a > 1.7) { const from = pc, nx = R.next !== undefined ? R.next : (R.n + 1) % N; R.next = undefined; from.hold = 1; from.loose = 0; for (const p of from.p) p.x = p.y = p.vx = p.vy = p.a = p.va = p.f = p.vf = 0; R.n = nx; const c = R.wall[nx].pc; for (const p of c.p) { const an = p.r1 * TAU, l = c.w * (.6 + p.r2 * 1.2); p.x = cos(an) * l; p.y = sin(an) * l * .8; p.a = (p.r3 - .5) * 8; p.f = (p.r1 - .5) * 9; p.vx = -sin(an) * c.w; p.vy = cos(an) * c.w; } c.hold = .1; c.loose = 1; R.back = 0; } } else pc.hold = min(1, pc.hold + dt * .62);
    const vis = clamp(show * 1.4), al = vis * (R.back ? 1 - smooth(1.1, 1.7, F.t - R.back) : 1), speed = m.speed; pc.step(dt, { gravity: R.back ? .35 : 0, mouse: S.hot && rest ? { x: inX, y: inY, f: pc.loose || inside ? min(46, 3 + speed * .035) * (R.back ? 1 : .8) : 0, vx: m.vx * .012, vy: m.vy * .012 } : null, at: spread > .001 ? p => { const e = clamp(spread * 1.5 - p.r3 * .45) , a = atan2(p.hy, p.hx) + sgn * e * (.7 + p.r2), l = hypot(p.hx, p.hy) * (1 + e * (1.6 + p.r1 * 2.2)) + e * pc.w * .24; return [cos(a) * l - p.hx, sin(a) * l * (1 - e * .2) - p.hy - e * pc.w * .1 * (p.r2 - .3)]; } : null });
    const fl = Noise.at(t * .7, 3) * .5 + .5; g.globalCompositeOperation = 'lighter'; glowAt(g, [96, 200, 240], cx, cy, max(W0, H0) * .85, .3 * vis); plain(g);
    if (pc.loose || spread > .001 || R.back) { pc.draw(g, cx, cy, k, al, 1); const heal = R.back || spread > .001 ? 0 : smooth(.06, .006, pc.far || 0); if (heal > .01) { g.globalAlpha = heal * al; g.drawImage(w.c, cx - W0 / 2, cy - H0 / 2, W0, H0); g.globalAlpha = 1; } }
    else {
      /* whole again: one sheet that leans toward the hand, with depth inside */
      const a = 1 - abs(R.tx) * .05, b = R.ty * R.tx * -.03, c = R.tx * .035, e = 1 - abs(R.ty) * .04, sp = R.tx * -10 * V.u; if (S.rich) { g.globalCompositeOperation = 'lighter'; g.setTransform(a, b, c, e, cx + sp * .7 + 5 * V.u, cy); g.globalAlpha = .16 * vis; g.drawImage(w.c, -W0 / 2, -H0 / 2, W0, H0); g.globalCompositeOperation = 'source-over'; }
      g.setTransform(a, b, c, e, cx, cy); g.globalAlpha = vis; g.drawImage(w.c, -W0 / 2, -H0 / 2, W0, H0); g.save(); g.beginPath(); g.rect(-W0 / 2, -H0 / 2, W0, H0); g.clip();
      if (inside && q.refract) { const X = inX * k, Y = inY * k, n = q.refract, rr = 96 * V.u; for (let i = 0; i < n; i++) { const tt = 1 - i / n, z = 1 + .34 * pow(1 - tt * tt, 1.4); g.save(); g.beginPath(); g.arc(X, Y, rr * tt, 0, TAU); g.clip(); g.globalAlpha = 1; g.drawImage(w.c, X - (X + W0 / 2) * z, Y - (Y + H0 / 2) * z, W0 * z, H0 * z); g.restore(); } g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#eafcff'; g.globalAlpha = .5; g.lineWidth = 1; g.beginPath(); g.arc(X, Y, rr, .4 + t, 2.6 + t); g.stroke(); }
      g.globalCompositeOperation = 'lighter'; const o = (wrap(t * .07, 1) * 2.6 - 1.3 + R.tx * .5) * W0, L = g.createLinearGradient(o - W0 * .3, 0, o + W0 * .3, H0 * .3); L.addColorStop(0, 'rgba(210,245,255,0)'); L.addColorStop(.5, `rgba(226,250,255,${.13 + fl * .08})`); L.addColorStop(.52, 'rgba(226,250,255,.03)'); L.addColorStop(1, 'rgba(210,245,255,0)'); g.globalAlpha = vis; g.fillStyle = L; g.fillRect(-W0 / 2, -H0 / 2, W0, H0); g.restore();
      g.globalCompositeOperation = 'lighter'; for (const [dx, cc] of [[2, '#ff5a4a'], [-2, '#2f9dff'], [0, '#eafaff']]) { g.globalAlpha = vis * (dx ? .5 : .9); g.strokeStyle = cc; g.lineWidth = 1.4; g.strokeRect(-W0 / 2 + dx, -H0 / 2, W0, H0); } plain(g);
    }
  },
  /* the dark tears, and for a moment another world is right behind it */
  rifts(g, F, S, R) {
    const V = F.V, d = S.d, e = d.ev.quake; if (e && e !== R.qs) { R.qs = e; R.rifts.push({ x: V.W * (.12 + .3 * e.r), y: V.H * (.14 + .3 * e.r2), t: F.t, s: e.r3, v: R.views.length ? floor(e.r * 97) % R.views.length : -1 }); }
    for (let i = R.rifts.length - 1; i >= 0; i--) { const T = R.rifts[i], a = F.t - T.t; if (a > 4) { R.rifts.splice(i, 1); continue; } const o = smooth(0, .3, a) * (1 - smooth(2.8, 4, a)) * (1 + .04 * sin(a * 20)), L = 330 * V.u * (.7 + T.s * .5), an = (T.s - .5) * 1.8 + 1.5, n = 13, path = z => { g.beginPath(); for (let j = 0; j <= n * 2; j++) { const s = j <= n ? 1 : -1, u = (j <= n ? j : n * 2 - j) / n, b = pow(sin(u * Math.PI), .8), jag = Noise.at(u * 17 + s * 5, T.s * 40) * 46 * V.u; const x = (s * (58 * V.u * b + jag * b) * o + s * z * b), y = (u - .5) * 2 * L * (.4 + .6 * o) * (1 + z * .003); j ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); }; g.setTransform(cos(an - 1.57), sin(an - 1.57), -sin(an - 1.57), cos(an - 1.57), T.x, T.y); g.globalCompositeOperation = 'lighter'; for (const [z, c, al] of [[34, '#2b8fc4', .2], [14, '#6fdcff', .34], [5, '#ffffff', .8]]) { path(z * V.u * o); g.fillStyle = c; g.globalAlpha = al * o; g.fill(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; path(0); g.save(); g.clip(); g.setTransform(1, 0, 0, 1, T.x, T.y); g.fillStyle = '#02060c'; g.fillRect(-L * 2, -L * 2, L * 4, L * 4); if (T.v >= 0) Pic.cover(g, R.views[T.v], L * 2.5, L * 2.1, -F.px * 26, -F.py * 18 + a * 6); g.restore(); if (a < 1) for (let j = 0; j < 4; j++) { plain(g); bolt(g, T.x, T.y, T.x + cos(j * 1.6 + T.s * 6) * L * 1.5, T.y + sin(j * 1.6 + T.s * 6) * L * 1.3, floor(F.t * 14) + j * 9, 1.1 * V.u, [120, 220, 255], (1 - a) * .8, 1); } plain(g); }
  },
  mouth: a => { const n = 9, u = a / TAU * n, i = floor(u), f = u - i, h = j => .74 + .62 * abs(Noise.at((j % n) * 3.7 + 1, 6)) * 1.4; return lerp(h(i), h(i + 1), f); }
});

/* The nickname as points of light, taken from the same outlines as the metal. */
const Script = {
  pts(n, seed) { const r = rng(seed), P = []; for (let tries = 0; P.length < n && tries < n * 90; tries++) { const x = r() * (NAME.w + 20) - 14, y = r() * (NAME.h + 16) - 16; if (Type.mask(x, y)) { const edge = !(Type.mask(x + 13, y) && Type.mask(x - 13, y) && Type.mask(x, y + 13) && Type.mask(x, y - 13)); if (edge || r() < .16) P.push({ x: x - 610, y: y - 280, e: edge, s: .5 + r() * r() * 1.8, a: r() * TAU, v: .5 + r(), r1: r(), r2: r() }); } } return P; }
};

/* The ritual. Holding the moon for three seconds draws a shadow over it. For a
   visitor who has not seen every world it stops short. For one who has, the
   night ends. t counts from the moment the moon is gone. */
const Eclipse = {
  k: 0, t: -1, done: false, LEN: 5.4, said: 0,
  ready() { const u = Registry.by.forbidden && Registry.by.forbidden.unlock; return !!u && (u.visited || []).every(x => Registry.visited.has(x)); },
  hold(F, on, calm) {
    if (!calm) { this.k = max(0, this.k - F.dt); if (this.t >= 0 && !this.done) this.finish(false); return; }
    if (this.t >= 0) { this.t += F.dt; if (this.t > this.LEN && !this.done) this.finish(true); return; }
    const sec = ZAY_CONFIG.secret.hold, top = this.ready() ? 1 : .72; if (on) { this.k = min(top, this.k + (F.reduced ? F.rawDt : F.dt) / sec); if (this.k >= 1) { this.t = 0; this.done = false; F.jolt = 26; Sound.hush(true); return; } if (this.k >= top && !this.said) { this.said = 1; UI.whisper(ZAY_CONFIG.secret.notYet); } if (this.k > .1) F.jolt = max(F.jolt || 0, this.k * 5); } else { this.k = max(0, this.k - F.dt * .9); if (!this.k) this.said = 0; }
  },
  finish(go) { this.done = true; Registry.signal('moon-held'); if (go) App.travel('forbidden'); },
  /* how far gone the picture is, also while the visitor is on the way through */
  stage(S) { const way = S.out > 0 && Registry.isOpen(Registry.by.forbidden) ? 4.2 + S.out * 1.4 : -1; return max(this.t, way); },
  rest() { this.t = -1; this.k = 0; this.done = false; this.said = 0; Sound.hush(false); }
};

/* ---------------------------------------------- 05  The Soul of Zay ------ */
/* Nothing here asks for attention. Real reflection: the upper half is drawn
   small, then laid on the water row by row, each row moved by the waves. */
Registry.define('soul', {
  HY: 128,
  async build(R, job) {
    const r = rng(505), k = R.scale;
    R.sky = await bake(640, 300, job, (u, v, o) => { const n = Noise.fbm(u * 4 + 3, v * 9, 5), c = smooth(-.1, .75, n) * (1 - abs(v - .5) * .9), e = pow(v, 2.4); o[0] = 8 + e * 88 + c * 22; o[1] = 12 + e * 100 + c * 26; o[2] = 25 + e * 134 + c * 38; });
    R.moon = await bake(460 * min(1.2, k), 460 * min(1.2, k), job, (u, v, o) => { const x = u * 2 - 1, y = v * 2 - 1, d = hypot(x, y), n = Noise.fbm(x * 1.5 + 3, y * 1.5 + 8, 4), m = Noise.fbm(x * 6, y * 6, 4), s = smooth(-.12, .34, n), l = 206 - s * 62 + m * 34 - pow(d, 5) * 40; o[0] = l * .985; o[1] = l * .99; o[2] = min(255, l * 1.04); o[3] = 255 * (1 - smooth(.975, .995, d)); });
    R.hills = plate(1900, 200, k, g => { for (const [h, c, f, s] of [[96, '#4d5a80', .004, 1], [62, '#333e60', .007, 9], [30, '#1f2740', .012, 21]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-950, 100); for (let x = -950; x <= 950; x += 7) g.lineTo(x, 100 - h * (.42 + .6 * Noise.fbm(x * f + s, s, 4)) - h * .2); g.lineTo(950, 100); g.fill(); } });
    /* one bare tree. Every fork keeps the area of wood, as real ones do. */
    R.tree = plate(620, 520, k, g => {
      g.translate(0, 244); g.strokeStyle = g.fillStyle = '#0a0e1a'; g.lineCap = 'round';
      const grow = (x, y, a, l, w, n) => { const bx = x + cos(a) * l * .5 + (r() - .5) * l * .22, by = y + sin(a) * l * .5 + (r() - .5) * l * .12, ex = x + cos(a) * l, ey = y + sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(bx, by, ex, ey); g.stroke(); if (n <= 0 || w < .55) return; const m = r() < .28 ? 3 : 2, sh = .5 + (r() - .5) * .34, W = m === 3 ? [.6, .55, .5] : [sqrt(sh), sqrt(1 - sh)]; for (let i = 0; i < m; i++) { const sp = (m === 3 ? i - 1 : i - .5) * (.6 + r() * .62) + (r() - .5) * .34, up = (-Math.PI / 2 - a) * (n > 4 ? .04 : .17), long = m === 2 && W[i] < W[1 - i] ? .56 : .82; grow(ex, ey, a + sp + up, l * (long + (r() - .5) * .22), w * W[i], n - 1); } };
      grow(0, 0, -1.7, 96, 21, 10); for (const [a, l] of [[2.7, 46], [.35, 52], [3.05, 28]]) { g.lineWidth = 8; g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(cos(a) * l * .5, -2, cos(a) * l, 9); g.stroke(); }
      g.beginPath(); g.moveTo(-190, 14); g.quadraticCurveTo(-60, -11, 20, -8); g.quadraticCurveTo(110, -6, 210, 14); g.closePath(); g.fill(); g.lineWidth = 1; for (let i = 0; i < 90; i++) { const x = (r() - .5) * 330, y = 4 - 11 * (1 - pow(x / 200, 2)); g.beginPath(); g.moveTo(x, y + 4); g.quadraticCurveTo(x + 1, y - 6, x + 3 + r() * 5, y - 6 - r() * 13); g.stroke(); }
    });
    R.stars = Array.from({ length: 200 }, () => [(r() - .5) * 2200, -620 + r() * 700, .6 + pow(r(), 6) * 2, r()]); R.motes = Array.from({ length: 46 }, () => ({ x: r(), y: r(), d: .3 + r() * 1.1, s: .4 + r(), a: r() * 90, v: .4 + r() })); R.dash = Array.from({ length: 74 }, () => [r(), (r() - .5), r() * 90, .4 + r()]); R.auto = []; R.fall = [];
    R.name = Script.pts({ low: 420, medium: 760, high: 1150, ultra: 1500 }[Quality.tier], 9); R.flies = Array.from({ length: 16 }, () => ({ x: (r() - .5) * 420, y: -r() * 190, a: r() * 90, v: .5 + r() }));
  },
  size(R, V, q) { const k = q.rings ? .45 : .34; if (R.rc) R.rc.width = R.rc.height = 0; R.rc = makeCanvas(V.W * k, V.H * k); R.rk = k; R.rg = null; R.pen = () => R.rg || (R.rg = scaled(R.rc, k)); },
  tap(F, T) { const R = this.R; if (!R || !R.hy || Eclipse.t >= 0 || Eclipse.k > .12) return; if (T.y < R.hy - 8 && !R.overMoon) R.fall.push({ x: T.x / F.V.W, y: T.y / F.V.H, t: F.t, d: T.x > F.V.W / 2 ? -1 : 1, own: 1 }); },
  meteor(g, x, y, dx, dy, u, a) { const l = g.createLinearGradient(x, y, x - dx, y - dy); l.addColorStop(0, 'rgba(255,255,255,.95)'); l.addColorStop(.3, 'rgba(210,222,255,.4)'); l.addColorStop(1, 'rgba(200,214,255,0)'); g.globalCompositeOperation = 'lighter'; g.strokeStyle = l; g.lineCap = 'round'; g.lineWidth = 2.2; g.globalAlpha = sin(u * Math.PI) * a; g.beginPath(); g.moveTo(x, y); g.lineTo(x - dx, y - dy); g.stroke(); glowAt(g, [226, 234, 255], x, y, 16, sin(u * Math.PI) * a); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; },
  upper(g, F, S, mirror) {                                                          // everything above the waterline
    const { R, t, fx, d } = S, HY = this.HY, V = F.V, E = R.stage, dark = smooth(0, 1.2, E), red = smooth(.2, 2.4, E), beat = Sound.level(); S.layer(g, .02); g.drawImage(R.sky, -860, -640, 1720, 660 + HY); g.fillStyle = '#e8edff'; for (const s of R.stars) { const y = s[1]; if (y > HY - 60) continue; g.globalAlpha = (.3 + .6 * abs(Noise.at(s[3] * 70, t * .35))) * (1 - smooth(-240, 60, y)) * (1 - dark * .7); g.fillRect(s[0], y, s[2], s[2]); }
    if (red > 0) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = red; g.fillStyle = '#7a1420'; g.fillRect(-900, -700, 1800, 900); g.globalCompositeOperation = 'lighter'; g.globalAlpha = red * .5; glowAt(g, [190, 16, 34], fx + 60, 40, 900, red * .55); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    const kk = S.s * S.zoom(.02); for (const f of R.fall) { const u = (F.t - f.t) / 1.5; if (u < 0 || u > 1) continue; const x0 = (f.x - .5) * V.W / kk, y0 = (f.y - .5) * V.H / kk, L = f.own ? 420 : 360; this.meteor(g, x0 + f.d * (u - .35) * L, y0 + (u - .35) * L * .5, f.d * 130, 66, u, 1 - dark); }
    /* the nickname, written in the sky by things that burnt long ago */
    this.writing(g, F, S, mirror, dark, beat);
    S.layer(g, .07); const mx = fx + 60, my = -110; g.globalCompositeOperation = 'lighter'; glowAt(g, [196, 208, 255], mx, my, 620 * (1 + beat * .07), (.28 + beat * .1) * (1 - dark)); if (red > 0) { glowAt(g, [255, 40, 40], mx, my, 640, red * .7); glowAt(g, [255, 120, 90], mx, my, 330, red * .9); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(R.moon, mx - 196, my - 196, 392, 392); this.shadow(g, F, S, mx, my, dark, red);
    S.layer(g, .13); if (E > 2.6) g.translate(0, pow(E - 2.6, 2) * 26); put(g, R.hills, 0, HY - 96 + 3); if (red > 0) { g.globalAlpha = red * .82; g.globalCompositeOperation = 'source-atop'; } g.globalCompositeOperation = 'lighter'; g.save(); g.translate(fx, HY); g.scale(1, .13); glowAt(g, red > .3 ? [214, 24, 40] : [170, 186, 232], 0, 0, 900, .5); g.restore(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  },
  shadow(g, F, S, mx, my, dark, red) {
    const k = max(Eclipse.k, dark), t = S.t; if (k > 0) { const e = pow(k, .9), off = (1 - e) * 410; g.save(); g.beginPath(); g.arc(mx, my, 195, 0, TAU); g.clip(); g.globalAlpha = min(1, k * 3) * .97; g.fillStyle = '#060307'; g.beginPath(); g.arc(mx - off, my - off * .22, 201, 0, TAU); g.fill(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = k * .8; g.fillStyle = '#c23a34'; g.fillRect(mx - 200, my - 200, 400, 400); g.restore(); }
    if (dark > 0) { g.globalAlpha = dark; g.fillStyle = '#020102'; g.beginPath(); g.arc(mx, my, 197, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 54; i++) { const a = i / 54 * TAU + t * .03, n = abs(Noise.at(i * .9, t * .7)), l = 26 + n * 190 * red; g.save(); g.translate(mx + cos(a) * 196, my + sin(a) * 196); g.rotate(a); g.scale(1, .15); glowAt(g, i % 5 ? [255, 44, 40] : [255, 170, 130], l * .35, 0, l, dark * .75); g.restore(); } g.globalAlpha = dark; g.lineWidth = 3; g.strokeStyle = '#ffb59e'; g.beginPath(); g.arc(mx, my, 197, 0, TAU); g.stroke(); g.lineWidth = 12; g.globalAlpha = dark * .4; g.strokeStyle = '#ff3530'; g.stroke(); }
    else if (Registry.isOpen(Registry.by.forbidden)) { g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#ff4a44'; g.lineWidth = 2; g.globalAlpha = .4 + .2 * sin(t * .8); g.beginPath(); g.arc(mx, my, 199, t * .05, t * .05 + 1.9); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  },
  writing(g, F, S, mirror, dark, beat) {
    const { R, t } = S, narrow = S.wide < .4, k = narrow ? min(.42, S.hw * 1.7 / 1240) : .46, X = narrow ? 0 : -S.hw * .52, Y = narrow ? -S.hh * .7 : -250, D = .05, come = smooth(-.35, .15, S.z) * (1 - smooth(1, 1.5, S.z)); if (come < .01 && !dark) return; S.layer(g, D); const p = mirror || !S.hot ? null : S.point(D), px = p ? (p[0] - X) / k : 1e5, py = p ? (p[1] - Y) / k : 1e5, breathe = Noise.at(t * .11, 4), step = mirror ? 2 : 1; g.translate(X, Y); g.scale(k, k);
    if (S.rich && !mirror) { g.save(); g.translate(-610, -280); g.globalCompositeOperation = 'lighter'; g.lineWidth = 1.6; g.strokeStyle = '#cdd8ff'; const u = wrap(t * .05, 1.5); for (const L of Type.letters) { g.setLineDash([260, 3400]); g.lineDashOffset = -u * 3000; g.globalAlpha = .55 * come * (1 - dark); g.stroke(L.path); g.setLineDash([]); g.globalAlpha = .2 * come * (1 - dark); g.stroke(L.path); } g.restore(); }
    g.globalCompositeOperation = 'lighter'; g.fillStyle = '#eef2ff'; const n = R.name.length; for (let i = 0; i < n; i += step) { const b = R.name[i], e = 1 - come, w = Noise.at(b.x * .004 + t * .05, b.y * .006 + 3) * 14, fly = e * e * (500 + b.r1 * 900) + (dark ? dark * dark * (200 + 900 * b.r2) : 0); let x = b.x + cos(b.a) * fly + w * b.v, y = b.y + sin(b.a) * fly + Noise.at(b.x * .004 + 9, b.y * .006 + t * .05) * 12; const ex = x - px, ey = y - py, l = ex * ex + ey * ey; if (l < 90000) { const f = exp(-l / 16000) * 90, q = sqrt(l) + 1; x += ex / q * f; y += ey / q * f; } const tw = .45 + .55 * abs(Noise.at(b.a * 9, t * .6 * b.v)) + beat * .5, s = b.s * 3; g.globalAlpha = min(1, tw * come * (b.e ? 1 : .55)) * (1 - dark); if (b.s > 1.5 && !mirror) { g.drawImage(Sprites.glow([206, 218, 255]), x - s * 4, y - s * 4, s * 8, s * 8); } g.fillRect(x - s / 2, y - s / 2, s, s); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  },
  draw(g, F, q, S) {
    const { R, d, t, fx } = S, V = F.V, HY = this.HY, still = R.at === F.t; R.at = F.t; const E = R.stage = Eclipse.stage(S), red = smooth(.2, 2.4, E), broke = E > 1 ? E - 1 : 0;
    const st0 = d.ev.star; if (st0 && st0 !== R.sSeen) { R.sSeen = st0; const n = st0.r3 > .72 ? 6 : st0.r3 > .4 ? 2 : 1; for (let i = 0; i < n; i++) R.fall.push({ x: .12 + wrap(st0.r + i * .29, .76), y: .06 + .2 * wrap(st0.r2 + i * .37, 1), t: F.t + i * .34, d: st0.r2 < .5 ? 1 : -1 }); } while (R.fall.length && F.t - R.fall[0].t > 3) R.fall.shift();
    this.upper(g, F, S, false);
    /* waterline on screen, taken from the hills so sky and water always meet */
    const kh = S.s * S.zoom(.13), hy = R.hy = V.H / 2 - F.py * .13 * 26 * S.s + HY * kh, rc = R.rc, rk = R.rk, rg = R.pen(), beat = Sound.level(), tree = h => { S.layer(h, .3); h.save(); if (broke > 1) { h.translate(fx - 70, HY + 50); h.rotate(pow(broke - 1, 2) * .05); h.translate(70 - fx, -HY - 50); } put(h, R.tree, fx - 70, HY + 14 - 244 + 40 + (broke > 1.4 ? pow(broke - 1.4, 2) * 40 : 0)); h.restore(); };
    rg.setTransform(1, 0, 0, 1, 0, 0); rg.globalAlpha = 1; rg.globalCompositeOperation = 'source-over'; rg.fillStyle = '#0a0f1c'; rg.fillRect(0, 0, V.W, V.H); this.upper(rg, F, S, true); const kt = S.s * S.zoom(.3), shore = V.H / 2 - F.py * .3 * 26 * S.s + (HY + 50) * kt, tx = V.W / 2 - F.px * .3 * 46 * S.s + (fx - 70 - 310) * kt;
    plain(g); const st = ceil((q.rings ? 2 : 4) * V.dpr) / V.dpr, H = V.H, rip = d.taps.concat(R.auto), storm = 1 + red * 3 + beat * .5; g.fillStyle = '#0b1120'; g.fillRect(0, hy, V.W, H - hy + 1);
    for (let y = hy; y < H; y += st) {
      const u = (y - hy) / (H - hy), w = 1 / (u + .07), am = (2 + u * 24) * storm, n = Noise.at(w * 5.5 + t * .55, t * .23) * am + Noise.at(w * 17 - t * .8, 9) * am * .35; let ry = 0; for (const T of rip) { const a = F.t - T.t, R0 = a * 150 * V.u * (.4 + u), e = abs(y - T.y) - R0 * .3; ry += sin(e * .35) * exp(-pow(e / 16, 2)) * exp(-a * 1.2) * 12; }
      const sy = clamp((2 * hy - y + n * .5 + ry) * rk, 0, hy * rk - 2); g.globalAlpha = 1; g.drawImage(rc, 0, sy, rc.width, max(1, st * rk), n * .8 - 8, y, V.W + 16, st + .6);
      const up = (504 - (y - shore + ry + n * .3) / kt * 1.06) / 520 * R.tree.height; if (y > shore - 8 && up > 1 && up < R.tree.height - 1) { g.globalAlpha = .82 - .4 * clamp((y - shore) / (300 * kt)); g.drawImage(R.tree, 0, up, R.tree.width, max(1, st / kt / 520 * R.tree.height), tx + n * .8, y, 620 * kt, st + .6); }
    }
    const dk = g.createLinearGradient(0, hy, 0, H); dk.addColorStop(0, 'rgba(10,15,28,.12)'); dk.addColorStop(1, 'rgba(6,9,18,.8)'); g.fillStyle = dk; g.fillRect(0, hy, V.W, H - hy);
    /* the moon's road */
    const mx = V.W / 2 - F.px * .07 * 46 * S.s + (fx + 60) * S.s * S.zoom(.07), my = V.H / 2 - F.py * .07 * 26 * S.s - 110 * S.s * S.zoom(.07); g.globalCompositeOperation = 'lighter'; g.fillStyle = red > .4 ? '#ff5548' : '#e6ecff'; for (const D of R.dash) { const u = D[0] * D[0], y = hy + 3 + u * (H - hy), f = Noise.at(D[2], t * 1.1 * D[3]) + beat * .12; if (f < .05) continue; const w = (24 + 150 * u) * D[3] * S.s, x = mx + D[1] * (120 + 420 * u) * S.s; g.globalAlpha = min(.6, f * (1 - abs(D[1]) * 1.5) * 1.1); g.fillRect(x - w / 2, y, w, .8 + 1.6 * u * S.s); }
    /* rings: from the pointer, from a click, or from nothing at all */
    if (!F.reduced && F.mouse.in && F.mouse.y > hy + 6 && F.mouse.speed > 40 && F.t - (R.last || -9) > .22) { R.last = F.t; R.auto.push({ x: F.mouse.x, y: F.mouse.y, t: F.t, p: .5 }); } const dr = d.ev.drop; if (dr && dr !== R.seen) { R.seen = dr; R.auto.push({ x: V.W * (.1 + .8 * dr.r), y: hy + (H - hy) * (.12 + .7 * dr.r2), t: F.t, p: .8 }); } while (R.auto.length && (F.t - R.auto[0].t > 3.6 || R.auto.length > 14)) R.auto.shift();
    g.strokeStyle = '#dfe7ff'; for (const T of rip) { const a = F.t - T.t, p = T.p || 1.2; if (T.y < hy + 4 || a < 0) continue; const u = (T.y - hy) / (H - hy); for (let i = 0; i < 3; i++) { const b = a - i * .28; if (b <= 0) continue; const rr = b * 92 * (.35 + u) * V.u * p; g.globalAlpha = .5 * p * exp(-b * 1.25) * smooth(0, .1, b); g.lineWidth = (1.5 - i * .3) * (.5 + u); g.beginPath(); g.ellipse(T.x, T.y, rr, rr * .27, 0, 0, TAU); g.stroke(); } }
    plain(g); if (broke > 0) this.shatter(g, F, q, S, broke, hy); tree(g);
    if (red > 0) { plain(g); g.globalCompositeOperation = 'multiply'; g.globalAlpha = red * .75; g.fillStyle = '#b03038'; g.fillRect(0, 0, V.W, H); plain(g); }
    g.globalCompositeOperation = 'lighter'; const nm = R.motes.length * min(1, S.amt); for (let i = 0; i < nm; i++) { const b = R.motes[i], u = wrap(b.y + t * (.012 + red * .1) * b.v, 1); S.layer(g, b.d); let x = (b.x - .5) * S.hw * 2.4 + Noise.at(b.a, t * .1) * 90, y = lerp(S.hh * .9, -S.hh * .7, u); if (S.hot) { const p = S.point(b.d), ex = p[0] - x, ey = p[1] - y, e = hypot(ex, ey) + 1, f = 34 * exp(-e / 190); x += ex / e * f; y += ey / e * f; } glowAt(g, red > .3 ? [255, 70, 56] : [226, 233, 255], x, y, 6 * b.s * (1 + beat * .6), sin(u * Math.PI) * (.35 + .35 * Noise.at(b.a, t * .6))); }
    /* small warm lives around the tree */
    S.layer(g, .3); if (red < .5) for (const b of R.flies) { const x = fx - 70 + b.x + Noise.at(b.a, t * .16 * b.v) * 150, y = HY + 40 + b.y + Noise.at(b.a + 9, t * .19 * b.v) * 70, a = pow(max(0, sin(t * .9 * b.v + b.a)), 2) * (1 - red * 2); glowAt(g, [255, 214, 138], x, y, 15, a * .8); glowAt(g, [255, 246, 214], x, y, 4, a); }
    plain(g); if (E > 0) this.collapse(g, F, S, E, mx, my);
    /* hold the moon */
    const m = F.mouse, rest = S.inn >= 1 && S.out <= 0 && !F.crossing && !Warp.on; R.overMoon = hypot(m.x - mx, m.y - my) < 200 * S.s; R.moonAt = [mx, my, 196 * S.s]; if (R.overMoon && rest && m.in) F.hot = 1; if (!still && !F.crossing) Eclipse.hold(F, rest && (m.down && R.overMoon || F.moonKey), rest);
  },
  /* the reflection was only ever a sheet of glass */
  shatter(g, F, q, S, b, hy) {
    if (g !== App.g) return; const V = F.V, H = V.H, sp = Layers.spare(V, q), cells = Shatter.cells(q.mid ? 90 : 46, 33, V); sp.g.globalCompositeOperation = 'copy'; sp.g.drawImage(App.cv, 0, 0, V.W, H); plain(sp.g); g.fillStyle = '#0a0103'; g.fillRect(0, hy, V.W, H - hy); g.globalCompositeOperation = 'lighter'; g.save(); g.translate(V.W / 2, hy); g.scale(1, .5); glowAt(g, [255, 40, 36], 0, 0, V.W * .7, .8); g.restore(); plain(g); g.save(); g.beginPath(); g.rect(0, b > .5 ? 0 : hy, V.W, H); g.clip();
    Shatter.draw(g, F, sp.c, sp.k, cells.filter(c => c.y * H > hy - 10), c => { const p = clamp((b - .1 - c.r1 * .5 - hypot(c.x - .55, (c.y * H - hy) / H) * .7) / 2.2), e = p * p; return { p: p <= 0 ? 1e-4 : p, x: (c.x - .5) * V.W * e * .7 + Noise.at(c.r1 * 9, b * 2) * 10 * p, y: (c.r2 < .55 ? -1 : .7) * H * e * (.5 + c.r3), s: 1 + (c.r3 - .3) * e, ax: (c.r2 - .5) * 7 * p, ay: (c.r3 - .5) * 7 * p, az: (c.r4 - .5) * 3 * p, a: 1 - smooth(.8, 1, p), lit: .25 + .75 * smooth(0, .1, p), dark: .3 }; }, '#ff8f7c'); g.restore(); plain(g);
  },
  /* and then the rest of it goes */
  collapse(g, F, S, E, mx, my) {
    const V = F.V, R = S.R, fl = strike(wrap(F.t * .8 + 3, 1.7)) * smooth(1, 2, E), k = floor(F.t * .8 / 1); if (fl > .02) { for (let i = 0; i < 2; i++) { const x = V.W * wrap(k * .37 + i * .5, 1); bolt(g, x, -10, x + (wrap(k * .7, 1) - .5) * 300 * V.u, V.H * (.4 + .3 * wrap(k * .53, 1)), k + i * 9, 2 * V.u, [255, 50, 50], fl, 3); } g.globalCompositeOperation = 'lighter'; g.globalAlpha = fl * .16; g.fillStyle = '#ff2a2a'; g.fillRect(0, 0, V.W, V.H); plain(g); }
    const u = smooth(.6, 4.6, E), n = 70 * Quality.density; for (let i = 0; i < n; i++) { const h1 = wrap(sin(i * 127.1) * 43758.5, 1), h2 = wrap(sin(i * 311.7) * 24634.6, 1), a0 = h1 * TAU, w = wrap(h2 + F.t * .16 * (.6 + h1), 1), rr = (1 - w) * V.D * .62, a = a0 + w * 2.6, x = mx + cos(a) * rr, y = my + sin(a) * rr, s = (3 + abs(Noise.at(i * 3.1, 5)) * 26) * V.u * (1 - w * .8); g.save(); g.translate(x, y); g.rotate(a0 + F.t * (i % 3 - 1)); g.globalAlpha = u * sin(w * Math.PI); g.fillStyle = '#0c0204'; g.beginPath(); g.moveTo(-s, s * .3); g.lineTo(-s * .2, -s); g.lineTo(s, -s * .1); g.lineTo(s * .3, s * .9); g.closePath(); g.fill(); g.strokeStyle = '#ff4a40'; g.lineWidth = 1; g.stroke(); g.restore(); }
    /* the way in */
    const o = smooth(3.1, 5.4, E); if (o > .01) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { g.save(); g.translate(mx, my); g.rotate(F.t * (i % 2 ? .9 : -.7) + i); g.scale(1, .82); g.strokeStyle = ['#ff2a30', '#ffb39a', '#a00818', '#ff5a40', '#fff0e6'][i]; g.globalAlpha = o * (.9 - i * .12); g.lineWidth = (12 - i * 2.2) * V.u; g.setLineDash([90 * V.u, 34 * V.u, 20 * V.u, 40 * V.u]); g.beginPath(); g.arc(0, 0, (206 + i * 14) * S.s * (1 + o * .16), 0, TAU); g.stroke(); g.restore(); } glowAt(g, [255, 40, 44], mx, my, 520 * S.s * (1 + o), o); plain(g); }
  },
  mouth: () => 1
});

/* ------------------------------------------ 06  The Forbidden Realm ------ */
Registry.define('forbidden', {
  async build(R, job) {
    const r = rng(666), k = R.scale, w = 1800 * k; [R.far, R.near] = [await Pic.load('forbidden-far', job, w), await Pic.load('forbidden-near', job, w)]; R.king = await Pic.load('forbidden-king', job, 900 * k); R.beast = await Pic.load('forbidden-beast', job, 560 * k); if (R.beast) R.beastL = await Living.make(R.beast, CAST.beast.sway, loops[Quality.tier], job);
    R.fire = await Pic.load('fx-fire', job, 640); if (R.fire) { const c = R.fire; R.fire = tintOf(c, [255, 120, 110]); c.width = c.height = 0; } R.blast = await Pic.load('fx-blast', job, 420); R.smoke = await mist(job, [26, 4, 8], 12); R.haze = await mist(job, [190, 24, 34], 14);
    /* the name as it is on this side: volcanic glass around something that burns */
    const s = Type.scale * 1, W = ceil(1300 * s), H = ceil(640 * s), ox = 34 * s, oy = 32 * s, name = makeCanvas(W, H), g = name.getContext('2d'); for (const L of Type.letters) { const x = ox + L.ox * s, y = oy + L.oy * s, dw = L.w * s, dh = L.h * s, t = makeCanvas(dw, dh), h = t.getContext('2d'); h.drawImage(L.base, 0, 0, t.width, t.height); h.globalCompositeOperation = 'lighter'; const lit = (i, a, c) => { const o = makeCanvas(t.width, t.height), q = o.getContext('2d'); q.drawImage(L.light[i], 0, 0, o.width, o.height); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, o.width, o.height); h.globalAlpha = a; h.drawImage(o, 0, 0); }; lit(2, 1, '#ff4a34'); lit(3, .9, '#e01428'); lit(1, .7, '#ff2436'); lit(6, .5, '#8d5566'); h.globalAlpha = .9; h.drawImage(L.rimR, 0, 0, t.width, t.height); h.globalAlpha = 1; g.drawImage(t, x, y); await job.breathe(); }
    R.name = name; R.ns = s; R.nox = ox; R.noy = oy; R.pc = new Pieces(name, shards[Quality.tier] * .9, 13, null, true); await job.breathe();
    /* what shows between the pieces */
    const lava = await bake(260, 128, job, (u, v, o) => { const n = 1 - min(1, abs(Noise.fbm(u * 9, v * 5, 4)) * 2.4), e = pow(n, 2.2); o[0] = 150 + 105 * e; o[1] = 8 + 190 * e * e; o[2] = 14 + 110 * pow(e, 4); }); R.core = makeCanvas(W, H); const c = R.core.getContext('2d'); c.setTransform(s, 0, 0, s, ox, oy); for (const L of Type.letters) c.fill(L.path); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.drawImage(lava, 0, 0, W, H);
    R.halo = makeCanvas(W / 6 + 60, H / 6 + 60); const hg = R.halo.getContext('2d'); hg.globalCompositeOperation = 'lighter'; hg.globalAlpha = .045; for (let i = 0; i < 60; i++) { const a = i * 2.4, l = sqrt(i / 60) * 17; hg.drawImage(R.core, 30 + cos(a) * l, 30 + sin(a) * l, W / 6, H / 6); }
    R.rocks = Array.from({ length: 34 }, () => ({ x: (r() - .5) * 2000, y: (r() - .62) * 900, d: .2 + r() * r() * 1.1, s: 8 + r() * r() * 58, a: r() * TAU, v: r() - .5, P: Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU, q = .55 + r() * .55; return [cos(a) * q, sin(a) * q * .8]; }) })); R.embers = Array.from({ length: 120 }, () => ({ x: r() * 2, y: r(), d: .3 + r() * 1.3, s: .5 + r() * r() * 1.8, v: .5 + r(), a: r() * TAU })); R.eyes = Array.from({ length: 9 }, (_, i) => ({ x: (i / 8 - .5) * 1500 + (r() - .5) * 90, y: 60 + (r() - .5) * 300, d: .16 + r() * .2, s: .6 + r() * .9, b: r() * 9 })); R.rage = 0; R.lx = R.ly = 0;
  },
  tap(F, T) { const R = this.R; if (!R || !R.pc) return; T.boom = 1; F.jolt = 20; const n = R.n0; if (n) { const x = (T.x - n[0]) / n[2], y = (T.y - n[1]) / n[2], near = abs(x) < R.pc.w * .62 && abs(y) < R.pc.h * .8; R.pc.blow(x, y, near ? .62 : .16, near ? .9 : .3); R.hit = F.t; } R.rage = min(1, R.rage + .55); },
  draw(g, F, q, S) {
    const { R, d, t, hw, hh } = S, V = F.V, still = R.at === F.t, dt = still ? 0 : F.dt, la = Scene.age(d, 'storm', F), fl = strike(la), m = F.mouse, RD = [235, 24, 40], beat = pow(max(0, sin(t * 1.6)), 8) + .6 * pow(max(0, sin(t * 1.6 - .5)), 8), pan = lerp(-120, 0, S.wide); R.at = F.t; R.rage = max(0, R.rage - dt * .16); R.lx = approach(R.lx, S.hot ? F.px : sin(t * .4) * .5, 4, dt); R.ly = approach(R.ly, S.hot ? F.py : .1, 4, dt);
    S.layer(g, .03); onPlate(g, R.far, pan); if (fl > .02) { const e = d.ev.storm; g.globalCompositeOperation = 'lighter'; g.globalAlpha = fl * .55; onPlate(g, R.far, pan); for (let i = 0; i < 2; i++) { const x = lerp(-700, 700, wrap(e.r + i * .41, 1)); bolt(g, x, -520, x + (e.r2 - .5) * 420, 20 + e.r3 * 160, floor(e.r * 99) + i * 13 + (la > .14 ? 3 : 0), 2.6, [255, 48, 48], fl, 3); } g.globalCompositeOperation = 'source-over'; } g.globalAlpha = 1;
    plain(g); g.globalAlpha = .46 * (1 - fl * .7); g.fillStyle = '#090004'; g.fillRect(0, 0, V.W, V.H); g.globalAlpha = 1; drift(g, R.smoke, t, 22, -520, 340, .85, 2100); drift(g, R.haze, t + 20, -13, -60, 330, .3, 1900);
    /* he was here first */
    if (R.king) { const H = 860 * (1 + R.rage * .09 + beat * .006), W = H * R.king.width / R.king.height, x = S.fx * .3 + R.lx * 16, y = -H * .2464 - 305 + sin(t * .5) * 9, up = smooth(-.5, .3, S.z); S.layer(g, .12); g.globalAlpha = up; g.drawImage(R.king, x - W / 2, y, W, H); g.globalCompositeOperation = 'lighter'; const bl = Scene.age(d, 'blink', F), shut = bl >= 0 ? exp(-pow((bl - .16) / .08, 2)) : 0; for (const [ex, ey] of CAST.king.eyes) { const X = x - W / 2 + ex * W + R.lx * 9, Y = y + ey * H + R.ly * 6; glowAt(g, RD, X, Y, 46 * (1 + R.rage), (.5 + beat * .3 + R.rage) * up * (1 - shut)); glowAt(g, [255, 206, 170], X, Y, 10 * (1 + R.rage * .5), up * (1 - shut)); g.save(); g.translate(X, Y); g.scale(1, .07); glowAt(g, RD, 0, 0, 300 * (.4 + R.rage), (.4 + R.rage) * up * (1 - shut)); g.restore(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    drift(g, R.smoke, t + 50, -30, 150, 300, .6, 1900);
    /* the others keep their distance, and watch */
    g.globalCompositeOperation = 'lighter'; for (const e of R.eyes) { const u = wrap(t * .11 + e.b, 1), o = smooth(0, .06, u) * (1 - smooth(.7, .76, u)), b = exp(-pow((wrap(t * .4 + e.b, 1) - .5) / .03, 2)); if (o < .02) continue; S.layer(g, e.d); for (const s of [-1, 1]) { g.save(); g.translate(e.x + s * 11 * e.s + R.lx * 6, e.y + R.ly * 4); g.rotate(s * .3); g.scale(1, .42 * (1 - b)); glowAt(g, RD, 0, 0, 20 * e.s, o); glowAt(g, [255, 200, 170], 0, 0, 7 * e.s, o); g.restore(); } } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    const rocks = nearSide => { for (const b of R.rocks) { if ((b.d > .6) !== nearSide) continue; S.layer(g, b.d); const y = b.y + sin(t * .4 + b.a) * 16 - R.rage * 40 * b.d; g.translate(b.x + Noise.at(b.a, t * .1) * 30, y); g.rotate(b.a + t * b.v * .3); g.scale(b.s, b.s); trace(g, b.P); g.globalAlpha = 1; g.fillStyle = b.d > .6 ? '#060103' : '#16050a'; g.fill(); g.globalAlpha = .8; g.strokeStyle = b.d > .6 ? '#8a1020' : '#d3202c'; g.lineWidth = 1.8 / b.s; g.stroke(); } plain(g); }; rocks(false);
    this.writing(g, F, q, S, dt, beat, RD);
    S.layer(g, .3); onPlate(g, R.near, pan); for (const [x, y, w, h, a] of FIRES.forbidden) rise(g, R.fire, t + x, x + pan, y, w, h * (1 + R.rage * .6 + beat * .06), a * (.8 + R.rage * .5), 3, .85, 'screen');
    if (R.beast) { const p = Scene.age(d, 'prowl', F), al = p >= 0 ? smooth(0, 1.2, p) * (1 - smooth(6.4, 8, p)) : 0; if (al > .01) { const H = 470, W = H * R.beast.width / R.beast.height, sd = d.ev.prowl.r < .5 && S.wide > .4 ? -1 : 1, X = sd * (S.wide > .4 ? 470 : 120) - sd * p * 9, Y = 215 + sin(p * 2.2) * 6, z = 1 + (p > 5.4 ? smooth(5.4, 6.4, p) * .22 : 0); S.layer(g, .5); g.globalAlpha = al; g.save(); g.translate(X, Y); g.scale(sd, 1); Living.draw(g, R.beastL, t * .4, -W * z / 2, -H * z / 2, W * z, H * z, al); g.restore(); g.globalCompositeOperation = 'lighter'; for (const [ex, ey] of CAST.beast.eyes) glowAt(g, RD, X + sd * (ex - .5) * W * z, Y + (ey - .5) * H * z, 34, al * (.8 + .2 * sin(t * 5))); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } }
    drift(g, R.smoke, t + 7, 40, 270, 300, .9, 1800); rocks(true); g.globalCompositeOperation = 'lighter'; const ne = R.embers.length * min(1, S.amt); for (let i = 0; i < ne; i++) { const b = R.embers[i], W = hw * 2.4; S.layer(g, b.d); const u = wrap(b.y + t * .07 * b.v, 1), x = wrap(b.x * W + Noise.at(b.a, t * .22) * 160 + t * 9, W) - W / 2, y = hh * 1.2 - u * hh * 2.3; glowAt(g, i % 5 ? [255, 60, 40] : [255, 196, 140], x, y, 8 * b.s, (1 - u) * (.5 + .5 * sin(t * 6 * b.v + b.a))); }
    plain(g); lamp(g, F, [210, 60, 60], 260 * V.u, .2 * S.inn); for (const T of d.taps) { const a = F.t - T.t; if (a > 1.6) continue; for (let i = 0; i < 3; i++) bolt(g, T.x + (Noise.at(i * 7, T.s * 9)) * V.W * .7, -20, T.x, T.y, floor(T.s * 90) + i * 7 + (a > .14 ? 2 : 0), 2.4 * V.u, [255, 52, 48], strike(a) * (1 - i * .25), 2); this.burst(g, F, R, T, a); }
  },
  burst(g, F, R, T, a) { const V = F.V, r = 230 * V.u, f = 1 - smooth(.1, .9, a), k = easeOut(a / .5, 3); g.globalCompositeOperation = 'screen'; if (R.blast && f > .01) { const z = r * (.3 + k); g.save(); g.translate(T.x, T.y); g.rotate(T.s * 6 + a * .4); g.globalAlpha = f; g.drawImage(R.blast, -z, -z, z * 2, z * 2); g.restore(); } g.globalCompositeOperation = 'lighter'; glowAt(g, [255, 40, 40], T.x, T.y, r * 2.6, exp(-a * 4)); g.strokeStyle = '#ff6a5a'; g.lineWidth = 3 * V.u * f; g.globalAlpha = f; g.beginPath(); g.arc(T.x, T.y, k * r * 2.4, 0, TAU); g.stroke(); plain(g); },
  writing(g, F, q, S, dt, beat, RD) {
    const { R, t } = S, V = F.V, pc = R.pc, narrow = S.wide < .4, D = .2, kz = S.s * S.zoom(D), W = narrow ? min(760, S.hw * 1.86) : 890, k = W * kz / pc.w, cx = V.W / 2 - F.px * D * 46 * S.s + S.fx * .3 * kz, cy = V.H / 2 - F.py * D * 26 * S.s + (narrow ? -40 : -40) * kz + sin(t * .6) * 7 * V.u, m = F.mouse, come = smooth(-.75, .1, S.z), x = (m.x - cx) / k, y = (m.y - cy) / k; R.n0 = [cx, cy, k]; if (come < .01) return; if (S.hot && S.inn >= 1 && abs(x) < pc.w / 2 && abs(y) < pc.h / 2) F.hot = 1;
    if (R.hit && F.t - R.hit > .9 || !R.hit) pc.hold = min(1, pc.hold + dt * .5); const gap = 5 + beat * 7 + R.rage * 20 + (1 - come) * 900, w = pc.w, h = pc.h; pc.loose = 1;
    pc.step(dt, { gravity: .05, mouse: S.hot && S.inn >= 1 ? { x, y, f: min(60, 7 + m.speed * .04), vx: m.vx * .01, vy: m.vy * .01 } : null, at: p => { const n = Noise.at(p.hx * .004 + t * .16, p.hy * .005 + p.r1), e = gap * (.5 + p.r2); return [p.hx / w * e * 2.2 + n * 9, p.hy / h * e * 1.4 + Noise.at(p.r1 * 60, t * .22) * 9]; } });
    const B = .55 + beat * .4 + R.rage * .5, a = come; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * min(.8, .4 * B); { const hw = R.halo.width * 6 * k, hh = R.halo.height * 6 * k; g.drawImage(R.halo, cx - hw / 2, cy - hh / 2, hw, hh); } g.save(); g.translate(cx, cy); g.scale(1, .42); glowAt(g, RD, 0, 0, W * kz * .6, .2 * a * B); g.restore(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a * min(1, B + .3) * (pc.hold > .3 ? 1 : pc.hold / .3); if (come > .9) g.drawImage(R.core, cx - w * k / 2, cy - h * k / 2, w * k, h * k); plain(g); pc.draw(g, cx, cy, k, a, .8);
    if (R.fire && q.mid) for (let i = 0; i < 5; i++) rise(g, R.fire, t + i * 3.1, cx + (i - 2) * w * k * .2, cy + h * k * .34, w * k * .3, h * k * (.5 + .2 * abs(Noise.at(i, t * .4)) + R.rage * .4), .34 * a, 2, .9, 'screen'); plain(g);
  },
  mouth: (a, F) => .2 / max(.2 / 1.9, abs(cos(a))) * (1 + Noise.at(a / TAU * 20, F.t, 19) * .16)
});

/* ================================= 17  CROSSINGS: ONE REALITY INTO ANOTHER  */
/* Every crossing is a pure function of k (0 to 1), so it scrubs, stops anywhere
   and runs backwards. A(g) and B(g) paint the two dimensions; a crossing only
   decides how one gives way to the other. Names are used by `enter` / `exit`. */

/* A sheet of the frame broken into cells. Any picture can be its surface, which
   is how one world shatters into the next. */
const Shatter = {
  sets: new Map(),
  cells(n, seed, V) {
    const wide = V.W > V.H, key = n + '/' + seed + '/' + wide; let c = this.sets.get(key); if (c) return c;
    const r = rng(seed), nx = max(3, round(sqrt(n * (wide ? 1.7 : .6)))), ny = max(3, round(n / nx)), pts = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) pts.push([(x + .5 + (r() - .5) * .95) / nx * 1.5 * (wide ? 1.7 : .6), (y + .5 + (r() - .5) * .95) / ny * 1.5]);
    const mx = 1.5 * (wide ? 1.7 : .6), box = [[0, 0], [mx, 0], [mx, 1.5], [0, 1.5]];
    c = cellsOf(pts, box).map(({ P }) => { let x = 0, y = 0; for (const p of P) { x += p[0]; y += p[1]; } x /= P.length; y /= P.length; return { P: P.map(p => [p[0] / mx, p[1] / 1.5]), x: x / mx, y: y / 1.5, r1: r(), r2: r(), r3: r(), r4: r() }; }); this.sets.set(key, c); return c;
  },
  /* move(c) -> { p: 0 in place .. 1 gone, x, y, s, ax, ay, az, a, lit } */
  draw(g, F, src, k, cells, move, edge) {
    const V = F.V, W = V.W, H = V.H, pat = g.createPattern(src, 'no-repeat'), i = 1 / k, path = c => { c.P.forEach((p, j) => j ? g.lineTo(p[0] * W * k, p[1] * H * k) : g.moveTo(p[0] * W * k, p[1] * H * k)); g.closePath(); };
    const loose = []; g.fillStyle = pat; g.setTransform(i, 0, 0, i, 0, 0); g.globalAlpha = 1; g.beginPath(); for (const c of cells) { const m = move(c); if (m.p <= 0) path(c); else if (m.p < 1) loose.push([c, m]); } g.fill();
    loose.sort((a, b) => a[1].s - b[1].s); for (const [c, m] of loose) {
      const cx = cos(m.ax), sx = sin(m.ax), cy = cos(m.ay), sy = sin(m.ay), cz = cos(m.az), sz = sin(m.az), q = m.s * i, a = cy * cz * q, b = cy * sz * q, cc = (sx * sy * cz - cx * sz) * q, d = (sx * sy * sz + cx * cz) * q, ox = c.x * W * k, oy = c.y * H * k, X = c.x * W + m.x, Y = c.y * H + m.y; g.setTransform(a, b, cc, d, X - a * ox - cc * oy, Y - b * ox - d * oy);
      g.beginPath(); path(c); g.globalAlpha = m.a; g.fillStyle = pat; g.fill(); const f = cx * cy; if (m.dark) { g.globalAlpha = m.a * m.dark * (1 - abs(f) * .6); g.fillStyle = '#020304'; g.fill(); }
      if (m.lit > .01) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = m.a * m.lit * (.35 + .65 * pow(1 - abs(f), .7)); g.strokeStyle = edge; g.lineWidth = 1.7 * k / max(.3, m.s); g.stroke(); g.globalCompositeOperation = 'source-over'; }
    }
    plain(g);
  }
};

/* A picture eaten away along a noise pattern, with a glowing edge. */
const Burn = {
  w: 320, h: 180,
  field() { if (this.n) return this.n; const { w, h } = this, n = this.n = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, v = y / h, f = Noise.fbm(u * 5 + 3, v * 3.4 + 8, 5); n[y * w + x] = clamp(.5 + f * .82 + (hypot((u - .5) * 1.1, v - .5) - .33) * .34); } return n; },
  mask() { if (!this.c) { this.c = makeCanvas(this.w, this.h); this.e = makeCanvas(this.w, this.h); this.cg = this.c.getContext('2d'); this.eg = this.e.getContext('2d'); this.ci = this.cg.createImageData(this.w, this.h); this.ei = this.eg.createImageData(this.w, this.h); this.a = new Uint32Array(this.ci.data.buffer); this.b = new Uint32Array(this.ei.data.buffer); } return this; },
  /* k 0..1: how much has burnt through. Returns {c: opened area, e: its hot edge} */
  at(k, hot = [255, 120, 40]) {
    const n = this.field(), { a, b } = this.mask(), K = k * 1.24 - .12; for (let i = 0; i < n.length; i++) { const d = K - n[i], al = d <= 0 ? 0 : d > .034 ? 255 : d / .034 * 255 | 0; a[i] = al << 24; const e = d > 0 ? 1 - d / .07 : 1 + d / .034; if (e <= 0) { b[i] = 0; continue; } const q = e * e, w = q * q; b[i] = 0xff000000 | min(255, hot[2] * q + 190 * w) << 16 | min(255, hot[1] * q + 170 * w) << 8 | min(255, hot[0] * q + 60 * w); }
    this.cg.putImageData(this.ci, 0, 0); this.eg.putImageData(this.ei, 0, 0); return this;
  }
};

const CROSSINGS = {
  /* used when a new dimension names no transition of its own */
  fall: { draw(g, F, q, A, B, k, a, b) { const V = F.V, L = Layers.spare(V, q); if (k < .75) A(g); else { plain(g); g.fillStyle = rgba(b.colors.deep, 1); g.fillRect(0, 0, V.W, V.H); } B(L.g); plain(g); g.globalAlpha = smooth(.25, .75, k); g.drawImage(L.c, 0, 0, V.W, V.H); g.globalAlpha = sin(k * Math.PI) * .5; g.fillStyle = rgba(b.colors.mid, 1); g.globalCompositeOperation = 'lighter'; g.fillRect(0, 0, V.W, V.H); plain(g); } },

  /* Cyber > Anime. The picture loses its signal block by block, and what comes
     through the gaps is not a picture any more. */
  corruption: {
    draw(g, F, q, A, B, k) {
      const V = F.V, W = V.W, H = V.H, tick = F.reduced ? 0 : floor(F.t * 13), done = k > .93; if (!done) A(g); plain(g);
      const tear = smooth(.02, .3, k) * (1 - smooth(.8, .95, k)), rows = 22; let cp = null; if (tear > .01 && !done) { cp = Layers.spare(V, q); cp.g.globalCompositeOperation = 'copy'; cp.g.drawImage(App.cv, 0, 0, W, H); plain(cp.g); } if (cp) for (let i = 0; i < rows; i++) { const n = Noise.at(i * 1.7, tick * .73 + 5), o = (abs(n) > .28 ? n : n * .12) * tear * W * .16; if (abs(o) < 1) continue; const y = i / rows * H, h = H / rows; g.drawImage(cp.c, 0, round(y * cp.k), cp.c.width, ceil(h * cp.k), o, y, W, h + .6); }
      if (k < .1) return; const L = Layers.spare(V, q); B(L.g); const s = L.c.width / W; if (done) { g.drawImage(L.c, 0, 0, W, H); return; }
      const nx = max(8, round(W / (38 * V.u + 14))), tw = W / nx, ny = ceil(H / tw), cx = nx / 2, cy = ny * .46, R = hypot(cx, cy), sparks = []; for (let y = 0; y < ny; y++) {
        let run = -1; for (let x = 0; x <= nx; x++) {
          let p = -9; if (x < nx) { const th = .13 + .56 * hypot(x + .5 - cx, y + .5 - cy) / R + .26 * Noise.at(x * .23 + 3, y * .23) + .09 * Noise.at(x * 1.9, y * 1.9 + 30); p = (k - th) / .085; }
          if (p >= 1) { if (run < 0) run = x; continue; } if (run >= 0) { g.drawImage(L.c, run * tw * s, y * tw * s, (x - run) * tw * s, tw * s, run * tw, y * tw, (x - run) * tw + .5, tw + .5); run = -1; }
          if (p > -1.6 && p < 1) sparks.push([x, y, p]);
        }
      }
      for (const [x, y, p] of sparks) {                                             // blocks caught between the two
        const n = Noise.at(x * 1.3 + tick * .31, y * 1.7), X = x * tw, Y = y * tw; if (p > 0) { const z = .35 + .65 * p, o = n * tw * 1.6 * (1 - p); g.drawImage(L.c, clamp(X + n * 40, 0, W - tw) * s, Y * s, tw * s, tw * s, X + tw * (1 - z) / 2 + o, Y + tw * (1 - z) / 2, tw * z, tw * z); }
        g.globalCompositeOperation = 'lighter'; const c = n > .12 ? '#ff2f86' : n < -.2 ? '#37e6ff' : '#fff'; g.fillStyle = c; g.globalAlpha = clamp(p > 0 ? .75 * (1 - p) : .5 * (1 + p / 1.6) * abs(n) * 2.2); if (abs(n) > .3) g.fillRect(X - tw * n * 2, Y + tw * .4, tw * (1 + abs(n) * 3), max(1, tw * .08)); else g.fillRect(X, Y, tw, tw * (p > 0 ? 1 - p : .1)); g.globalCompositeOperation = 'source-over';
      }
      /* the aura arrives before its owner */
      const e = smooth(.22, .5, k) * (1 - smooth(.62, .9, k)); if (e > .01) { const r0 = R * tw * (k - .1) * 1.35; g.globalCompositeOperation = 'lighter'; g.lineJoin = 'miter'; for (const [w, c, al] of [[22, '#ff2f86', .16], [5, '#ff8fc0', .5], [1.8, '#fff', .9]]) { g.beginPath(); for (let i = 0; i <= 150; i++) { const a = i / 150 * TAU, n = pow(1 - min(1, abs(Noise.at(i / 150 * 28, F.t * 2.2, 27)) * 2), 3), rr = r0 * (.9 + .34 * n); g.lineTo(W / 2 + cos(a) * rr, H * .46 + sin(a) * rr); } g.strokeStyle = c; g.globalAlpha = e * al; g.lineWidth = w * V.u; g.stroke(); } }
      plain(g);
    }
  },

  /* Anime > Fallen. All the energy is taken back into one point; the page it
     was printed on catches fire from behind. */
  ember: {
    draw(g, F, q, A, B, k) {
      const V = F.V, W = V.W, H = V.H, cx = W / 2, cy = H * .46, op = smooth(.2, .92, k); if (op < 1) A(g); plain(g); const col = smooth(.02, .36, k);
      if (op < 1) { const r = V.D * lerp(.9, .16, col), v = g.createRadialGradient(cx, cy, r * .2, cx, cy, r); v.addColorStop(0, 'rgba(20,4,10,0)'); v.addColorStop(1, 'rgba(12,5,6,.95)'); g.fillStyle = v; g.globalAlpha = col; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
        const st = col * (1 - smooth(.4, .66, k)); if (st > .01) { g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (let i = 0; i < 90 * Quality.density; i++) { const a = i * 2.39996 + Noise.at(i * 3.3, 8), u = wrap(Noise.at(i * 7.31, 3) * 3 - k * 2.6 - F.t * .1, 1), r1 = V.D * (.05 + u * u * .62), r2 = r1 + V.D * .07 * u; g.strokeStyle = i % 3 ? '#ff5f9d' : '#ffe1b8'; g.globalAlpha = st * (1 - u) * .8; g.lineWidth = 2.4 * V.u * (.3 + u); g.beginPath(); g.moveTo(cx + cos(a) * r1, cy + sin(a) * r1); g.lineTo(cx + cos(a + .06) * r2, cy + sin(a + .06) * r2); g.stroke(); } glowAt(g, [255, 236, 214], cx, cy, V.M * .3 * st, st); plain(g); } }
      if (op <= 0) return; if (op >= 1) { B(g); plain(g); } else { const L = Layers.spare(V, q), M = Burn.at(op); B(L.g); plain(L.g); L.g.globalCompositeOperation = 'destination-in'; L.g.drawImage(M.c, 0, 0, W, H); plain(L.g); g.drawImage(L.c, 0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.drawImage(M.e, 0, 0, W, H); if (q.mid) { g.globalAlpha = .3; g.drawImage(M.e, -W * .012, -H * .02, W * 1.024, H * 1.04); } plain(g); }
      /* what is left of the page, going up */
      const f = smooth(.24, .44, k) * (1 - smooth(.88, 1, k)); if (f > .01) for (let i = 0; i < 130 * Quality.density; i++) { const h = Noise.at(i * 5.3, 2), u = wrap(i * .618 + k * 1.5 * (.6 + abs(h)) + F.t * .07, 1), x = wrap(i * .7548 + Noise.at(i, F.t * .3) * .05, 1) * W, y = H * (1.1 - u * 1.25), s = (2 + 5 * abs(h)) * V.u; if (i % 3) { g.globalCompositeOperation = 'lighter'; glowAt(g, [255, 130, 50], x, y, s * 1.8, f * (1 - u)); g.globalCompositeOperation = 'source-over'; } else { g.save(); g.translate(x, y); g.rotate(i + F.t * 2 * h); g.globalAlpha = f * .85; g.fillStyle = '#0d0b0a'; g.fillRect(-s, -s * .5, s * 2, s); g.restore(); } } plain(g);
    }
  },

  /* Fallen > Fractured. It was never a sky, only stone painted like one. */
  fracture: {
    draw(g, F, q, A, B, k) {
      const V = F.V, W = V.W, H = V.H, crack = smooth(0, .3, k), go = (k - .24) / .76, ix = .56, iy = .4, cells = Shatter.cells(q.mid === 2 ? 84 : q.mid ? 60 : 38, 91, V); if (go > 0) B(g); if (go >= 1) return;
      const L = Layers.spare(V, q); A(L.g); const sh = F.reduced ? 0 : crack * (1 - smooth(.3, .5, k)) * 5 * V.u, jx = Noise.at(F.t * 13, 2) * sh, jy = Noise.at(F.t * 13, 9) * sh;
      Shatter.draw(g, F, L.c, L.k, cells, c => { const dx = c.x - ix, dy = c.y - iy, d = hypot(dx * W / H, dy), p = clamp((go - d * .42 - c.r1 * .1) / .5); if (p <= 0 && go <= 0) return { p: 0 }; const e = p * p, th = smooth(0, .1, p); return { p: p <= 0 ? 0 : p, x: dx * W * (e * 1.1 + th * .02) + jx, y: dy * H * e * .8 + e * H * .5 * (c.r2 - .15) + jy, s: 1 + (c.r3 < .22 ? 2.4 * e : -.93 * e), ax: (c.r2 - .5) * 7 * e, ay: (c.r3 - .5) * 8 * e, az: (c.r4 - .5) * 3 * e, a: 1 - smooth(.7, 1, p), lit: th * (1 - p) + .1, dark: .7 * smooth(0, .4, p) }; }, '#c9f4ff');
      if (crack > 0 && go < .75) {                                                      // cracks run out from the blow, and light comes through them
        g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; for (const [w, a, col] of [[7, .16, '#7fe0ff'], [1.4, .95, '#f0fcff']]) { g.beginPath(); for (const c of cells) { const d = hypot((c.x - ix) * W / H, c.y - iy); if (d * .85 > crack || go > d * .42 + c.r1 * .1 + .02) continue; c.P.forEach((p, j) => j ? g.lineTo(p[0] * W, p[1] * H) : g.moveTo(p[0] * W, p[1] * H)); g.closePath(); } g.strokeStyle = col; g.lineWidth = w * V.u * (.4 + crack); g.globalAlpha = a * crack * (1 - smooth(.5, .75, go)); g.stroke(); }
      } plain(g);
    }
  },

  /* Fractured > Soul. The pieces stop being weapons and remember one place. */
  gather: {
    draw(g, F, q, A, B, k, a, b) {
      const V = F.V, W = V.W, H = V.H, dim = smooth(.12, .6, k), cells = Shatter.cells(q.mid === 2 ? 74 : q.mid ? 54 : 34, 17, V); if (k >= .97) { B(g); return; } if (dim < 1) A(g); plain(g); g.fillStyle = rgba(b.colors.deep, 1); g.globalAlpha = dim; g.fillRect(0, 0, W, H); g.globalAlpha = 1; if (k < .06) return;
      const L = Layers.spare(V, q); B(L.g); const x0 = W / 2, y0 = H * .46; Shatter.draw(g, F, L.c, L.k, cells, c => {
        const dx = c.x * W - x0, dy = c.y * H - y0, d = hypot(dx, dy) / V.D, p = 1 - easeOut(clamp((k - .06 - d * .34 - c.r1 * .07) / .56), 3); if (p < .0015) return { p: 0 }; const an = p * 1.5 * (.5 + c.r2), cs = cos(an), sn = sin(an), f = 1 + p * (1.1 + c.r3 * 1.4);
        return { p: min(.999, p), x: (dx * cs - dy * sn) * f - dx, y: (dx * sn + dy * cs) * f - dy - p * H * .1, s: lerp(1, .12 + c.r4 * .3, p), ax: (c.r2 - .5) * 6 * p, ay: (c.r3 - .5) * 7 * p, az: (c.r4 - .5) * 3 * p, a: smooth(1, .72, p), lit: .75 * smooth(0, .25, p), dark: .25 * p };
      }, '#dfe8ff'); const gl = sin(clamp((k - .3) / .7) * Math.PI); g.globalCompositeOperation = 'lighter'; glowAt(g, [206, 217, 255], x0, y0, V.M * .8, .2 * gl); plain(g);
    }
  },

  /* Soul > Forbidden. Nothing announces it. The calm simply has a seam. */
  rupture: {
    draw(g, F, q, A, B, k, a) {
      const V = F.V, W = V.W, H = V.H, open = smooth(.14, 1, k), w = pow(open, 2.6) * W * 1.5 + smooth(.08, .16, k) * 3 * V.u; if (k < .97) A(g); else { B(g); return; } plain(g);
      const dread = smooth(0, .5, k), M = a && a.R && a.R.moonAt, X0 = M ? lerp(M[0], W / 2, smooth(.25, .8, k)) : W / 2, Y0 = M ? lerp(M[1], H / 2, smooth(.12, .5, k)) : H / 2; g.globalCompositeOperation = 'multiply'; g.fillStyle = rgba(mix3([255, 255, 255], [120, 26, 34], dread), 1); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; if (!F.reduced && dread > .1) { const cp = Layers.spare(V, q); cp.g.globalCompositeOperation = 'copy'; cp.g.drawImage(App.cv, 0, 0, W, H); plain(cp.g); for (let i = 0; i < 16; i++) { const o = Noise.at(i * 1.9, floor(F.t * 12)) * dread * 40 * V.u; if (abs(o) < 5) continue; const y = i / 16 * H; g.drawImage(cp.c, 0, round(y * cp.k), cp.c.width, ceil(H / 16 * cp.k), o, y, W, H / 16 + .6); } }
      if (k < .08) return; const N = 70, len = smooth(.08, .3, k), path = (e, j) => { g.beginPath(); for (let i = 0; i <= N * 2; i++) { const s = i <= N ? -1 : 1, u = (i <= N ? i : N * 2 - i) / N, b = pow(sin(u * Math.PI), .7), n = Noise.at(u * 15 + s * 9, F.t * 1.3 + j) * (4 + w * .05 + e); g.lineTo(X0 + s * ((w / 2 + e) * b + n * b), Y0 + (u - .5) * H * 1.3 * len); } g.closePath(); };
      g.globalCompositeOperation = 'lighter'; for (const [e, c, al] of [[60, '#a00a1e', .2], [26, '#ff2a38', .35], [8, '#ffb09a', .8]]) { path(e * V.u * (.3 + open), 3); g.fillStyle = c; g.globalAlpha = al * (1 - smooth(.8, .97, k)); g.fill(); } plain(g); g.save(); path(0, 3); g.clip(); B(g); plain(g); g.restore(); plain(g);
    }
  }
};

/* ============================================== 18  DIRECT TRAVEL ========= */
/* One short fall, whatever the distance. The same singularity that lives in the
   name opens inside the place the visitor is standing in, the tunnel takes on
   the light of the destination, and the far end tears open in a shape that
   belongs to it. Nothing in between is loaded or drawn. */
const Warp = {
  on: false, k: 0, to: null, back: null, from: 0, dir: 1, rush: 1, next: null, swapped: false, drift: 0, P: {}, HOLD: .52, OPEN: .62,
  start(J, d) { this.on = true; this.k = 0; this.dir = 1; this.rush = 1; this.from = J; this.fromD = Timeline.at(J).main; this.to = d; this.next = null; this.swapped = false; this.drift = 0; this.hue = this.fromD.colors; this.mix = 0; this.count = (this.count || 0) + 1; },
  /* a new choice on the way: turn the tunnel, or let the far end close first */
  aim(d) { if (!this.on) return; if (this.k > this.OPEN) { if (d === this.to && this.dir > 0) return; this.next = d; this.dir = -1; } else if (d === this.fromD && this.k < .28 && !this.swapped) { this.next = null; this.dir = -1; } else { this.next = null; this.dir = 1; if (d !== this.to) { this.hue = this.to.colors; this.to = d; this.swapped = false; } } },
  turnBack() { this.aim(this.fromD); },
  need() { const n = []; if (!this.swapped && this.k < .4) { const w = Timeline.at(this.from); n.push(...w.need); } if (this.k < this.OPEN || this.dir > 0) n.push(this.next || this.to); if (this.k >= this.OPEN) n.push(this.to); return [...new Set(n)]; },
  time() { const k = this.k; return k < .3 ? lerp(2.08, 3.35, k / .3) : k < this.OPEN ? lerp(3.35, 4.05, (k - .3) / (this.OPEN - .3)) : lerp(4.05, 5.06, (k - this.OPEN) / (1 - this.OPEN)); },
  step(F) {
    if (this.frozen) return; const dt = F.dt, r = this.rush / ZAY_CONFIG.travel.warp, ready = this.to.R || this.to.status === 'failed'; let v = this.dir * r * (this.dir < 0 ? 1.7 : 1); if (this.dir > 0 && this.k + v * dt > this.HOLD && this.k <= this.HOLD + .001 && !ready) { this.k = this.HOLD; v = 0; this.drift += dt * .9; } this.k += v * dt; this.mix = clamp(this.mix + dt * 2);
    if (this.dir < 0) { if (this.next && this.k <= this.OPEN) { this.k = this.OPEN - .02; this.hue = this.to.colors; this.mix = 0; this.to = this.next; this.next = null; this.dir = 1; this.swapped = false; } else if (!this.next && this.k <= 0) { this.end(); return; } }
    if (!this.swapped && this.k >= this.HOLD) { this.swapped = true; Timeline.place(Timeline.anchor(this.to)); }
    if (this.k >= 1) this.end();
  },
  end() { this.on = false; this.hue = null; if (!this.swapped) Timeline.place(this.from); Timeline.settle(); App.landed(Timeline.at(Timeline.T).main); },
  draw(g, F, q) {
    const V = F.V, k = this.k, T0 = F.T, P0 = F.P, cx0 = F.cx, cy0 = F.cy, T = this.time(); 
    if (k < .34 && !this.swapped) App.view(g, F, q, this.from, .55 * k * k / .1);
    F.T = T; F.P = this.P; portalAt(T, V, F.P); F.P.shake = 0; F.P.travel += this.drift; F.cx = V.W / 2; F.cy = V.H * .5; F.tint = { a: this.hue, b: this.to.colors, m: this.mix }; plain(g);
    if (k < .34) { g.fillStyle = '#020204'; g.globalAlpha = smooth(.1, .3, k); g.fillRect(0, 0, V.W, V.H); g.globalAlpha = 1; }
    const R = F.P.exitR; if (R < V.D * .75) Field.draw(g, F); if (k < .34) Portal.drawHorizon(g, F); Portal.drawTravel(g, F, q);
    if (k > this.OPEN) {
      const to = this.to, u = (k - this.OPEN) / (1 - this.OPEN), z = Timeline.zAt(Timeline.anchor(to)) - pow(1 - u, 2) * .6, N = 150, c = to.colors, path = m => { g.beginPath(); for (let i = 0; i < N; i++) { const a = i / N * TAU, r = R * 1.35 * m * (to.mouth ? to.mouth(a, F) : this.round(a)); i ? g.lineTo(F.cx + cos(a) * r, F.cy + sin(a) * r) : g.moveTo(F.cx + cos(a) * r, F.cy + sin(a) * r); } g.closePath(); }, full = u > .93;
      if (!full) { g.save(); plain(g); path(1); g.clip(); } const t2 = F.T, p2 = F.P; F.T = T0; F.P = P0; Scene.draw(g, F, q, to, z); F.T = t2; F.P = p2; if (!full) { g.restore(); plain(g); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; for (const [w, a, col] of [[30, .14, c.mid], [9, .4, c.mid], [2.2, .95, c.light]]) { path(1); g.strokeStyle = rgba(col, 1); g.globalAlpha = a * (1 - smooth(.6, .93, u)); g.lineWidth = w * V.u * (1 + u); g.stroke(); } }
    }
    plain(g); F.T = T0; F.P = P0; F.cx = cx0; F.cy = cy0; F.tint = null;
  },
  round: () => 1
};


/* ============================================== 19  CURSOR CONTROLLER ==== */
/* The dot is the true pointer position with no smoothing, so aim is exact.
   Only the ring around it lags, stretches and is pulled by gravity. */
const Cursor = {
  on: false, x: 0, y: 0, rx: 0, ry: 0, rot: 0, sq: 0, trail: [],
  init() { this.el = document.getElementById('cursor'); this.dot = document.getElementById('cursorDot'); this.ring = document.getElementById('cursorRing'); },
  enable(v) {                                                                    // the native cursor hides only once this one is alive
    v = v && Compat.fine && Compat.pointer; if (v === this.on) return; this.on = v; this.el.hidden = !v; document.documentElement.classList.toggle('has-cursor', v);
  },
  state(s) { if (this.st !== s) { this.st = s; this.el.dataset.state = s; } },
  step(F, App) {
    if (!this.on) return; const m = F.mouse; this.el.classList.toggle('on', m.in); if (!m.in) return;
    const link = App.hoverEl; let tx = m.x, ty = m.y, s = 'idle';
    if (F.T > 0 && F.T < 5) { const k = F.P.sing * .34 + F.P.silence * .12; tx = lerp(m.x, F.cx, k); ty = lerp(m.y, F.cy, k); s = 'fall'; }
    else if (link && link !== App.ui.gate) { const r = link.getBoundingClientRect(); tx = lerp(m.x, r.left + r.width / 2, .35); ty = lerp(m.y, r.top + r.height / 2, .35); s = 'link'; }
    else if (F.energy > .06) { let best = null; for (const L of Type.letters) if (!best || L.energy > best.energy) best = L; const k = .2 * F.energy; tx = lerp(m.x, F.V.nx + best.cx * F.V.S, k); ty = lerp(m.y, F.V.ny + best.cy * F.V.S, k); s = link ? 'name' : 'near'; }
    else if (F.hot) s = 'name'; if (m.down) s = 'down'; this.state(s);
    this.rx = approach(this.rx, tx, 24, F.dt); this.ry = approach(this.ry, ty, 24, F.dt);
    this.rot += F.dt * (s === 'near' ? 70 : s === 'name' ? 26 : s === 'fall' ? 240 : 12);
    const vx = m.x - this.rx, vy = m.y - this.ry, sp = min(1, hypot(vx, vy) / 90); this.sq = approach(this.sq, sp, 12, F.dt); const a = atan2(vy, vx) * 57.2958;
    this.dot.style.transform = `translate3d(${m.x}px,${m.y}px,0)`;
    this.ring.style.transform = `translate3d(${this.rx}px,${this.ry}px,0) rotate(${a}deg) scale(${1 + this.sq * .55},${1 - this.sq * .34}) rotate(${this.rot - a}deg)`;
    if (m.speed > 420 && !F.reduced) this.trail.push({ x: m.x, y: m.y, t: F.t });
  },
  drawTrail(g, F) {                                                               // fast movement leaves a thread of energy
    const T = this.trail; while (T.length && F.t - T[0].t > .28) T.shift(); if (T.length < 2) return;
    const c = F.T > 4.6 ? F.main.colors.mid : INK.violet; g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let i = 1; i < T.length; i++) { const a = T[i - 1], b = T[i], k = 1 - (F.t - b.t) / .28; if (hypot(a.x - b.x, a.y - b.y) > 260) continue; const o = Noise.at(i * .7, F.t * 5) * 5 * (1 - k); g.beginPath(); g.moveTo(a.x + o, a.y - o); g.lineTo(b.x + o, b.y - o); g.strokeStyle = rgba(c, 1); g.globalAlpha = k * k * .16; g.lineWidth = 9 * k; g.stroke(); g.strokeStyle = '#fff'; g.globalAlpha = k * k * .5; g.lineWidth = 1.1 * k; g.stroke(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
};

/* ------------------------------------------------------------- Sound ---- */
/* One piece of music, only after the visitor asks for it, and it stays with them
   on the way through the worlds. The scenes read `level()`, which comes from a
   list in the config: that works in every browser and frame. */
const Sound = {
  el: null, on: false, broken: false, vol: .6, muted: false, gain: 0, low: 0, hushed: false,
  init() { const v = parseFloat(Compat.load('volume')); this.vol = v >= 0 && v <= 1 ? v : ZAY_CONFIG.music.volume; this.env = ZAY_CONFIG.music.env.split('').map(c => parseInt(c, 36) / 35); },
  make() { if (this.el) return this.el; const a = this.el = new Audio(); a.loop = true; a.preload = 'auto'; a.src = ZAY_CONFIG.music.src; try { a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = false; } catch (e) { /* the pitch simply stays */ } a.volume = 0; this.fixed = a.volume !== 0; a.addEventListener('error', () => { this.on = false; this.broken = true; UI.sound(); }); a.addEventListener('pause', () => { if (this.on) { this.on = false; UI.sound(); } }); return a; },
  play() { if (this.broken) { this.el = null; this.broken = false; } const a = this.make(); this.on = true; const p = a.play(); if (p && p.catch) p.catch(e => { if (e && e.name === 'AbortError') return; this.on = false; if (e && e.name !== 'NotAllowedError') this.broken = true; UI.sound(); }); UI.sound(); },
  pause() { this.on = false; UI.sound(); },
  toggle() { this.on ? this.pause() : this.play(); },
  setVolume(v) { this.vol = clamp(v); if (v > 0) this.muted = false; Compat.save('volume', this.vol.toFixed(2)); UI.sound(); },
  mute() { this.muted = !this.muted; UI.sound(); },
  hush(v) { this.hushed = v; },
  step(F, dt) {                                                                    // every change of loudness is a fade
    const a = this.el; if (!a) return; this.gain = approach(this.gain, this.on ? 1 : 0, this.on ? 2 : 6, dt); this.low = approach(this.low, F.main && F.main.id === 'forbidden' ? 1 : this.hushed ? .8 : 0, 1.6, dt); if (!this.fixed) a.volume = clamp(this.muted ? 0 : this.vol * this.gain * (1 - .25 * this.low)); a.muted = this.muted;
    const r = 1 - .3 * this.low; if (abs(a.playbackRate - r) > .01) try { a.playbackRate = r; } catch (e) { /* not essential */ } if (!this.on && this.gain < .02 && !a.paused) a.pause();
  },
  time() { return this.el ? this.el.currentTime : 0; }, part() { const a = this.el; return a && a.duration ? a.currentTime / a.duration : 0; },
  level() { if (!this.on || !this.el || !this.env.length) return 0; const u = this.time() * 4, i = floor(u), n = this.env.length; return lerp(this.env[i % n], this.env[(i + 1) % n], u - i) * this.gain; }
};

/* ==================================== 20  TIMELINE + SCROLL CONTROLLER === */
const STATES = Object.freeze(['INITIALIZING', 'LOADING', 'ORIGIN', 'PORTAL_CHARGING', 'PORTAL_DESTRUCTION', 'DIMENSIONAL_TRAVEL', 'DIMENSION_ACTIVE', 'DIRECT_TRAVEL', 'RETURNING', 'REDUCED_MOTION', 'FALLBACK']);
/* One number, T, is the visitor's place in the whole journey, in seconds of the
   choreography. 0 to 5.5 is the portal of M1.1, untouched. After it, calm
   stretches (`rest`) and crossings (`cross`) alternate for as long as the registry
   has dimensions. Every picture is a function of T, so forward, backward and
   standing still are the same thing.

   driver: 'scroll'  the visitor scrubs time with native scrolling
           'play' | 'return'  time runs to `goal` by itself, scroll position follows
           'warp'  direct travel, see WARP
           'jump'  a short veil hides a cut (skip, replay, reduced motion)      */
const Timeline = {
  segments: [], D: ZAY_CONFIG.portal.duration, end: ZAY_CONFIG.portal.duration, T: 0, target: 0, goal: 0, driver: 'scroll', last: 0, vel: 0, jump: null, peak: 0,
  guard: false, guardT: 0, wT: -1e9, wD: 0, sT: -1e9, against: 0, touchY: 0, owed: 0, owedT: 0, owedY: 0,
  from: 0, inT: -1e9, held: 0, heldT: 0, heldF: 0, finger: false,

  /* Lay the unlocked dimensions along the scroll. Called again when one opens:
     the visitor stays exactly where they were. */
  layout() {
    const here = this.segments.length ? this.at(this.T) : null, X = ZAY_CONFIG.travel.crossing, R = Registry.route(); this.segments = []; let t = 0;
    R.forEach((d, i) => {
      if (i) { const prev = R[i - 1], name = prev.exit || d.enter || 'fall', portal = i === 1, len = portal ? this.D : X.duration; this.segments.push({ id: prev.id + '>' + d.id, kind: 'cross', name: portal ? 'portal' : CROSSINGS[name] ? name : 'fall', a: prev, b: d, t0: t, t1: t += len, screens: portal ? ZAY_CONFIG.portal.scrollLength : X.screens }); }
      if (d.rest.time > 0) this.segments.push({ id: d.id, kind: 'rest', a: d, b: d, t0: t, t1: t += d.rest.time, screens: d.rest.screens });
    });
    this.end = t; if (here) { const g = this.segments.find(x => x.id === here.g.id) || this.segments[this.segments.length - 1]; this.T = this.target = lerp(g.t0, g.t1, here.k); if (this.driver !== 'warp') { this.driver = 'scroll'; this.jump = null; } }
  },
  /* where is T? g segment, k progress inside it, main the dimension that owns the moment */
  at(T) { let g = this.segments[0]; for (const x of this.segments) { g = x; if (T < x.t1 || (T === x.t1 && x.kind === 'rest')) break; } const k = clamp((T - g.t0) / (g.t1 - g.t0)), main = g.kind === 'rest' ? g.a : g.name === 'portal' ? (T > 4.4 ? g.b : g.a) : k > .5 ? g.b : g.a; return { g, k, main, need: g.kind === 'rest' ? [g.a] : k <= 0 ? [g.a] : [g.a, g.b] }; },
  rest(d) { return this.segments.find(g => g.kind === 'rest' && g.a === d); },
  anchor(d) { const g = this.rest(d); return g ? (g.t0 + g.t1) / 2 : 0; },                         // the middle of the calm stretch
  zAt(T) { const { g, k } = this.at(T); return g.kind === 'rest' ? k : -1; },

  screens() { return this.segments.reduce((s, g) => s + g.screens, 0); },
  timeAt(u) { if (u >= 1) return this.end; let x = clamp(u) * this.screens(); for (const g of this.segments) { if (x <= g.screens) return lerp(g.t0, g.t1, x / g.screens); x -= g.screens; } return this.end; },
  scrollAt(T) { let x = 0; for (const g of this.segments) { if (T <= g.t1) return (x + (T - g.t0) / (g.t1 - g.t0) * g.screens) / this.screens(); x += g.screens; } return 1; },
  range() { return max(0, document.documentElement.scrollHeight - window.innerHeight); },
  syncScroll(T = this.T) { const r = this.range(); if (r < 10) return; const y = this.scrollAt(T) * r; if (abs(y - window.scrollY) > .5) window.scrollTo(0, y); this.last = window.scrollY; },

  /* ---- who is in charge ----
     While time plays by itself, input that agrees with it is absorbed and input
     that opposes it takes over at once. When it ends, nothing is blocked unless
     a wheel or finger was already in motion; then only the tail of that same
     gesture is absorbed. A new gesture is recognised by a pause, a change of
     direction, or a clear increase in force, because momentum only fades. */
  wheel(dy, now) {
    const gap = now - this.wT, fresh = gap > 130 || dy * this.wD < 0 || abs(dy) > abs(this.wD) * 1.6 + 6; if (gap > 260) this.against = 0; this.wT = now; this.wD = dy;
    if (fresh) this.gesture(); else if (this.held && abs(dy) >= this.heldF * .8 && performance.now() - this.heldT > ZAY_CONFIG.travel.push * 1000) this.gesture();      // still pushing just as hard: they mean it
    this.inT = performance.now(); if (this.guard) { if (!fresh) return; this.guard = false; } if (this.oppose(dy)) { this.owed = dy; this.owedT = performance.now(); }
  },
  /* A gesture may leave the place it began in, but it ends in the next calm
     stretch it reaches: a fling arrives somewhere, it does not fly through. */
  gesture() { this.from = this.target; this.held = 0; },
  limit(t) {
    const A = this.from, up = t > A; for (const g of up ? this.segments : [...this.segments].reverse()) { if (g.kind !== 'rest') continue; const m = (g.t0 + g.t1) / 2; if (up ? g.t0 > A + 1e-6 && t > m : g.t1 < A - 1e-6 && t < m) return m; } return t;
  },
  oppose(dy) { const m = this.driver === 'play' ? 1 : this.driver === 'return' ? -1 : this.driver === 'warp' ? (this.anchor(Warp.to) >= Warp.from ? 1 : -1) * (Warp.dir > 0 ? 1 : 0) : 0; if (!m) return; if (dy * m > 0) { this.against = 0; return; } this.against += abs(dy); if (this.against < 20) return false; if (this.driver === 'warp') { this.against = 0; Warp.turnBack(); return false; } this.takeOver(); return true; },
  /* Taking over re-aligns the page, which can cancel the very notch that asked for
     it. If the browser has not moved shortly after, that notch is paid back. */
  repay() { if (!this.owed || performance.now() - this.owedT < 70) return; const d = this.owed; this.owed = 0; if (this.driver === 'scroll' && (window.scrollY - this.owedY) * Math.sign(d) < abs(d) * .3) window.scrollTo(0, this.owedY + d); },
  takeOver() { this.against = 0; this.driver = 'scroll'; this.guard = false; this.target = this.T; this.gesture(); this.syncScroll(); this.owedY = window.scrollY; },
  touch(kind, y) { this.inT = performance.now(); if (kind === 'start') { this.guard = false; this.touchY = y; this.against = 0; this.gesture(); this.finger = true; } else { const dy = this.touchY - y; this.touchY = y; this.oppose(dy); } },
  key(k, repeat) { if (!repeat && /^(Arrow|Page|Home|End| )/.test(k)) this.gesture(); this.inT = performance.now(); this.guard = false; if (k === 'ArrowUp' || k === 'PageUp' || k === 'Home') this.oppose(-99); else if (k === 'ArrowDown' || k === 'PageDown' || k === 'End') this.oppose(99); },
  /* Home and End mean the first and the last place there is. Too far to scrub, so travel. */
  ends(k) { const L = Registry.route(), d = k === 'End' ? L[L.length - 1] : L[0], w = this.at(this.T); if (this.driver === 'scroll' && !this.jump && abs(L.indexOf(w.main) - L.indexOf(d)) > 1) this.travel(d); },
  onScroll(F) {
    if (this.driver !== 'scroll') { if (this.driver === 'warp') this.syncScroll(); return; } const y = window.scrollY, r = this.range(); if (r < 10 || abs(y - this.last) < 1.5) return;
    if (this.guard) { this.sT = performance.now(); this.syncScroll(); return; }
    let t = this.timeAt(y / r); const direct = !this.finger && performance.now() - this.inT > 700;
    /* a script or a tool moved the page: too far to scrub, so travel */
    if (direct && !F.reduced) { const w = this.at(t).main, L = Registry.route(); if (abs(L.indexOf(w) - L.indexOf(this.at(this.T).main)) > 1) { this.travel(w); return; } }
    if (!direct) { const m = this.limit(t); if (m !== t) { if (!this.held) { this.held = 1; this.heldT = performance.now(); this.heldF = abs(this.wD); } this.target = t = m; this.syncScroll(m); if (F.reduced) this.near(t); return; } }
    F.scrollKick = clamp(F.scrollKick + (y - this.last) / window.innerHeight, -1.4, 1.4); this.last = y;
    if (F.reduced) { this.near(t); return; } this.target = t;
  },
  /* reduced motion: scrolling chooses a dimension, a fade takes you there */
  near(t) { const { g, k } = this.at(t), to = g.kind === 'rest' ? g.a : g.name === 'portal' ? (t > this.D * .5 ? g.b : g.a) : k > .5 ? g.b : g.a; if (to !== this.at(this.T).main && !this.jump) this.cut(to.id === 'cyber' && this.T === 0 ? this.D : this.anchor(to)); },
  arm() { const n = performance.now(); this.guard = n - max(this.wT, this.sT) < 130; this.guardT = n; this.against = 0; },      // a fling still dying down must not cancel what was just asked for
  play(goal = this.D) { if (this.driver !== 'scroll' || this.jump) return false; if (this.T >= goal) return false; this.goal = goal; this.driver = 'play'; this.arm(); return true; },
  back(goal = 0) { if (this.driver !== 'scroll' || this.jump || this.T <= goal) return false; this.goal = goal; this.driver = 'return'; this.arm(); return true; },
  cut(to, then) { if (this.jump) return; this.jump = { to, then, k: 0, done: false }; this.driver = 'jump'; },
  place(T) { this.T = this.target = T; this.syncScroll(); this.gesture(); },

  /* ---- go to a dimension ----
     Next door: its own crossing plays, forward or in reverse. Further away: one
     direct journey. Asking again on the way changes course. Returns false when
     there is nothing to do or the place does not exist for this visitor. */
  travel(d) {
    if (!d || !Registry.isOpen(d)) return false; const F = App.F, w = this.at(this.T), L = Registry.route(), i = L.indexOf(w.main), j = L.indexOf(d);
    if (F.reduced) { if (this.jump) { if (!this.jump.done) this.jump.to = this.anchor(d); return true; } if (d === w.main && w.g.kind === 'rest') return false; this.driver = 'scroll'; this.cut(this.anchor(d)); return true; }
    if (this.driver === 'jump') return false; if (this.driver === 'warp') { Warp.aim(d); return true; } if (this.driver === 'scroll' && w.main === d && (w.g.kind === 'rest' || this.T === 0)) return false;
    if ((this.driver === 'play' || this.driver === 'return') && d === this.at(this.goal).main) return true;
    const g = w.g, near = g.a === d || g.b === d || (g.kind === 'rest' && abs(i - j) === 1), to = this.anchor(d); this.driver = 'scroll';
    if (near) { this.T < to ? this.play(to) : this.back(to); return true; }
    this.driver = 'warp'; Warp.start(this.T, d); this.arm(); return true;
  },

  step(F) {
    const dt = F.dt, t0 = this.T, C = ZAY_CONFIG.travel; this.repay(); if (this.guard) { const n = performance.now(); if (n - max(this.wT, this.sT) > 140 || n - this.guardT > 1500) this.guard = false; }
    F.scrollKick *= exp(-dt * 5); F.scrollV = F.scrollKick; const calm = this.at(this.T).g.kind === 'rest' ? C.restSpeed : 1;
    if (this.driver === 'play') { this.T += dt * calm; if (this.T >= this.goal) { this.T = this.goal; this.settle(); } else this.syncScroll(); }
    else if (this.driver === 'return') { this.T -= dt * ZAY_CONFIG.portal.returnSpeed * (calm > 1 ? calm * .7 : 1); if (this.T <= this.goal) { this.T = this.goal; this.settle(); } else this.syncScroll(); }
    else if (this.driver === 'warp') Warp.step(F);
    else if (this.driver === 'jump') {
      const j = this.jump; j.k += dt / (F.reduced ? .5 : .3); const d = this.at(j.to).main; if (j.k > 1 && !j.done && !d.R && d.status !== 'failed') j.k = 1; F.veil = j.k < 1 ? smooth(0, 1, j.k) : 1 - smooth(1, 2, j.k);
      if (j.k >= 1 && !j.done && (d.R || d.status === 'failed')) { j.done = true; this.T = j.to; if (j.then) { const f = j.then; this.jump = null; this.settle(); F.veil = 0; F.veilOut = 1; f(); return; } }
      if (j.k >= 2) { this.jump = null; F.veil = 0; this.settle(); }
    } else {                                                                        // follow the page. Past the portal a very fast flick still shows the crossing: at most 7 s of it per second
      const d = this.target - this.T, m = this.T > this.D || this.target > this.D ? 7 * dt : 1e9; this.T = abs(d) < .003 ? this.target : this.T + clamp(d * (1 - exp(-dt * 7)), -m, m);
    }
    if (F.veilOut > 0) { F.veilOut = max(0, F.veilOut - dt * 3.4); F.veil = max(F.veil, F.veilOut); }
    this.vel = dt > 0 ? (this.T - t0) / dt : 0; this.peak = max(this.peak, this.T);
  },
  settle() { this.driver = 'scroll'; this.target = this.T; this.gesture(); this.arm(); this.syncScroll(); }
};

/* Everything the renderers need to know about the portal at time T */
function portalAt(T, V, out) {
  const p = out;
  p.silence = smooth(0, .36, T) * (1 - smooth(1.1, 1.36, T));
  p.crack = clamp((T - .4) / .8);
  p.crackLight = pow(p.crack, 1.6) * (1 - smooth(1.35, 2.3, T) * .8) + exp(-pow((T - 1.3) / .16, 2)) * .55; if (T <= .4) p.crackLight = 0;
  p.sing = smooth(1.95, 2.95, T);
  const a = V.M * .46 * smooth(1.85, 3.12, T); p.fall = a * a * a;                                       // k in the infall law, as a radius cubed
  p.fallRate = smooth(1.85, 2.3, T) * (1 - smooth(2.95, 3.3, T)); p.swirl = p.sing * (1 + .3 * smooth(2.8, 3.4, T));
  p.light = p.crackLight * .5 * (1 - p.sing) + exp(-pow((T - 1.75) / .35, 2)) * .3 + p.sing * (.62 + .38 * smooth(2.6, 3.1, T));      // one light level for clouds, rocks and fragments
  p.ringR = T > 2.42 && T < 3.3 ? (T - 2.42) * 1150 * V.u + 10 : 0; p.ring = p.ringR ? .42 * smooth(2.42, 2.52, T) * exp(-(T - 2.42) * 2) : 0;   // the horizon closing sends a second, weaker front
  p.zoom = T > 3.05 ? min(90, exp(pow(T - 3.05, 1.7) * 5.2)) : 1;
  p.Rp = V.M * .158 * p.sing * (1 + .12 * sin(p.sing * Math.PI)) * p.zoom;
  p.einstein = min(p.Rp * 1.2, V.D) * ZAY_CONFIG.intensity.lensing * (T < 3.8 ? 1 : 0);
  p.ragged = 1 + .7 * smooth(2.8, 3.4, T);
  p.shock = T > 1.2 ? exp(-(T - 1.2) * 1.5) : 0; p.shockR = T > 1.2 && T < 2.9 ? (T - 1.2) * 1250 * V.u + 20 : 0;
  p.travel = pow(max(0, T - 2.5), 2.1) * 1.05; p.speed = smooth(3.08, 3.9, T) * (1 - smooth(4.45, 5.25, T));
  p.tunnel = smooth(2.55, 3.3, T); p.twist = 1 - .8 * smooth(3.6, 4.7, T); p.core = smooth(3.45, 4.15, T) * (1 - smooth(4.5, 5, T));
  p.exitR = T > 4.05 ? V.D * .62 * pow((T - 4.05) / .85, 2.5) : 0;
  p.swayX = sin(T * 2.1) * 60 * V.u; p.swayY = cos(T * 1.7) * 34 * V.u;
  p.shake = (smooth(.45, 1.15, T) * (1 - smooth(1.15, 1.3, T)) * 1.6 + (T > 1.2 ? exp(-(T - 1.2) * 3.4) * 7 : 0) + p.speed * 2.6) * ZAY_CONFIG.intensity.shake;
  return p;
}

/* ================================== 21  INTERFACE + ACCESSIBILITY ======== */
/* The instrument on the right: one orbit seen from the side. Each dimension is a
   small engraved sign on it, and the visitor is the bead of light that travels
   along. Real buttons in a real list, so keyboards and screen readers get the
   same thing. A dimension that is locked has no element here at all. */
const Orbit = {
  signs: {
    origin: '<circle r="6.4"/><path d="M6.4-9V6.4"/>', cyber: '<path d="M-7-3V-7H-3M7 3V7H3"/><path d="M-3 2.4H3.6M-3-1.6H1"/>', anime: '<path d="M0-9 1.9-1.9 9 0 1.9 1.9 0 9-1.9 1.9-9 0-1.9-1.9Z"/>',
    fallen: '<path d="M-5.6 8V-1.4Q-5.4-5.4 0-9 5.4-5.4 5.6-1.4V8"/><path d="M0 8V1"/>', fractured: '<path d="M-1.6-8.6 7.4-3.4 1.2.6Z"/><path d="M-3.4-6-.8 2.4 5.8 2.2 1.4 8.4-7.6 3.8Z"/>', soul: '<path d="M3.4-7.4A8 8 0 1 0 3.4 7.4 10.4 10.4 0 0 1 3.4-7.4Z"/>', forbidden: '<path d="M0-9Q4.6 0 0 9-4.6 0 0-9Z"/>'
  },
  init(App) {
    this.App = App; this.el = document.getElementById('orbit'); this.list = document.getElementById('orbitList'); this.svg = document.getElementById('orbitArc'); this.path = document.getElementById('orbitPath'); this.lit = document.getElementById('orbitLit'); this.bead = document.getElementById('orbitBead');
    /* touch: the first tap opens the names, the second one travels */
    this.el.addEventListener('pointerdown', e => { this.touchOpen = e.pointerType === 'touch' && !this.open; if (this.touchOpen) this.show(true); });
    window.addEventListener('pointerdown', e => { if (this.open && !this.el.contains(e.target)) this.show(false); }, { passive: true });
    this.build();
  },
  show(v) { this.open = v; this.el.classList.toggle('open', v); clearTimeout(this.tm); if (v) this.tm = setTimeout(() => this.show(false), 6000); },
  build() {
    const R = Registry.route(), focus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.dim : null; this.list.textContent = ''; this.nodes = R.map((d, i) => {
      const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.dataset.dim = d.id; b.setAttribute('aria-label', i ? `Travel to ${d.name}` : 'Return to The Origin'); b.style.setProperty('--own', d.accent);
      b.innerHTML = `<svg viewBox="-12 -12 24 24" aria-hidden="true">${this.signs[d.id] || '<circle r="5"/>'}</svg><span aria-hidden="true"></span>`; b.lastChild.textContent = d.name; b.addEventListener('click', () => { if (this.touchOpen) { this.touchOpen = false; return; } this.show(false); this.App.travel(d.id); }); li.append(b); this.list.append(li); return { d, li, b };
    });
    this.size(); if (focus) { const n = this.nodes.find(x => x.d.id === focus); if (n) n.b.focus({ preventScroll: true }); }
  },
  /* the signs sit on a shallow arc that bulges toward the picture */
  size() {
    const V = this.App.F.V, n = this.nodes.length, gap = clamp((V.H - 150) / max(1, n - 1), 25, V.H < 420 ? 30 : V.W < 520 ? 46 : clamp(V.H * .056, 46, 74)), h = gap * (n - 1), bow = min(26, h * .1), pt = u => [-bow * (1 - pow(u * 2 - 1, 2)), u * h]; this.h = h; this.pt = pt; this.el.style.height = h + 'px'; const pad = clamp(min(V.W, V.H) * .05, 18, 54); this.el.style.top = max((V.H - h) * .5, pad + 44 + gap * .5) + 'px'; /* never under Settings */ this.el.style.setProperty('--gap', gap + 'px');
    this.nodes.forEach((x, i) => { const [a, b] = pt(n > 1 ? i / (n - 1) : 0); x.li.style.transform = `translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`; }); let D = ''; for (let i = 0; i <= 48; i++) { const [a, b] = pt(i / 48); D += (i ? 'L' : 'M') + a.toFixed(2) + ' ' + b.toFixed(2); } this.path.setAttribute('d', D); this.lit.setAttribute('d', D); this.prev = -1;
  },
  step(F) {
    const T = Timeline, J = T.T, c = (el, k, v) => { if (el['_' + k] !== v) { el['_' + k] = v; el.classList.toggle(k, v); } }, on = (J > 5.2 || Warp.on) && T.driver !== 'jump', moving = Warp.on || F.crossing || (T.driver !== 'scroll'); if (this.on !== on) { this.on = on; this.el.classList.toggle('on', on); this.el.inert = !on; if (!on) this.show(false); } c(this.el, 'quiet', moving && !this.open); if (!on) return;
    /* position in dimensions: 2.4 is 40 % of the way from the second to the third */
    const n = this.nodes.length, ix = d => this.nodes.findIndex(x => x.d === d); let u; if (Warp.on) { const a = ix(Warp.fromD), k = smooth(.05, .9, Warp.k); u = lerp(a, ix(Warp.to), k); if (this.u !== undefined && abs(u - this.u) > .02) u = approach(this.u, u, 9, F.dt); } else { const w = T.at(J), g = w.g; u = g.kind === 'rest' ? ix(g.a) : ix(g.a) + w.k; if (this.u !== undefined && abs(u - this.u) > .02) u = approach(this.u, u, 12, F.dt); }
    this.u = u; const v = round(u * 400); if (v !== this.prev) { this.prev = v; const f = n > 1 ? u / (n - 1) : 0, [a, b] = this.pt(f); this.bead.style.transform = `translate(${a.toFixed(2)}px,${b.toFixed(2)}px)`; this.lit.style.strokeDashoffset = (1 - f).toFixed(4); }
    const cur = Warp.on ? Warp.to : T.driver === 'play' || T.driver === 'return' ? T.at(T.goal).main : T.at(J).main; if (cur !== this.cur || this.nodes.cur !== cur) { this.cur = this.nodes.cur = cur; for (const x of this.nodes) { const me = x.d === cur; me ? x.b.setAttribute('aria-current', 'location') : x.b.removeAttribute('aria-current'); } }
  }
};

const UI = {
  init(App) {
    const $ = id => document.getElementById(id); this.App = App; Object.assign(this, { stage: $('stage'), gate: $('gate'), invite: $('invite'), fill: $('fallFill'), arrival: $('arrival'), arrName: $('arrName'), skip: $('btnSkip'), set: $('settings'), panel: $('settingsPanel'), toggle: $('btnSettings'), read: $('readout'), loader: $('loader'), ltext: $('loaderText'), runway: $('runway'), arrNo: $('arrNo'), arrLine: $('arrLine'), next: $('btnNext'), replay: $('btnReplay'), say: $('announce'), moon: $('moon'), who: $('btnWho'), profile: $('profile'), hush: $('whisper'), player: $('player'), plays: [$('btnPlay'), $('btnSound')], volume: $('volume'), muteB: $('btnMute'), wave: $('wave'), waveLit: $('waveLit') });
    $('inviteText').textContent = Compat.fine ? ZAY_CONFIG.text.invite : ZAY_CONFIG.text.inviteTouch;
    [...this.arrName.parentElement.children].forEach(n => n.setAttribute('aria-hidden', 'true'));
    this.gate.addEventListener('click', () => App.enter());
    addEventListener('click', e => { if (!App.F.intro.done && !(e.target.closest && e.target.closest('button, .settings'))) this.eager = true; });     // a click during the opening is kept, not lost
    this.gate.addEventListener('focus', () => { App.F.focus = this.gate.matches(':focus-visible'); }); this.gate.addEventListener('blur', () => { App.F.focus = false; });
    $('btnReturn').addEventListener('click', () => App.goBack()); this.replay.addEventListener('click', () => App.replay()); this.next.addEventListener('click', () => App.onward()); Orbit.init(App); this.skip.addEventListener('click', () => App.skip());
    this.toggle.addEventListener('click', () => this.openPanel(this.panel.hidden));
    this.panel.addEventListener('submit', e => e.preventDefault());
    this.extras(); this.group('quality', [['auto', 'Auto'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['ultra', 'Ultra']], App.opt.quality, v => App.setQuality(v));
    this.group('mode', [['auto', 'Auto'], ['full', 'Full'], ['compat', 'Compatible'], ['atmos', 'Atmosphere']], App.opt.mode, v => App.setMode(v, true));
    this.group('motion', [['auto', 'Follow system'], ['full', 'Full'], ['reduced', 'Reduced']], App.opt.motion, v => App.setMotion(v));
  },
  group(name, items, value, fn) {
    const box = document.querySelector(`[data-group=${name}]`); box.textContent = '';
    for (const [v, t] of items) { const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span'); i.type = 'radio'; i.name = name; i.value = v; i.checked = v === value; s.textContent = t; i.addEventListener('change', () => { if (i.checked) fn(v); }); l.append(i, s); box.append(l); }
  },
  openPanel(v) { this.panel.hidden = !v; this.toggle.setAttribute('aria-expanded', String(v)); this.toggle.textContent = v ? 'Close' : 'Settings'; if (v) { this.readout(); const c = this.panel.querySelector('input:checked'); if (c && this.App.keys) c.focus(); } },
  readout() { const V = this.App.F.V; if (this.panel.hidden) return; this.read.textContent = `Drawing at ${Quality.tier}, ${V.W} × ${V.H} at ${V.dpr.toFixed(2)}x, about ${round(1000 / Quality.ema)} frames a second.`; },
  progress(p) { const v = round(p * 100); this.loader.style.setProperty('--p', p.toFixed(4)); this.loader.setAttribute('aria-valuenow', v); this.ltext.textContent = `${ZAY_CONFIG.text.loading} ${v}%`; },
  /* ---- profile, music, whispers, the moon ---- */
  extras() {
    const $ = id => document.getElementById(id), C = ZAY_CONFIG, App = this.App, F = App.F; Sound.init(); this.who.textContent = C.profile.open; $('trackName').textContent = C.music.title; this.plays.forEach(b => b.addEventListener('click', () => Sound.toggle())); this.muteB.addEventListener('click', () => Sound.mute()); this.volume.addEventListener('input', () => Sound.setVolume(this.volume.value / 100));
    /* the hairline of the player is the piece itself, drawn from its loudness */
    const e = Sound.env, n = 120; let D = ''; for (let i = 0; i <= n; i++) { const v = e.length ? e[min(e.length - 1, round(i / n * (e.length - 1)))] : .3, y = 12 - (i % 2 ? 1 : -1) * (1 + v * 9) * sin(i / n * Math.PI); D += (i ? 'L' : 'M') + (i / n * 240).toFixed(1) + ' ' + y.toFixed(1); } this.wave.setAttribute('d', D); this.waveLit.setAttribute('d', D); this.sound();
    this.who.addEventListener('click', () => this.openProfile(true)); $('btnClose').addEventListener('click', () => this.openProfile(false)); this.profile.addEventListener('click', e => { if (e.target === this.profile) this.openProfile(false); });
    const key = v => e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); F.moonKey = v; } }; this.moon.addEventListener('keydown', key(true)); this.moon.addEventListener('keyup', key(false)); this.moon.addEventListener('blur', () => { F.moonKey = false; }); this.moon.addEventListener('contextmenu', e => e.preventDefault()); this.moon.addEventListener('touchmove', e => { if (Eclipse.k > .06 && e.cancelable) e.preventDefault(); }, { passive: false });
    this.stage.addEventListener('contextmenu', e => { if (!Compat.fine) e.preventDefault(); });
  },
  openProfile(v) {
    if (this.profile.hidden !== v) return; clearTimeout(this.pt); if (v) { const all = Registry.list.filter(d => !d.unlock && d.id !== 'origin'), seen = all.filter(d => Registry.visited.has(d.id)).length, dl = document.getElementById('profileLines'), P = ZAY_CONFIG.profile; dl.textContent = ''; P.lines.forEach(([a, b], i) => { const w = document.createElement('div'), t = document.createElement('dt'), x = document.createElement('dd'); w.style.setProperty('--i', i); t.textContent = a; x.textContent = b.replace('{seen}', seen).replace('{all}', all.length); w.append(t, x); dl.append(w); }); document.getElementById('profileEnd').textContent = Eclipse.ready() ? ZAY_CONFIG.secret.hint : P.end; this.profile.hidden = false; void this.profile.offsetWidth; this.profile.classList.add('on'); document.getElementById('btnClose').focus({ preventScroll: true }); }
    else { this.profile.classList.remove('on'); this.profile.hidden = true; if (this.App.keys) this.who.focus({ preventScroll: true }); }
    this.arrival.classList.toggle('aside', v);
  },
  whisper(t) { this.hush.textContent = t; this.hush.classList.add('on'); clearTimeout(this.wt); this.wt = setTimeout(() => this.hush.classList.remove('on'), 3600); },
  sound() {
    const on = Sound.on, broken = Sound.broken; for (const b of this.plays) { b.classList.toggle('playing', on); b.setAttribute('aria-label', on ? 'Pause music' : 'Play music'); } document.getElementById('soundText').textContent = broken ? 'No music file' : on ? 'Music on' : 'Music'; this.player.classList.toggle('playing', on); this.muteB.classList.toggle('off', Sound.muted || !Sound.vol); this.muteB.setAttribute('aria-pressed', String(Sound.muted)); this.muteB.setAttribute('aria-label', Sound.muted ? 'Unmute' : 'Mute'); const v = round((Sound.muted ? 0 : Sound.vol) * 100); if (+this.volume.value !== v) this.volume.value = v; this.volume.style.setProperty('--v', v + '%'); this.volume.hidden = !!Sound.fixed; document.getElementById('trackName').textContent = broken ? 'The music file is missing' : ZAY_CONFIG.music.title;
  },
  /* lines that take turns under the title */
  verses(F, d, on) {
    if (!on || !d.quotes || F.reduced && this.qd === d) { if (!on) this.qd = null; return; } if (this.qd !== d) { this.qd = d; this.qi = 0; this.qt = F.t; return; } if (F.t - this.qt < 9) return; const L = d.id === 'soul' && Eclipse.ready() && !Registry.isOpen(Registry.by.forbidden) ? [ZAY_CONFIG.secret.hint, ...d.quotes] : d.quotes; this.qt = F.t; this.qi = (this.qi + 1) % L.length; const s = L[this.qi]; this.arrLine.classList.add('turn'); setTimeout(() => { if (this.qd === d) this.arrLine.textContent = s; this.arrLine.classList.remove('turn'); }, 700);
  },
  soul(F, d, on) {
    const gone = Eclipse.t >= 0 && !Eclipse.done; if (gone !== !!this.gone) { this.gone = gone; this.arrival.classList.toggle('aside', gone); }                                                                  // what exists only beside the lake
    const R = d.R, m = on && d.id === 'soul' && R && R.moonAt; if (this.moonOn !== !!m) { this.moonOn = !!m; this.moon.hidden = !m; if (!m) { F.moonKey = false; this.openProfile(false); } } if (m) { const s = `translate(${(m[0] - m[2]).toFixed(0)}px,${(m[1] - m[2]).toFixed(0)}px)`; if (s !== this.ms) { this.ms = s; this.moon.style.transform = s; this.moon.style.width = this.moon.style.height = round(m[2] * 2) + 'px'; } } if (Sound.el && (this.wk = (this.wk || 0) + 1) % 6 === 0) this.waveLit.style.strokeDashoffset = (1 - Sound.part()).toFixed(4);
  },
  /* title, sentence and controls of the dimension the visitor is in */
  dress(d) {
    if (this.dim === d) return; this.dim = d; const L = Registry.route(), i = L.indexOf(d), box = this.arrName.parentElement; this.arrNo.textContent = d.no; this.arrName.textContent = d.name; this.arrLine.textContent = d.line; this.arrLine.classList.remove('turn'); this.qd = null; this.who.hidden = this.player.hidden = d.id !== 'soul'; box.setAttribute('aria-label', `Dimension ${d.no}, ${d.name}`);
    document.documentElement.dataset.dim = d.id; const s = document.documentElement.style; s.setProperty('--ink', d.ink); s.setProperty('--chars', d.name.length); this.replay.hidden = d.id !== 'cyber'; this.next.hidden = i >= L.length - 1;
  },
  /* the name of the place decodes out of noise */
  decode(show, d) {
    const key = show ? d.id : ''; if (key === this.shown) return; this.shown = key; clearInterval(this.tm); clearTimeout(this.hd); if (!show) { this.arrival.classList.remove('on'); this.hd = setTimeout(() => { if (!this.shown) this.arrival.hidden = true; }, 400); return; }
    this.dress(d); const full = d.name; this.arrival.hidden = false; this.arrival.classList.remove('on'); void this.arrival.offsetWidth; this.arrival.classList.add('on'); this.say.textContent = `Dimension ${d.no}, ${d.name}. ${d.alt}`; if (this.App.F.reduced) { this.arrName.textContent = full; return; }
    const set = d.id === 'cyber' ? 'ZAYXKHNVLITEMRF' : d.id === 'soul' ? 'zayoeunsli' : 'zayxkhnvlitemrf', t0 = performance.now(), step = min(.055, .9 / full.length); this.tm = setInterval(() => { const t = (performance.now() - t0) / 1000; let s = '', done = true; for (let i = 0; i < full.length; i++) { const at = .12 + i * step; if (full[i] === ' ' || t > at + .3) s += full[i]; else { done = false; s += t > at - .1 ? set[Math.random() * set.length | 0] : '\u2007'; } } this.arrName.textContent = s; if (done) clearInterval(this.tm); }, 42);
  },
  step(F) {
    const T = F.T, d = Timeline.driver, ready = F.intro.done;
    const c = (el, k, v) => { if (el['_' + k] !== v) { el['_' + k] = v; el.classList.toggle(k, v); } };
    c(this.invite, 'on', ready && T < .06 && !Warp.on); c(this.invite, 'gone', T >= .06 || Warp.on); c(this.invite, 'near', F.energy > .35); this.fill.style.transform = `scaleY(${clamp(T / 1.2).toFixed(3)})`;
    if (ready && this.eager) { this.eager = false; if (T < .02 && d === 'scroll') this.App.enter(); }
    const gateOn = T < .02 && d === 'scroll' && !!ready; if (this.gateOn !== gateOn) { this.gateOn = gateOn; this.gate.style.pointerEvents = gateOn ? '' : 'none'; this.gate.tabIndex = gateOn ? 0 : -1; if (!gateOn && document.activeElement === this.gate) this.gate.blur(); }
    const J = Timeline.T, far = J > Timeline.D, sk = d === 'play' && (far || T < 5) && Timeline.goal - J > .5 || d === 'return' && J - Timeline.goal > .5; if (this.skip.hidden === sk) { this.skip.hidden = !sk; if (sk && this.App.keys) this.skip.focus({ preventScroll: true }); }
    c(this.set, 'on', !!ready && (T < .02 || T > 5.3) && d === 'scroll' && !F.crossing); if ((T > .1 && T < 5.3 || d === 'warp' || F.crossing) && !this.panel.hidden) this.openPanel(false);
    /* The title belongs to the calm stretch. It leaves as soon as the crossing begins. */
    const w = Timeline.at(J), arrived = d !== 'warp' && (w.g.kind === 'rest' ? d !== 'return' || w.g.a === Timeline.at(Timeline.goal).main : T > 5.12 && T < 5.6 && !far && d !== 'return'), who = w.g.kind === 'rest' ? w.g.a : w.g.b; this.decode(arrived, who); this.verses(F, who, arrived); this.soul(F, who, arrived);
    if (arrived && !this.focused && this.App.keys && d === 'scroll') { this.focused = true; if (document.activeElement === document.body || !document.activeElement) document.getElementById('btnReturn').focus({ preventScroll: true }); } if (!arrived) { this.focused = false; if (this.arrival.contains(document.activeElement)) document.activeElement.blur(); }
    Orbit.step(F);
  }
};

/* ================================================= 22  APPLICATION ======= */
const App = {
  state: 'INITIALIZING', mode: 'full', ui: UI, hoverEl: null, keys: false, seen: false, errors: 0, raf: 0, alive: false,
  opt: { quality: 'auto', mode: 'auto', motion: 'auto' },
  count: 0,
  F: { t: 0, dt: 0, T: 0, main: null, crossing: false, dolly: 0, tint: null, V: { W: 1, H: 1, dpr: 1 }, P: {}, cx: 0, cy: 0, px: 0, py: 0, energy: 0, energyLag: 0, focus: false, veil: 0, veilOut: 0, streak: 0, bend: 0, scrollKick: 0, scrollV: 0, discClock: 0, reduced: false,
    wave: { r: 0, a: 0, g: 0 }, plane: {}, intro: { t: 0, space: 0, disc: 0, name: 0, key: 0, done: false }, mouse: { x: -999, y: -999, vx: 0, vy: 0, speed: 0, in: false, down: false, lx: 0, ly: 0 } },

  setState(s) { if (s !== this.state && STATES.includes(s)) { this.state = s; document.documentElement.dataset.state = s.toLowerCase(); } },

  async start() {
    const root = document.documentElement, ps = new URLSearchParams(location.search);
    Compat.test();
    for (const k of ['quality', 'mode', 'motion']) this.opt[k] = ps.get(k) || Compat.load(k) || 'auto';
    if (!ZAY_CONFIG.quality[this.opt.quality]) this.opt.quality = 'auto'; if (!['full', 'compat', 'atmos'].includes(this.opt.mode)) this.opt.mode = 'auto'; if (!['full', 'reduced'].includes(this.opt.motion)) this.opt.motion = 'auto'; if (ps.get('presentation') === 'on') ZAY_CONFIG.presentation.enabled = true;
    this.F.main = Registry.by.origin; Timeline.layout(); Registry.onOpen = () => this.reroute();
    if (!Compat.canvas) { this.setState('FALLBACK'); root.dataset.mode = 'atmos'; return; }
    root.dataset.mode = 'full'; this.applyMotion(); Quality.choice = this.opt.quality; try { history.scrollRestoration = 'manual'; } catch (e) { /* not available in some frames */ } window.scrollTo(0, 0);
    this.cv = document.getElementById('view'); const g = this.g = this.cv.getContext('2d', { alpha: false }), raw = g.setTransform.bind(g), V = this.F.V;
    g.setTransform = (a, b, c, d, e, f) => raw(a * V.dpr, b * V.dpr, c * V.dpr, d * V.dpr, e * V.dpr, f * V.dpr);                  // all drawing code speaks CSS pixels
    Cursor.init(); UI.init(this); UI.stage.hidden = false; UI.loader.hidden = false; this.measure();
    this.setState('LOADING'); Assets.onProgress = p => UI.progress(p);
    Assets.expect(48 + 3 + 6 + 32 + 10 + 3 * (3 + 3 + LIGHTS + 2) + 6 + 2 + 4 + 5);
    try {
      const art = ZAY_CONFIG.artwork;
      const fonts = Assets.fonts().then(() => Assets.tick(2)), pics = Promise.all(Object.keys(art).map(k => Assets.image(k, art[k].src))).then(() => Assets.tick(4)); await pics;
      await Backdrop.build(); Quality.pick(Backdrop.score, V.W * V.H * min(devicePixelRatio || 1, 2) ** 2); if (this.opt.mode === 'compat') Quality.set('low'); this.measure();
      await Field.textures(); await Debris.build(); await Type.build(this.reliefScale()); await City.build(); await fonts;
      const cy = Registry.by.cyber; cy.R = { scale: 1, art: [] }; cy.status = 'stale'; City.live = true; cy.shown = 1; cy.times = 1; this.rebuild(1); Assets.tick(5); Assets.onProgress = null;
    } catch (e) { this.fail(e, true); return; }
    this.listen(); this.alive = true; this.setState('ORIGIN'); UI.progress(1); UI.loader.classList.add('done'); setTimeout(() => { UI.loader.hidden = true; }, 1200);
    if (this.opt.mode === 'atmos') this.setMode('atmos'); Cursor.enable(this.opt.mode !== 'compat' && this.opt.mode !== 'atmos'); this.runway(); this.prev = performance.now(); this.raf = requestAnimationFrame(n => this.frame(n));
  },

  reliefScale() { const q = Quality.q, V = this.F.V; return clamp(V.S * V.dpr, .45, q.relief); },
  applyMotion() { this.F.reduced = this.opt.motion === 'reduced' || (this.opt.motion === 'auto' && Compat.reduced); document.documentElement.dataset.motion = this.F.reduced ? 'reduced' : 'full'; },
  runway() { const h = this.mode === 'atmos' ? 0 : Timeline.screens() * (this.F.reduced ? .5 : 1); UI.runway.style.height = `calc(100vh + ${round(h * this.F.V.H)}px)`; Timeline.syncScroll(); },

  /* Layout comes from the frame we are given, never from the monitor. */
  measure() {
    const V = this.F.V, W = max(200, UI.stage.clientWidth || window.innerWidth), H = max(160, UI.stage.clientHeight || window.innerHeight), q = Quality.q || ZAY_CONFIG.quality.medium;
    Object.assign(V, { W, H, D: hypot(W, H), M: sqrt(W * H) * .8, u: clamp(sqrt(W * H) / 1440, .55, 1.7), foc: max(W, H) * .95, dpr: min(window.devicePixelRatio || 1, q.dpr) });
    const nw = min(W * (W < H ? .86 : .54), H * 1.03); V.S = nw / NAME.w; V.ex = W * .5; V.ey = H * .45; V.nx = V.ex - NAME.cx * V.S; V.ny = V.ey - NAME.cy * V.S;
    const s = document.documentElement.style; s.setProperty('--nw', nw + 'px'); s.setProperty('--nx', V.nx + 'px'); s.setProperty('--ny', V.ny + 'px');
  },
  rebuild(seed) {
    const V = this.F.V, q = Quality.q; this.measure(); this.cv.width = round(V.W * V.dpr); this.cv.height = round(V.H * V.dpr); this.cv.style.width = V.W + 'px'; this.cv.style.height = V.H + 'px';
    Backdrop.size(V, q); Disc.build(q); Dust.build(q, V); Debris.size(q); Field.size(V, q); Portal.build(q); NameView.size(V); Post.size(V, q); Lifecycle.refit(V, q, this.needed()); if (Orbit.nodes) Orbit.size();
    if (seed || Fracture.want !== q.shards) { Fracture.want = q.shards; Fracture.build(q.shards, this.seed = (this.seed || 6) + 1); if (Timeline.T > 0) this.impact(true); }
  },
  async refit() {                                                                 // quality or size changed enough to need new metal
    if (this.refitting) return; this.refitting = true;
    try { const s = this.reliefScale(); if (abs(s / Type.scale - 1) > .22) { const L = Type.letters, sc = Type.scale; try { await Type.build(s); } catch (e) { Type.letters = L; Type.scale = sc; } Fracture.want = 0; } this.rebuild(); UI.readout(); } finally { this.refitting = false; }
  },

  setQuality(v) { this.opt.quality = v; Compat.save('quality', v); Quality.choice = v; Quality.dropped = false; if (v !== 'auto') Quality.set(v); if (this.mode !== 'atmos') this.refit(); },
  setMotion(v) { this.opt.motion = v; Compat.save('motion', v); this.applyMotion(); this.runway(); },
  setMode(v, save) {
    if (save) { this.opt.mode = v; Compat.save('mode', v); } this.mode = v === 'atmos' ? 'atmos' : v === 'compat' ? 'compat' : 'full'; document.documentElement.dataset.mode = this.mode;
    UI.gate.style.visibility = UI.invite.style.visibility = this.mode === 'atmos' ? 'hidden' : ''; this.cv.style.visibility = this.mode === 'atmos' ? 'hidden' : '';
    if (this.mode === 'atmos') { Timeline.T = Timeline.target = 0; Timeline.jump = null; Timeline.driver = 'scroll'; Warp.on = false; this.F.veil = 0; }
    Cursor.enable(this.mode === 'full'); if (v === 'compat') { Quality.choice = 'low'; Quality.set('low'); this.refit(); } else if (save && v !== 'atmos') { Quality.choice = this.opt.quality; if (this.opt.quality !== 'auto') Quality.set(this.opt.quality); else if (Quality.tier === 'low') Quality.set('medium'); this.refit(); }
    if (this.alive) this.runway();
  },

  /* ---- actions ---- */
  impact(again) { const F = this.F, m = F.mouse, inName = !again && Timeline.T < 1.3 && m.in && Type.mask(F.nameX, F.nameY); inName ? Fracture.propagate(F.nameX, F.nameY) : Fracture.propagate(NAME.cx + 40, NAME.cy + 105); },
  enter() { if (Timeline.T > .02 || !this.F.intro.done) return; if (this.F.reduced) { if (Timeline.driver === 'scroll') Timeline.cut(Timeline.D); return; } Timeline.play(); },
  /* From Cyber Reality the name rebuilds itself, as before. From anywhere else it is one direct journey. */
  goBack() { if (this.F.reduced) { if (Timeline.driver === 'scroll') Timeline.cut(0); return; } if (Timeline.at(Timeline.T).need.includes(Registry.by.cyber) && !Warp.on) Timeline.back(); else Timeline.travel(Registry.by.origin); },
  travel(id) { return this.mode === 'atmos' || !this.F.intro.done ? false : Timeline.travel(Registry.by[id]); },
  onward() { const L = Registry.route(), d = L[L.indexOf(Timeline.at(Timeline.T).main) + 1]; if (d) this.travel(d.id); },
  landed(d) { if (d.id !== 'soul') Eclipse.rest(); if (d.id === 'origin') { this.struck = true; Timeline.peak = 2; } },
  /* a dimension was unlocked: the way there exists from now on */
  reroute() { Timeline.layout(); Orbit.build(); UI.dim = null; this.runway(); if (UI.shown) UI.dress(Timeline.at(Timeline.T).main); },
  needed() { if (Warp.on) return Warp.need(); const n = Timeline.at(Timeline.T).need.slice(); if (Timeline.jump) n.push(Timeline.at(Timeline.jump.to).main); return [...new Set(n)]; },
  replay() { if (Timeline.driver !== 'scroll') return; if (this.F.reduced) { Timeline.cut(0, () => Timeline.cut(Timeline.D)); return; } Timeline.cut(0, () => { this.reseed(); Timeline.goal = Timeline.D; Timeline.driver = 'play'; }); },
  skip() { const d = Timeline.driver; if (d === 'play' || d === 'return') Timeline.cut(Timeline.goal); else if (d === 'warp') Warp.rush = 3; },
  reseed() { clearTimeout(this.rs); Fracture.build(Quality.q.shards, ++this.seed); Timeline.peak = 0; this.struck = false; },

  /* ---- input ---- */
  listen() {
    const F = this.F, m = F.mouse, on = (t, e, f, o) => t.addEventListener(e, f, o || { passive: true }), wake = () => { this.seen = true; };
    const move = e => { if (e.pointerType === 'touch' && !m.down) return; m.x = e.clientX; m.y = e.clientY; if (!m.in) { m.lx = m.x; m.ly = m.y; Cursor.rx = m.x; Cursor.ry = m.y; } m.in = true; if (e.pointerType !== 'touch') this.hoverEl = e.target.closest ? e.target.closest('button,label') : null; };
    on(window, 'pointermove', e => { wake(); this.keys = false; move(e); }); on(window, 'pointerdown', e => { wake(); this.keys = false; m.down = true; move(e); });
    const free = e => !e.target.closest || !e.target.closest('button,label,form,nav');
    on(window, 'click', e => { if (Timeline.driver === 'scroll' && !F.crossing && Timeline.T >= Timeline.D && UI.profile.hidden && free(e)) { const d = F.main, T = { x: e.clientX, y: e.clientY, t: F.t, s: Math.random() }; d.taps.push(T); if (d.taps.length > 6) d.taps.shift(); if (d.tap) d.tap(F, T); } });
    const up = e => { m.down = false; if (e.pointerType === 'touch') m.in = false; }; on(window, 'pointerup', up); on(window, 'pointercancel', up);
    on(document.documentElement, 'pointerleave', () => { m.in = false; m.down = false; }); on(window, 'blur', () => { m.down = false; });
    on(window, 'scroll', () => { if (Timeline.driver === 'scroll' && !Timeline.guard && abs(window.scrollY - Timeline.last) > 2) wake(); Timeline.onScroll(F); });
    on(window, 'wheel', e => { wake(); if (e.ctrlKey) return; Timeline.wheel(e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1), e.timeStamp || performance.now()); });
    on(window, 'touchstart', e => { wake(); if (e.touches[0]) Timeline.touch('start', e.touches[0].clientY); }); on(window, 'touchend', () => { Timeline.inT = performance.now(); }); on(window, 'touchmove', e => { if (e.touches[0]) Timeline.touch('move', e.touches[0].clientY); });
    on(window, 'keydown', e => { wake(); Timeline.key(e.key, e.repeat); if ((e.key === 'Home' || e.key === 'End') && F.intro.done && this.mode !== 'atmos' && !(e.target.matches && e.target.matches('input'))) Timeline.ends(e.key); if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') this.keys = true; if (e.key === 'Escape') { if (!UI.profile.hidden) UI.openProfile(false); else if (!UI.panel.hidden) { UI.openPanel(false); UI.toggle.focus(); } else this.skip(); } });
    on(document, 'visibilitychange', () => { cancelAnimationFrame(this.raf); if (!document.hidden && this.alive) { this.prev = performance.now(); this.raf = requestAnimationFrame(n => this.frame(n)); } });
    let tm = 0; const resize = () => { clearTimeout(tm); tm = setTimeout(() => { const W = UI.stage.clientWidth, H = UI.stage.clientHeight, V = F.V; if (W === V.W && (H === V.H || (!Compat.fine && abs(H - V.H) < 130))) return; this.refit().then(() => this.runway()); }, 120); };      // a phone's address bar sliding away is not a resize
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(UI.stage); else on(window, 'resize', resize);
    try { matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change', e => { Compat.reduced = e.matches; this.applyMotion(); this.runway(); }); } catch (e) { /* older browsers keep the first answer */ }
  },

  /* Presentation mode only. Any sign of a visitor ends it for good. */
  present(dt) {
    const c = ZAY_CONFIG.presentation; if (!c.enabled || this.seen || this.F.reduced || !this.F.intro.done) return; this.wait = (this.wait || 0) + dt; if (Timeline.driver !== 'scroll') { this.wait = 0; return; }
    if (Timeline.T === 0 && this.wait > c.after) { this.wait = 0; Timeline.play(); } else if (Timeline.T >= Timeline.D && Timeline.T < Timeline.D + 1 && this.wait > c.hold) { this.wait = 0; Timeline.back(); }
  },

  /* ---- one frame ---- */
  frame(now) {
    this.raf = requestAnimationFrame(n => this.frame(n)); if (this.mode === 'atmos') { this.prev = now; return; }
    const F = this.F, V = F.V, real = clamp((now - this.prev) / 1000, 0, .1); this.prev = now; const s0 = performance.now();
    try { this.update(real); this.render(); this.errors = 0; } catch (e) { if (++this.errors > 4) this.fail(e); return; }
    const work = performance.now() - s0, calm = Timeline.driver === 'scroll' && (F.T === 0 || F.T >= Timeline.D) && !F.crossing && !Lifecycle.job && F.intro.done && !this.refitting; Meter.add(real * 1000, work);
    if (Quality.sample(real, work, calm)) this.refit(); if ((this.rd = (this.rd || 0) + real) > 1) { this.rd = 0; UI.readout(); }
  },

  update(dt) {
    const F = this.F, V = F.V, m = F.mouse; F.rawDt = dt; F.dt = dt; F.jolt = (F.jolt || 0) * exp(-dt * 6); Sound.step(F, dt); F.t += dt * (F.reduced ? .16 : 1);
    if (m.in) { const k = 1 / max(dt, .004); m.vx = approach(m.vx, (m.x - m.lx) * k, 18, dt); m.vy = approach(m.vy, (m.y - m.ly) * k, 18, dt); m.lx = m.x; m.ly = m.y; } else m.vx = m.vy = 0; m.speed = hypot(m.vx, m.vy);
    /* left alone, the camera keeps breathing on its own */
    const par = ZAY_CONFIG.intensity.parallax * (F.reduced ? 0 : 1), wander = Idle.calm * par, wx = Noise.at(F.t * .05, 31) * .55 * wander, wy = Noise.at(F.t * .043, 47) * .5 * wander, rate = 2.6 - 1.7 * Idle.calm;
    F.px = approach(F.px, (m.in ? (m.x / V.W - .5) * 2 : 0) * par + wx, rate, dt); F.py = approach(F.py, (m.in ? (m.y / V.H - .5) * 2 : 0) * par + wy, rate, dt);
    const I = F.intro; if (!I.done) { I.t += dt * (F.reduced ? 3 : 1); I.space = smooth(.1, 3, I.t); I.disc = smooth(1.1, 4.4, I.t); I.name = smooth(1.5, 3.3, I.t); I.key = smooth(2, 4.6, I.t); if (I.t > 3.1) I.done = 'soon'; } else if (I.t < 5) { I.t += dt; I.space = smooth(.1, 3, I.t); I.disc = smooth(1.1, 4.4, I.t); I.name = smooth(1.5, 3.3, I.t); I.key = smooth(2, 4.6, I.t); }
    this.present(dt); Timeline.step(F); this.count++;
    /* F.T is the clock of the Origin and its portal. It stops at 5.5; Timeline.T goes on. */
    const J = Timeline.T, W = F.where = Timeline.at(J), T = F.T = min(J, Timeline.D); F.crossing = J > Timeline.D && W.g.kind === 'cross' && W.k > 0; F.main = Warp.on && Warp.k > .4 ? Warp.to : W.main; this.tend(F, W);
    if (T > 0 && !this.struck) { this.struck = true; clearTimeout(this.rs); this.impact(); }                                           // the break starts where the visitor touched it
    if (T === 0 && this.struck) { this.struck = false; if (Timeline.peak > 1.2) this.rs = setTimeout(() => { if (Timeline.T === 0 && Timeline.driver === 'scroll') this.reseed(); }, 900); }     // and breaks differently next time
    const P = portalAt(T, V, F.P); Idle.step(F); F.discClock += dt * (1 + F.flux * .35 + F.clench * .8) * (F.reduced ? .1 : 1) * (1 - P.silence * .985) * (1 + F.energyLag * .5 + F.scrollV * 6);
    const cy = lerp(lerp(V.ey, V.H * City.HY, smooth(2.5, 4.2, T)), V.H * .5, smooth(Timeline.D, Timeline.D + 2, J)); F.cx = V.ex; F.cy = cy; F.streak = min(1, abs(F.scrollV) * 1.5) * (T < 1 ? 1 : 0);
    const tilt = 1.315 + F.py * .05 - F.energyLag * .05 - P.sing * .05, roll = -.2 + F.px * .045 + sin(F.t * .05) * .03 + F.flux * .022; F.plane.cosT = sin(tilt); F.plane.sinT = cos(tilt); F.plane.cosR = cos(roll); F.plane.sinR = sin(roll);
    /* a gravitational wave leaves the eye after each pulse, and once more as time stops */
    const w = F.wave, iw = F.idleWave; w.r = w.g = w.a = 0; if (iw && T < .05) { w.r = iw.t * V.D * .2 * iw.v; w.g = smooth(0, .4, iw.t) * (1 - smooth(1.6, 4.2, iw.t)) * iw.a; w.a = w.g * 8; }
    if (T > .05 && T < 1.2) { w.r = (T - .05) * V.D * .85; w.g = 1 - smooth(.2, .9, T); w.a = w.g * 16; } else if (P.shockR && T < 2.4) { w.r = P.shockR; w.g = P.shock * .8; w.a = P.shock * 46; } else if (P.ringR) { w.r = P.ringR; w.g = P.ring; w.a = P.ring * 34; }
    F.bend = 26 * F.energyLag * (m.in ? 1 : 0) * ZAY_CONFIG.intensity.lensing * (T === 0 ? 1 : 0);
    if (T < 1.3 && (!Warp.on || Warp.to.id === 'origin')) NameView.step(F); else if (J > Timeline.D) F.energy = F.energyLag = 0; if (T < 3.8) Dust.step(F); Cursor.step(F, this); UI.step(F); F.hot = 0; F.glare = approach(F.glare === undefined ? 1 : F.glare, T < 4.2 && !Warp.on ? 1 : F.main.bloom || 1, 3, dt); if (F.main.id === 'forbidden' && Eclipse.t >= 0) Eclipse.rest(); else if (F.main.id !== 'soul' && Eclipse.k > 0 && Eclipse.t < 0) Eclipse.k = 0;
    const sh = F.reduced ? 0 : P.shake + (Timeline.T >= Timeline.D ? F.jolt * ZAY_CONFIG.intensity.shake : 0); this.cv.style.transform = sh > .05 ? `translate3d(${(Noise.at(F.t * 11, 3) * sh).toFixed(2)}px,${(Noise.at(F.t * 12, 8) * sh).toFixed(2)}px,0) scale(${(1 + sh * .0022).toFixed(4)})` : '';
    this.setState(F.reduced && Timeline.jump ? 'REDUCED_MOTION' : Warp.on ? 'DIRECT_TRAVEL' : Timeline.driver === 'return' ? 'RETURNING' : T < .001 ? 'ORIGIN' : T < 1.2 ? 'PORTAL_CHARGING' : T < 3.2 ? 'PORTAL_DESTRUCTION' : T < 5.45 || F.crossing ? 'DIMENSIONAL_TRAVEL' : 'DIMENSION_ACTIVE');
    const acc = F.main.accent; if (acc !== this.acc) { this.acc = acc; document.documentElement.style.setProperty('--accent', acc); }
  },

  /* what is loaded, what may go, what happens by itself */
  tend(F, W) {
    const L = Registry.route(), i = L.indexOf(W.main), now = this.needed(), soon = []; if (F.t > 2.5 || Timeline.T > 0) for (const j of [i + 1, i - 1, ...(W.main.id === 'origin' && F.t > 6 ? [i + 2] : [])]) { const d = L[j]; if (d && d.priority !== 'late' && !now.includes(d)) soon.push(d); } if (F.crossing || Warp.on || Timeline.driver !== 'scroll') soon.length = Lifecycle.job && !Lifecycle.job.urgent ? soon.length : 0;
    Lifecycle.want(now, soon, F); Layers.rest(F.dt); const resting = !Warp.on && W.g.kind === 'rest' && Timeline.T >= Timeline.D; if (resting) Registry.visit(W.main); for (const d of now) if (d.id !== 'origin') Scene.events(d, F, resting);
  },

  render() {
    const F = this.F, V = F.V, g = this.g, q = Quality.q; plain(g); g.fillStyle = '#030305'; g.fillRect(0, 0, V.W, V.H); let T = F.T, P = F.P;
    if (Warp.on) { Warp.draw(g, F, q); F.T = Warp.time(); F.P = Warp.P; F.cx = V.W / 2; F.cy = V.H * .5; } else this.view(g, F, q, Timeline.T, 0);
    plain(g); Post.refract(g, this.cv, F, q); Cursor.drawTrail(g, F); Post.draw(g, this.cv, F, q); F.T = T; F.P = P;
  },

  /* The picture at any point of the journey. `push` moves the camera further in. */
  view(g, F, q, J, push) {
    if (J <= Timeline.D) { const T = F.T, P = F.P; if (push) { F.T = J; F.P = portalAt(J, F.V, this.P2 || (this.P2 = {})); } this.drawPortal(g, F, q); F.T = T; F.P = P; return; }
    const { g: s, k } = Timeline.at(J); if (s.kind === 'rest') { Scene.draw(g, F, q, s.a, k + push); return; }
    if (k <= 0) { Scene.draw(g, F, q, s.a, 1 + push); return; } CROSSINGS[s.name].draw(g, F, q, c => Scene.draw(c, F, q, s.a, 1 + k), c => Scene.draw(c, F, q, s.b, k - 1), k, s.a, s.b);
  },

  /* the Origin on its own, whole and undisturbed */
  drawOrigin(g, F, q) {
    Backdrop.draw(g, F, q); Debris.draw(g, F, false); Disc.draw(g, F, false); Portal.drawRings(g, F, false); NameView.drawShade(g, F); NameView.drawRays(g, F, q); Portal.drawEye(g, F); NameView.drawLetters(g, F, q);
    if (q.mid) Disc.drawHalo(g, F); Portal.drawRings(g, F, true); Disc.draw(g, F, true); Dust.draw(g, F); Debris.draw(g, F, true); plain(g);
  },

  /* 0 to 5.5 s: exactly the drawing order of M1.1 */
  drawPortal(g, F, q) {
    const V = F.V, T = F.T, P = F.P, cityFull = P.exitR > V.D * .58, C = Registry.by.cyber, O = Registry.by.origin; if (T > 4.05) { C.draws++; C.frame = this.count; } if (T < 3.85) { O.draws++; O.frame = this.count; }
    if (T < 3.85) {
      Backdrop.draw(g, F, q); Debris.draw(g, F, false); Disc.draw(g, F, false); Portal.drawRings(g, F, false); NameView.drawShade(g, F); NameView.drawRays(g, F, q); Portal.drawEye(g, F); NameView.drawShards(g, F, true);
      if (T < 1.2) NameView.drawLetters(g, F, q);
    }
    if (!cityFull) Field.draw(g, F);
    if (T < 3.85) { if (q.mid) Disc.drawHalo(g, F); Portal.drawSpark(g, F); Portal.drawShock(g, F); Portal.drawHorizon(g, F); Portal.drawTendrils(g, F); NameView.drawShards(g, F, false); Portal.drawRings(g, F, true); Disc.draw(g, F, true); Dust.draw(g, F); Debris.draw(g, F, true); }
    if (T > 3.1 && !cityFull) Portal.drawTravel(g, F, q);
    if (T > 4.05) {                                                                 // the far mouth of the tunnel tears open onto the city
      if (!cityFull) { const R = P.exitR, N = 90, path = () => { g.beginPath(); for (let i = 0; i <= N; i++) { const a = i / N * TAU, r = R * (1 + (Field.horizon(a % TAU, F) - 1) * 1.5); i ? g.lineTo(F.cx + cos(a) * r, F.cy + sin(a) * r) : g.moveTo(F.cx + r, F.cy); } g.closePath(); }; g.save(); path(); g.clip(); City.draw(g, F, q); g.restore();
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; path(); for (const [w, a, c] of [[26, .1, INK.amber], [9, .28, INK.amber], [2, .9, [255, 240, 222]]]) { g.strokeStyle = rgba(c, a * (1 - smooth(.3, .58, R / V.D))); g.lineWidth = w * V.u * (1 + R / V.D * 2); g.stroke(); } g.globalCompositeOperation = 'source-over'; }
      else City.draw(g, F, q);
    }
  },

  /* A broken effect must never leave a blank page: first simplify, then fall back. */
  fail(e, loading) {
    if (window.console) console.error('[zay]', e);
    if (!loading && this.mode === 'full' && Quality.tier !== 'low') { this.errors = 0; this.mode = 'compat'; document.documentElement.dataset.mode = 'compat'; Quality.choice = 'low'; Quality.set('low'); Cursor.enable(false); try { this.rebuild(1); return; } catch (e2) { /* continue to the atmosphere */ } }
    cancelAnimationFrame(this.raf); this.alive = false; Cursor.enable(false); this.setState('FALLBACK'); document.documentElement.dataset.mode = 'atmos'; UI.stage.hidden = true; UI.loader.hidden = true; UI.runway.style.height = '';
  }
};

/* Frame timing over the last 240 frames, for the readout. */
const Meter = { dt: new Float32Array(240), work: new Float32Array(240), i: 0, n: 0, add(d, w) { this.dt[this.i] = d; this.work[this.i] = w; this.i = (this.i + 1) % 240; this.n = min(240, this.n + 1); }, stats() { const s = a => { const v = Array.from(a.subarray(0, this.n)).sort((x, y) => x - y), q = p => +(v[min(v.length - 1, floor(v.length * p))] || 0).toFixed(1); return { median: q(.5), p95: q(.95), worst: q(1) }; }; const f = s(this.dt); return { fps: f.median ? +(1000 / f.median).toFixed(1) : 0, frameMs: f, scriptMs: s(this.work) }; } };

App.start();
})();
