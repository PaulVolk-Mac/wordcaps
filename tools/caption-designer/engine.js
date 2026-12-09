// Caption Look Designer – pure functions (no DOM).
// Presets, word timing, on-screen layout and an ASS file for the same look.
// The page draws with canvas; tests call this file directly.
(function (root) {
'use strict';

var FONTS = {
  github: {
    label: 'GitHub UI',
    css: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif',
    ass: 'Segoe UI'
  },
  mono: {
    label: 'GitHub Mono',
    css: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
    ass: 'Consolas'
  },
  impact: { label: 'Impact', css: 'Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif', ass: 'Impact' },
  black: { label: 'Arial Black', css: '"Arial Black", "Arial Bold", Gadget, sans-serif', ass: 'Arial' },
  georgia: { label: 'Georgia', css: 'Georgia, "Times New Roman", serif', ass: 'Georgia' },
  segoe: { label: 'Segoe', css: '"Segoe UI", "Segoe UI Variable Text", system-ui, sans-serif', ass: 'Segoe UI' }
};

var PLATES = ['none', 'bar', 'box', 'pill', 'marker'];
var ALIGNS = ['top', 'middle', 'bottom'];
var FRAME_W = 1080;
var FRAME_H = 1920;

function num(v, fallback) {
  var n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}
function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }
function hex(v, fallback) {
  var s = String(v || '').trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(s)) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  return /^[0-9a-fA-F]{6}$/.test(s) ? '#' + s.toLowerCase() : fallback;
}
function flag(v, fallback) {
  if (v === true || v === 1 || v === '1' || v === 'true') return true;
  if (v === false || v === 0 || v === '0' || v === 'false') return false;
  return fallback;
}

var DEFAULTS = {
  font: 'github', size: 64, weight: 600, upper: false, tracking: 0,
  color: '#f0f3f6', spoken: '#ffffff',
  plate: 'none', plateColor: '#000000', plateAlpha: 0,
  radius: 10, padX: 18, padY: 10,
  outline: 0, outlineColor: '#000000', shadow: 1,
  align: 'bottom', words: 3, margin: 140
};

// Ready looks. "GitHub" uses the system font stack GitHub's website uses.
// "GitHub Mono" is the monospace stack GitHub uses for code, on a black bar.
var PRESETS = {
  github: {
    font: 'github', size: 68, weight: 600, upper: false, tracking: -0.02,
    color: '#f6f8fa', spoken: '#ffffff',
    plate: 'none', plateColor: '#000000', plateAlpha: 0,
    radius: 8, padX: 0, padY: 0, outline: 0, outlineColor: '#000000', shadow: 2,
    align: 'bottom', words: 3, margin: 150
  },
  mono: {
    font: 'mono', size: 58, weight: 500, upper: false, tracking: 0,
    color: '#e6edf3', spoken: '#7ee787',
    plate: 'bar', plateColor: '#0d1117', plateAlpha: 0.94,
    radius: 0, padX: 22, padY: 16, outline: 0, outlineColor: '#000000', shadow: 0,
    align: 'bottom', words: 4, margin: 0
  },
  bar: {
    font: 'segoe', size: 62, weight: 650, upper: false, tracking: 0,
    color: '#ffffff', spoken: '#ffe14a',
    plate: 'bar', plateColor: '#000000', plateAlpha: 0.92,
    radius: 0, padX: 20, padY: 14, outline: 0, outlineColor: '#000000', shadow: 0,
    align: 'bottom', words: 4, margin: 0
  },
  box: {
    font: 'black', size: 64, weight: 700, upper: true, tracking: 0.01,
    color: '#ffffff', spoken: '#ffe14a',
    plate: 'box', plateColor: '#000000', plateAlpha: 0.88,
    radius: 16, padX: 22, padY: 12, outline: 0, outlineColor: '#000000', shadow: 0,
    align: 'bottom', words: 3, margin: 160
  },
  marker: {
    font: 'black', size: 72, weight: 800, upper: true, tracking: 0,
    color: '#111111', spoken: '#111111',
    plate: 'marker', plateColor: '#ffe14a', plateAlpha: 1,
    radius: 6, padX: 14, padY: 6, outline: 0, outlineColor: '#000000', shadow: 0,
    align: 'middle', words: 2, margin: 0
  }
};

function clampStyle(input) {
  var s = Object.assign({}, DEFAULTS, input || {});
  if (!FONTS[s.font]) s.font = DEFAULTS.font;
  if (PLATES.indexOf(s.plate) < 0) s.plate = DEFAULTS.plate;
  if (ALIGNS.indexOf(s.align) < 0) s.align = DEFAULTS.align;
  s.size = Math.round(clamp(num(s.size, DEFAULTS.size), 28, 140));
  s.weight = Math.round(clamp(num(s.weight, DEFAULTS.weight), 400, 900) / 100) * 100;
  s.upper = flag(s.upper, false);
  s.tracking = Math.round(clamp(num(s.tracking, 0), -0.08, 0.2) * 1000) / 1000;
  s.color = hex(s.color, DEFAULTS.color);
  s.spoken = hex(s.spoken, DEFAULTS.spoken);
  s.plateColor = hex(s.plateColor, DEFAULTS.plateColor);
  s.plateAlpha = Math.round(clamp(num(s.plateAlpha, 0), 0, 1) * 100) / 100;
  s.radius = Math.round(clamp(num(s.radius, 0), 0, 48));
  s.padX = Math.round(clamp(num(s.padX, 0), 0, 64));
  s.padY = Math.round(clamp(num(s.padY, 0), 0, 48));
  s.outline = Math.round(clamp(num(s.outline, 0), 0, 18));
  s.outlineColor = hex(s.outlineColor, '#000000');
  s.shadow = Math.round(clamp(num(s.shadow, 0), 0, 3));
  s.words = Math.round(clamp(num(s.words, 3), 1, 6));
  s.margin = Math.round(clamp(num(s.margin, 140), 0, 520));
  return s;
}

function preset(id) {
  return clampStyle(PRESETS[id] || PRESETS.github);
}

var QUERY_KEYS = [
  ['f', 'font'], ['z', 'size'], ['w', 'weight'], ['u', 'upper'], ['k', 'tracking'],
  ['c', 'color'], ['s', 'spoken'], ['p', 'plate'], ['pc', 'plateColor'], ['pa', 'plateAlpha'],
  ['r', 'radius'], ['px', 'padX'], ['py', 'padY'], ['o', 'outline'], ['oc', 'outlineColor'],
  ['sh', 'shadow'], ['a', 'align'], ['n', 'words'], ['m', 'margin']
];

function toQuery(style) {
  var s = clampStyle(style);
  var p = new URLSearchParams();
  QUERY_KEYS.forEach(function (pair) {
    var v = s[pair[1]];
    if (typeof v === 'boolean') v = v ? '1' : '0';
    else if (typeof v === 'string' && v.charAt(0) === '#') v = v.slice(1);
    p.set(pair[0], String(v));
  });
  return p.toString();
}

function fromQuery(q) {
  var raw = String(q || '').replace(/^\?/, '');
  if (!raw) return null;
  var p = new URLSearchParams(raw);
  if (!p.has('f') && !p.has('p')) return null;
  var input = {};
  QUERY_KEYS.forEach(function (pair) {
    if (p.has(pair[0])) input[pair[1]] = p.get(pair[0]);
  });
  return clampStyle(input);
}

function stamp(raw) {
  var parts = String(raw || '').trim().replace(',', '.').split(':');
  if (!parts.length || parts.some(function (x) { return !Number.isFinite(Number(x)); })) return 0;
  var nums = parts.map(Number);
  if (nums.length === 3) return nums[0] * 3600 + nums[1] * 60 + nums[2];
  if (nums.length === 2) return nums[0] * 60 + nums[1];
  return nums[0];
}

function parseSrt(text) {
  var src = String(text || '').replace(/^\uFEFF/, '').replace(/\r/g, '');
  var blocks = src.split(/\n{2,}/);
  var cues = [];
  var timeRe = /((?:\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{1,3})\s*-->\s*((?:\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{1,3})/;
  blocks.forEach(function (block) {
    var lines = block.split('\n').map(function (l) { return l.trim(); }).filter(function (l) {
      return l && !/^WEBVTT/i.test(l) && !/^NOTE(?:\s|$)/i.test(l) && !/^STYLE|^Kind:|^Language:/i.test(l);
    });
    var ti = -1;
    var match = null;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(timeRe);
      if (m) { ti = i; match = m; break; }
    }
    if (!match) return;
    var body = lines.slice(ti + 1).join(' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (!body) return;
    var start = stamp(match[1]);
    var end = stamp(match[2]);
    if (!(end > start)) return;
    cues.push({ start: start, end: end, text: body });
  });
  return cues;
}

function wordWeights(parts) {
  return parts.map(function (p) {
    var bare = p.replace(/[^\p{L}\p{N}]+/gu, '');
    return Math.max(1, bare.length || 1);
  });
}

function cuesToWords(cues) {
  var words = [];
  (cues || []).forEach(function (c) {
    var parts = String(c.text || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return;
    var weights = wordWeights(parts);
    var total = weights.reduce(function (a, b) { return a + b; }, 0);
    var span = Math.max(0, c.end - c.start);
    var t = c.start;
    parts.forEach(function (text, i) {
      var dur = span * weights[i] / total;
      var start = t;
      var end = i === parts.length - 1 ? c.end : t + dur;
      words.push({ text: text, start: start, end: end });
      t = end;
    });
  });
  return words;
}

function spreadText(text, duration) {
  var dur = Number(duration);
  if (!(dur > 0)) return [];
  var body = String(text || '').replace(/\s+/g, ' ').trim();
  if (!body) return [];
  return cuesToWords([{ start: 0, end: dur, text: body }]);
}

var DEMO_TEXT = 'Captions in your own look';
var DEMO_DURATION = 4.8;

function chunks(words, n) {
  var out = [];
  var size = Math.max(1, n | 0);
  for (var i = 0; i < words.length; i += size) out.push(words.slice(i, i + size));
  return out;
}

function visibleLine(words, style, t) {
  var s = clampStyle(style);
  var time = Number(t);
  if (!Number.isFinite(time)) return null;
  var groups = chunks(words || [], s.words);
  for (var g = 0; g < groups.length; g++) {
    var line = groups[g];
    var a = line[0].start;
    var b = line[line.length - 1].end;
    if (time >= a && time < b) {
      var active = 0;
      for (var i = 0; i < line.length; i++) if (time >= line[i].start) active = i;
      return { words: line, active: active };
    }
  }
  return null;
}

function fontPx(style, frameW) {
  return Math.max(8, clampStyle(style).size * frameW / FRAME_W);
}

function estimateWidth(text, style, size) {
  var factors = { impact: 0.46, black: 0.58, mono: 0.62, georgia: 0.5, github: 0.52, segoe: 0.52 };
  var f = factors[style.font] || 0.52;
  var extra = size * (style.tracking || 0);
  var w = 0;
  for (var i = 0; i < text.length; i++) w += size * f + extra;
  return Math.max(0, w);
}

function shownText(word, style) {
  return style.upper ? String(word.text).toUpperCase() : String(word.text);
}

// measure(text) -> width in the same pixels as frameW. Falls back to estimateWidth.
function layoutCaption(style, lineWords, active, frameW, frameH, measure) {
  var s = clampStyle(style);
  if (!lineWords || !lineWords.length || !(frameW > 0) || !(frameH > 0)) return null;
  var size = fontPx(s, frameW);
  var gap = size * 0.28;
  var texts = lineWords.map(function (w) { return shownText(w, s); });
  var widths = texts.map(function (t) {
    if (typeof measure === 'function') {
      var m = Number(measure(t));
      if (Number.isFinite(m) && m >= 0) return m;
    }
    return estimateWidth(t, s, size);
  });
  var total = widths.reduce(function (a, b) { return a + b; }, 0) + gap * Math.max(0, texts.length - 1);
  var padX = s.padX * frameW / FRAME_W;
  var padY = s.padY * frameW / FRAME_W;
  var margin = s.margin * frameH / FRAME_H;
  var lineH = size * 1.2;
  var padded = s.plate === 'bar' || s.plate === 'box' || s.plate === 'pill';
  var blockH = padded ? lineH + padY * 2 : lineH;
  var y;
  if (s.align === 'top') y = margin;
  else if (s.align === 'middle') y = (frameH - blockH) / 2;
  else y = frameH - margin - blockH;
  y = clamp(y, 0, Math.max(0, frameH - blockH));
  var textY = padded ? y + padY : y;
  var x0 = (frameW - total) / 2;
  var x = x0;
  var items = texts.map(function (text, i) {
    var item = { text: text, x: x, y: textY, w: widths[i], h: lineH, size: size, spoken: i === active };
    x += widths[i] + gap;
    return item;
  });
  var bar = null;
  var box = null;
  if (s.plate === 'bar') {
    bar = { x: 0, y: y, w: frameW, h: blockH };
  } else if (s.plate === 'box' || s.plate === 'pill') {
    var bx = Math.max(0, x0 - padX);
    var bw = Math.min(frameW - bx, total + padX * 2);
    box = {
      x: bx,
      y: y,
      w: bw,
      h: blockH,
      radius: s.plate === 'pill' ? blockH / 2 : s.radius * frameW / FRAME_W
    };
  } else if (s.plate === 'marker' && items[active]) {
    var it = items[active];
    var mh = lineH * 0.78;
    box = {
      x: it.x - padX * 0.35,
      y: it.y + lineH * 0.18,
      w: it.w + padX * 0.7,
      h: mh,
      radius: Math.min(s.radius * frameW / FRAME_W, mh / 2)
    };
  }
  return { items: items, bar: bar, box: box, size: size, lineH: lineH };
}

function assTime(sec) {
  var cs = Math.max(0, Math.round(Number(sec) * 100));
  var h = Math.floor(cs / 360000);
  var m = Math.floor(cs / 6000) % 60;
  var s = Math.floor(cs / 100) % 60;
  var c = cs % 100;
  function p(n) { return n < 10 ? '0' + n : String(n); }
  return h + ':' + p(m) + ':' + p(s) + '.' + p(c);
}

function assEscape(text) {
  return String(text).replace(/\\/g, '\\\\').replace(/\{/g, '\\{').replace(/\}/g, '\\}').replace(/\r?\n/g, '\\N');
}

// ASS colour &HAABBGGRR. alpha 0 = opaque, 1 = invisible (this helper takes opacity 0..1).
function assColour(hexColor, opacity) {
  var h = hex(hexColor, '#ffffff').slice(1);
  var r = h.slice(0, 2);
  var g = h.slice(2, 4);
  var b = h.slice(4, 6);
  var op = clamp(num(opacity, 1), 0, 1);
  var aa = Math.round((1 - op) * 255);
  function p(n) { var s = n.toString(16); return s.length < 2 ? '0' + s : s; }
  return ('&H' + p(aa) + b + g + r).toUpperCase();
}

function assAlign(style) {
  if (style.align === 'top') return 8;
  if (style.align === 'middle') return 5;
  return 2;
}

// SubStation Alpha for editors. The browser burn is the exact preview.
// A black bar / box / marker is a vector drawing behind the words, positioned
// with the same layout function at 1080×1920.
function buildAss(style, words) {
  var s = clampStyle(style);
  var font = FONTS[s.font];
  var groups = chunks(words || [], s.words);
  var bold = s.weight >= 600 ? -1 : 0;
  var border = s.plate === 'none' ? s.outline : 0;
  var shadow = s.plate === 'none' ? s.shadow : 0;
  var marginV = s.plate === 'bar' ? 0 : s.margin;
  var lines = [
    '[Script Info]',
    'ScriptType: v4.00+',
    'PlayResX: ' + FRAME_W,
    'PlayResY: ' + FRAME_H,
    'WrapStyle: 2',
    'ScaledBorderAndShadow: yes',
    '; Caption Look Designer. Browser burn matches the preview. This file is the same look for FFmpeg or Aegisub.',
    '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    'Style: Caption,' + font.ass + ',' + s.size + ',' + assColour(s.color, 1) + ',' + assColour(s.spoken, 1) + ',' + assColour(s.outlineColor, 1) + ',' + assColour(s.plateColor, s.plateAlpha) + ',' + bold + ',0,0,0,100,100,' + Math.round(s.tracking * s.size) + ',0,1,' + border + ',' + shadow + ',' + assAlign(s) + ',40,40,' + marginV + ',1',
    'Style: Plate,' + font.ass + ',40,' + assColour(s.plateColor, s.plateAlpha) + ',' + assColour(s.plateColor, s.plateAlpha) + ',' + assColour(s.plateColor, s.plateAlpha) + ',' + assColour(s.plateColor, s.plateAlpha) + ',0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1',
    '',
    '[Events]',
    'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text'
  ];
  groups.forEach(function (line) {
    var start = line[0].start;
    var end = line[line.length - 1].end;
    var lay = layoutCaption(s, line, -1, FRAME_W, FRAME_H);
    if (!lay) return;
    if (lay.bar) lines.push(drawing(start, end, rectPath(lay.bar), s));
    if ((s.plate === 'box' || s.plate === 'pill') && lay.box) lines.push(drawing(start, end, rectPath(lay.box, lay.box.radius), s));
    line.forEach(function (word, i) {
      var item = lay.items[i];
      lines.push('Dialogue: 1,' + assTime(start) + ',' + assTime(end) + ',Caption,,0,0,0,,' + assOverride(s, item, false) + assEscape(item.text));
      if (s.spoken !== s.color) {
        lines.push('Dialogue: 2,' + assTime(word.start) + ',' + assTime(word.end) + ',Caption,,0,0,0,,' + assOverride(s, item, true) + assEscape(item.text));
      }
      if (s.plate === 'marker') {
        var marked = layoutCaption(s, line, i, FRAME_W, FRAME_H);
        if (marked && marked.box) lines.push(drawing(word.start, word.end, rectPath(marked.box, marked.box.radius), s));
      }
    });
  });
  return lines.join('\n') + '\n';
}

function assOverride(style, item, spoken) {
  var tags = ['\\an7', '\\pos(' + Math.round(item.x) + ',' + Math.round(item.y) + ')', '\\fs' + Math.round(item.size)];
  if (spoken) tags.push('\\1c&H' + assColour(style.spoken, 1).slice(4) + '&');
  if (style.plate !== 'none') tags.push('\\bord0', '\\shad0');
  else {
    if (style.outline) tags.push('\\bord' + style.outline);
    if (style.shadow) tags.push('\\shad' + style.shadow);
  }
  return '{' + tags.join('') + '}';
}

function rectPath(box, radius) {
  var x = Math.round(box.x);
  var y = Math.round(box.y);
  var w = Math.round(box.w);
  var h = Math.round(box.h);
  var r = Math.max(0, Math.round(radius || 0));
  if (r <= 0) return 'm ' + x + ' ' + y + ' l ' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + h) + ' ' + x + ' ' + (y + h);
  r = Math.min(r, Math.floor(Math.min(w, h) / 2));
  // ASS drawings have no arc. A chamfered box is close enough for a pill/marker and stays valid.
  return 'm ' + (x + r) + ' ' + y
    + ' l ' + (x + w - r) + ' ' + y + ' ' + (x + w) + ' ' + (y + r)
    + ' ' + (x + w) + ' ' + (y + h - r) + ' ' + (x + w - r) + ' ' + (y + h)
    + ' ' + (x + r) + ' ' + (y + h) + ' ' + x + ' ' + (y + h - r)
    + ' ' + x + ' ' + (y + r);
}

function drawing(start, end, path, style) {
  var full = assColour(style.plateColor, style.plateAlpha);
  var aa = full.slice(2, 4);
  var bgr = full.slice(4);
  return 'Dialogue: 0,' + assTime(start) + ',' + assTime(end) + ',Plate,,0,0,0,,{\\an7\\pos(0,0)\\p1\\1c&H' + bgr + '&\\1a&H' + aa + '&}' + path + '{\\p0}';
}

var API = {
  FONTS: FONTS, PLATES: PLATES, ALIGNS: ALIGNS, PRESETS: PRESETS, DEFAULTS: DEFAULTS,
  FRAME_W: FRAME_W, FRAME_H: FRAME_H, DEMO_TEXT: DEMO_TEXT, DEMO_DURATION: DEMO_DURATION,
  clampStyle: clampStyle, preset: preset, toQuery: toQuery, fromQuery: fromQuery,
  parseSrt: parseSrt, cuesToWords: cuesToWords, spreadText: spreadText,
  visibleLine: visibleLine, layoutCaption: layoutCaption, estimateWidth: estimateWidth, fontPx: fontPx,
  buildAss: buildAss, assColour: assColour, assTime: assTime, stamp: stamp
};
API.DEMO = spreadText(DEMO_TEXT, DEMO_DURATION);

if (typeof module !== 'undefined' && module.exports) module.exports = API;
else root.CAP = API;
})(typeof window !== 'undefined' ? window : globalThis);
