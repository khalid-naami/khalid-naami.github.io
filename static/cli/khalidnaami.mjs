#!/usr/bin/env node
/**
 * Khalid Naami Official CLI (khalidnaami / kn) — v2.0.0
 * Flagship 30-Capability Quant, Research & Agent-Native Terminal Suite
 *
 * Zero Dependencies · Pure Node.js >= 18 · Cross-Platform (Windows / macOS / Linux)
 * - Bespoke TrueColor Quant-Lattice Emblem + 3D Shaded Wordmark + 4 Brand Themes
 * - Stateful Interactive ReplSkin (Tab Autocomplete, Persistent History, /json Toggle)
 * - Live Code-Mode MCP Client (https://mcp.khalidnaami.com/mcp) + 10-Min Offline Cache
 * - Offline Quantitative Finance Suite (Black-Scholes Greeks, Kelly Criterion, Sharpe/Sortino, Compounding)
 * - Local AI & Engineering Auditors (Ollama Chat, Compute Benchmark, Secret Scanner, Live SEO/Security Audit, SHA-256, Repo Tree/LOC)
 * - 3 Playable Terminal Games (Alpha-Beta Neural Chess, EN/FR/AR Quant/Tech Quiz, Real-Time TrueColor 2048)
 *
 * Docs & Install: https://khalidnaami.com/cli
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { performance } from 'node:perf_hooks';

export const CLI_NAME = 'khalidnaami';
export const CLI_ALIAS = 'kn';
export const CLI_VERSION = '2.0.0';
export const CLI_CAPABILITIES = 30;
export const SITE_ORIGIN = 'https://khalidnaami.com';
export const MCP_ENDPOINT = 'https://mcp.khalidnaami.com/mcp';

const KN_HOME = path.join(os.homedir(), '.khalidnaami');
const CACHE_DIR = path.join(KN_HOME, 'cache');
const HISTORY_FILE = path.join(KN_HOME, 'history.txt');
const CONFIG_FILE = path.join(KN_HOME, 'config.json');
const ARCADE_FILE = path.join(KN_HOME, 'arcade.json');
const CACHE_TTL_MS = 10 * 60 * 1000;

// ── TrueColor Brand Palettes ────────────────────────────────────────────────
const USE_COLOR = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR && process.env.TERM !== 'dumb';

export const THEMES = {
  quant: {
    name: 'quant',
    label: 'Quant Signature (Electric Cyan -> Neon Emerald -> Solar Gold -> Ruby)',
    stops: [
      [0, 212, 255],
      [34, 229, 128],
      [255, 214, 36],
      [255, 56, 92],
    ],
    accent: [34, 229, 128],
    secondary: [0, 212, 255],
    gold: [255, 214, 36],
    ruby: [255, 56, 92],
    border: [24, 150, 255],
    warnBorder: [255, 178, 24],
  },
  obsidian: {
    name: 'obsidian',
    label: 'Obsidian Azure (Electric Cyan -> Royal Azure -> Pure Silver -> Gold)',
    stops: [
      [0, 212, 255],
      [48, 136, 255],
      [226, 232, 240],
      [255, 214, 36],
    ],
    accent: [0, 212, 255],
    secondary: [120, 185, 255],
    gold: [255, 214, 36],
    ruby: [255, 56, 92],
    border: [48, 136, 255],
    warnBorder: [0, 212, 255],
  },
  crimson: {
    name: 'crimson',
    label: 'Crimson Alpha (Solar Gold -> Warm Bronze -> Ruby Crimson)',
    stops: [
      [255, 214, 36],
      [216, 140, 74],
      [255, 46, 84],
    ],
    accent: [255, 56, 92],
    secondary: [255, 214, 36],
    gold: [255, 178, 24],
    ruby: [255, 46, 84],
    border: [190, 118, 72],
    warnBorder: [255, 56, 92],
  },
  matrix: {
    name: 'matrix',
    label: 'Matrix Terminal (Neon Emerald -> Electric Cyan -> Mint Gold)',
    stops: [
      [16, 232, 110],
      [0, 212, 255],
      [255, 224, 66],
    ],
    accent: [16, 232, 110],
    secondary: [0, 212, 255],
    gold: [255, 224, 66],
    ruby: [255, 56, 92],
    border: [22, 176, 102],
    warnBorder: [16, 232, 110],
  },
};

function ensureDir(dir) {
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch {
    // Non-fatal
  }
}

function loadSavedTheme() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const cfg = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
      if (cfg.theme && THEMES[cfg.theme]) return cfg.theme;
    }
  } catch {
    // Ignore
  }
  return 'quant';
}

function saveTheme(themeName) {
  try {
    ensureDir(path.dirname(CONFIG_FILE));
    fs.writeFileSync(CONFIG_FILE, JSON.stringify({ theme: themeName }, null, 2), 'utf8');
  } catch {
    // Ignore
  }
}

let ACTIVE_THEME = loadSavedTheme();

const fg = (r, g, b) => (USE_COLOR ? `\x1b[38;2;${r};${g};${b}m` : '');
const bg = (r, g, b) => (USE_COLOR ? `\x1b[48;2;${r};${g};${b}m` : '');
const C = {
  reset: USE_COLOR ? '\x1b[0m' : '',
  bold: USE_COLOR ? '\x1b[1m' : '',
  dim: USE_COLOR ? '\x1b[2m' : '',
  cyan: fg(0, 212, 255),
  azure: fg(40, 148, 255),
  green: fg(34, 229, 128),
  gold: fg(255, 214, 36),
  amber: fg(255, 172, 24),
  ruby: fg(255, 56, 92),
  bronze: fg(212, 144, 86),
  white: fg(248, 250, 252),
  slate: fg(175, 190, 210),
  gray: fg(108, 122, 145),
};

const paint = (color, text) => `${color}${text}${C.reset}`;
const stripAnsi = (s) => String(s).replace(/\x1b\[[0-9;]*m/g, '');

function interpolateStops(stops, t) {
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (stops.length - 1);
  const idx = Math.min(Math.floor(scaled), stops.length - 2);
  const localT = scaled - idx;
  const a = stops[idx];
  const b = stops[idx + 1];
  return [
    Math.round(a[0] + (b[0] - a[0]) * localT),
    Math.round(a[1] + (b[1] - a[1]) * localT),
    Math.round(a[2] + (b[2] - a[2]) * localT),
  ];
}

// ── Bespoke KN Quant-Lattice Emblem & 3D Shaded Wordmark ────────────────────
function renderQuantLatticeMini(forceColor = false) {
  const on = USE_COLOR || forceColor;
  const col = (r, g, b, s) => (on ? `\x1b[38;2;${r};${g};${b}m${s}\x1b[0m` : s);
  const cyan = (s) => col(0, 212, 255, s);
  const azure = (s) => col(40, 148, 255, s);
  const green = (s) => col(34, 229, 128, s);
  const gold = (s) => col(255, 214, 36, s);
  const ruby = (s) => col(255, 56, 92, s);
  const white = (s) => col(248, 250, 252, s);

  return [
    `   ${gold('◢')}${cyan('██████████')}${gold('◣')}   `,
    ` ${cyan('◢██▀')}  ${green('◢◈◣')}   ${cyan('▀██◣')} `,
    `${cyan('██')}  ${white('██')}${green('◢◤')} ${white('██◣')}  ${cyan('██')}`,
    `${azure('██')}  ${white('███')}  ${white('██')}${gold('◥◣')} ${azure('██')}`,
    `${azure('██')}  ${white('██')}${ruby('◥◣')} ${white('██')} ${white('██')}${azure('██')}`,
    ` ${azure('◥██▄')}  ${gold('◥◆◤')}   ${azure('▄██◤')} `,
    `   ${gold('◥')}${azure('██████████')}${gold('◤')}   `,
  ];
}

export function renderQuantCrest(forceColor = false) {
  const on = USE_COLOR || forceColor;
  const col = (r, g, b, s) => (on ? `\x1b[38;2;${r};${g};${b}m${s}\x1b[0m` : s);
  const cyan = (s) => col(0, 212, 255, s);
  const azure = (s) => col(40, 148, 255, s);
  const green = (s) => col(34, 229, 128, s);
  const gold = (s) => col(255, 214, 36, s);
  const ruby = (s) => col(255, 56, 92, s);
  const white = (s) => col(248, 250, 252, s);
  const dim = (s) => col(72, 94, 128, s);

  const lines = [
    `       ${gold('◢██◣')}  ${cyan('◢████████████◣')}  ${gold('◢██◣')}       `,
    `     ${cyan('◢███▀▀')}    ${green('◢◈◈◈◈◣')}    ${cyan('▀▀███◣')}     `,
    `    ${cyan('███▀')}   ${dim('┌────────────────┐')}   ${cyan('▀███')}    `,
    `   ${cyan('███')}     ${white('██   ◢██')}  ${white('███◣  ██')}     ${cyan('███')}   `,
    `   ${azure('███')}     ${white('██  ◢██◤')}  ${white('████◣ ██')}     ${azure('███')}   `,
    `   ${azure('███')}     ${white('█████◤')}    ${white('██ ◥████')}     ${azure('███')}   `,
    `   ${azure('███')}     ${white('██  ◥██◣')}  ${white('██  ◥███')}     ${azure('███')}   `,
    `   ${azure('███')}     ${white('██   ◥██')}  ${white('██   ◥██')}     ${azure('███')}   `,
    `    ${azure('███▄')}   ${dim('└────────────────┘')}   ${azure('▄███')}    `,
    `     ${azure('◥███▄▄')}    ${ruby('◥')}${gold('◆◆◆◆')}${ruby('◤')}    ${azure('▄▄███◤')}     `,
    `       ${gold('◥██◤')}  ${azure('◥████████████◤')}  ${gold('◥██◤')}       `,
  ];
  return lines.map((l) => `  ${l}`).join('\n');
}

const GLYPHS = {
  K: ['##..##', '##.##.', '####..', '##.##.', '##..##', '##..##'],
  H: ['##..##', '##..##', '######', '##..##', '##..##', '##..##'],
  A: ['.####.', '##..##', '######', '##..##', '##..##', '##..##'],
  L: ['##....', '##....', '##....', '##....', '##....', '######'],
  I: ['####', '.##.', '.##.', '.##.', '.##.', '####'],
  D: ['#####.', '##..##', '##..##', '##..##', '##..##', '#####.'],
  N: ['##...##', '###..##', '####.##', '##.####', '##..###', '##...##'],
  M: ['##...##', '###.###', '#######', '##.#.##', '##...##', '##...##'],
  '.': ['..', '..', '..', '..', '##', '##'],
};

function renderWordmarkLines(themeName = ACTIVE_THEME, forceColor = false, compact = false) {
  const theme = THEMES[themeName] || THEMES.quant;
  const colorEnabled = USE_COLOR || forceColor;
  const fgRgb = (r, g, b) => (colorEnabled ? `\x1b[38;2;${r};${g};${b}m` : '');
  const rst = colorEnabled ? '\x1b[0m' : '';

  const chars = compact ? ['K', '.', 'N', 'A', 'A', 'M', 'I'] : ['K', 'H', 'A', 'L', 'I', 'D', '.', 'N', 'A', 'A', 'M', 'I'];
  const rows = 6;
  const grid = Array.from({ length: rows }, () => []);

  for (let ci = 0; ci < chars.length; ci++) {
    const glyph = GLYPHS[chars[ci]];
    for (let r = 0; r < rows; r++) {
      for (const ch of glyph[r]) grid[r].push(ch === '#');
      if (ci < chars.length - 1) grid[r].push(false);
    }
  }

  const totalCols = grid[0].length;
  const lines = [];
  for (let r = 0; r <= rows; r++) {
    let line = '';
    for (let c = 0; c <= totalCols; c++) {
      const isSolid = r < rows && c < totalCols && grid[r][c];
      const isShadow =
        !isSolid &&
        ((r > 0 && c < totalCols && grid[r - 1][c]) ||
          (r < rows && c > 0 && grid[r][c - 1]) ||
          (r > 0 && c > 0 && grid[r - 1][c - 1]));

      if (isSolid) {
        const [rr, gg, bb] = interpolateStops(theme.stops, c / Math.max(1, totalCols));
        line += `${fgRgb(rr, gg, bb)}█`;
      } else if (isShadow) {
        const [rr, gg, bb] = interpolateStops(theme.stops, c / Math.max(1, totalCols));
        line += `${fgRgb(Math.round(rr * 0.38), Math.round(gg * 0.38), Math.round(bb * 0.38))}░`;
      } else {
        line += ' ';
      }
    }
    lines.push(line + rst);
  }
  return lines;
}

export function renderHeroHeader(themeName = ACTIVE_THEME, forceColor = false) {
  const cols = process.stdout.columns || 96;
  const compact = cols < 98;
  const emblemLines = renderQuantLatticeMini(forceColor);
  const wordLines = renderWordmarkLines(themeName, forceColor, compact);
  const out = [];
  for (let i = 0; i < Math.max(emblemLines.length, wordLines.length); i++) {
    const left = emblemLines[i] || ' '.repeat(18);
    const right = wordLines[i] || '';
    out.push(`  ${left}  ${right}`);
  }
  return out.join('\n');
}

// ── Unified ReplSkin UI ─────────────────────────────────────────────────────
function termWidth() {
  return Math.min(94, Math.max(66, process.stdout.columns || 86));
}

function shortCwd() {
  const cwd = process.cwd();
  const home = os.homedir();
  return cwd.startsWith(home) ? `~${cwd.slice(home.length).replace(/\\/g, '/')}` : cwd.replace(/\\/g, '/');
}

export const ReplSkin = {
  banner() {
    const theme = THEMES[ACTIVE_THEME] || THEMES.quant;
    const w = Math.min(78, termWidth() - 2);
    const borderRgb = fg(...theme.warnBorder);
    const accentRgb = fg(...theme.accent);
    const secRgb = fg(...theme.secondary);
    const goldRgb = fg(...theme.gold);
    const ramGb = (os.totalmem() / 1024 ** 3).toFixed(0);
    const cores = os.cpus().length;

    const noticeText = `30 Capabilities · Quant Greeks · 26 Articles · 200 Books · Live MCP · 0 Deps`;
    const padNotice = Math.max(0, w - 5 - noticeText.length);

    return [
      '',
      renderHeroHeader(ACTIVE_THEME),
      '',
      `  ${paint(goldRgb, '◈')} ${paint(C.bold + C.white, 'KHALID NAAMI')} ${paint(C.gray, '·')} ${paint(C.slate, 'Founder of KRONVEX · Quantitative Finance · Systems & AI')}`,
      `  ${paint(C.gray, '  "He who owns the data, owns the market."')}`,
      '',
      `${paint(C.slate, '  Tips for getting started:')}`,
      `  ${paint(C.gray, '1.')} Research:    ${paint(accentRgb, 'profile')}, ${paint(accentRgb, 'blog')}, ${paint(accentRgb, 'books')}, ${paint(accentRgb, 'search "polars"')}, ${paint(accentRgb, 'doctor')}`,
      `  ${paint(C.gray, '2.')} Quant & Sec: ${paint(secRgb, 'greeks 100 105 30 25 4.5')}, ${paint(secRgb, 'kelly 55 1.8')}, ${paint(secRgb, 'audit https://khalidnaami.com')}, ${paint(secRgb, 'scan .')}`,
      `  ${paint(C.gray, '3.')} AI & Arcade: ${paint(goldRgb, 'chess')}, ${paint(goldRgb, 'quiz --lang ar')}, ${paint(goldRgb, '2048')}, ${paint(goldRgb, 'chat')}, ${paint(goldRgb, '/help')} · ${paint(goldRgb, '/json')} · ${paint(goldRgb, '/theme')}`,
      '',
      `  ${paint(borderRgb, `╭${'─'.repeat(w - 2)}╮`)}`,
      `  ${paint(borderRgb, '│')} ${paint(C.ruby, '●')} ${paint(C.white, noticeText)}${' '.repeat(padNotice)}${paint(borderRgb, '│')}`,
      `  ${paint(borderRgb, `╰${'─'.repeat(w - 2)}╯`)}`,
      '',
      `  ${paint(C.gray, `Workspace: ${shortCwd()}`)}   ${paint(C.gray, '│')}   ${paint(secRgb, `v${CLI_VERSION}`)}   ${paint(C.gray, '│')}   ${paint(C.bronze, `${ramGb}GB RAM · ${cores} cores`)}   ${paint(C.gray, '│')}   ${paint(accentRgb, `theme:${ACTIVE_THEME}`)}`,
      '',
    ].join('\n');
  },

  toolCard(toolLabel, detail, meta = '') {
    const theme = THEMES[ACTIVE_THEME] || THEMES.quant;
    const w = Math.min(78, termWidth() - 2);
    const borderRgb = fg(...theme.border);
    const accentRgb = fg(...theme.accent);
    const plain = `◈ ${toolLabel}  ${detail}${meta ? `  (${meta})` : ''}`;
    let detailStr = detail;
    let metaStr = meta;
    if (plain.length > w - 4) {
      const budget = Math.max(8, w - 7 - toolLabel.length - (meta ? meta.length + 4 : 0));
      detailStr = detail.length > budget ? `${detail.slice(0, budget - 1)}…` : detail;
    }
    const visLen = `◈ ${toolLabel}  ${detailStr}${metaStr ? `  (${metaStr})` : ''}`.length;
    const pad = Math.max(0, w - 5 - visLen);
    return [
      `  ${paint(borderRgb, `╭${'─'.repeat(w - 2)}╮`)}`,
      `  ${paint(borderRgb, '│')} ${paint(accentRgb, '◈')} ${paint(C.bold + C.white, toolLabel)}  ${paint(C.slate, detailStr)}${metaStr ? `  ${paint(C.gold, `(${metaStr})`)}` : ''}${' '.repeat(pad)} ${paint(borderRgb, '│')}`,
      `  ${paint(borderRgb, `╰${'─'.repeat(w - 2)}╯`)}`,
    ].join('\n');
  },

  statusFooter(jsonMode = false) {
    const theme = THEMES[ACTIVE_THEME] || THEMES.quant;
    const secRgb = fg(...theme.secondary);
    const goldRgb = fg(...theme.gold);
    const left = `${paint(secRgb, shortCwd())} ${paint(C.gray, `(khalidnaami v${CLI_VERSION})`)}`;
    const mid = jsonMode ? paint(C.gold, 'mode: JSON') : paint(C.green, 'mcp.khalidnaami.com/mcp (read-only)');
    const right = paint(goldRgb, `theme:${ACTIVE_THEME}`);
    return `${paint(C.gray, '  ' + '─'.repeat(Math.min(76, termWidth() - 4)))}\n  ${left}   ${paint(C.gray, '·')}   ${mid}   ${paint(C.gray, '·')}   ${right}`;
  },

  success: (msg) => `  ${paint(C.green, '✓')} ${msg}`,
  error: (msg) => `  ${paint(C.ruby, '✗')} ${msg}`,
  warn: (msg) => `  ${paint(C.gold, '⚠')} ${msg}`,
  info: (msg) => `  ${paint(C.cyan, '◈')} ${msg}`,
  kv: (k, v) => `    ${paint(C.gray, k.padEnd(24))} ${paint(C.white, String(v))}`,

  table(headers, rows, maxColWidth = 46) {
    if (!rows.length) return paint(C.gray, '    (no results)');
    const cleanCell = (v) => {
      const s = String(v ?? '').replace(/\s+/g, ' ').trim();
      return s.length > maxColWidth ? `${s.slice(0, maxColWidth - 1)}…` : s;
    };
    const normRows = rows.map((r) => headers.map((_, i) => cleanCell(r[i])));
    const widths = headers.map((h, i) => Math.max(h.length, ...normRows.map((r) => r[i].length)));

    const top = `  ┌─${widths.map((w) => '─'.repeat(w)).join('─┬─')}─┐`;
    const mid = `  ├─${widths.map((w) => '─'.repeat(w)).join('─┼─')}─┤`;
    const bot = `  └─${widths.map((w) => '─'.repeat(w)).join('─┴─')}─┘`;
    const head = `  │ ${headers.map((h, i) => paint(C.bold + C.cyan, h.padEnd(widths[i]))).join(' │ ')} │`;
    const body = normRows.map((r) => `  │ ${r.map((c, i) => c.padEnd(widths[i])).join(' │ ')} │`);
    return [paint(C.gray, top), head, paint(C.gray, mid), ...body, paint(C.gray, bot)].join('\n');
  },
};

function startSpinner(opts, label) {
  if (opts.format !== 'text' || !USE_COLOR) return { stop() {} };
  const frames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
  let i = 0;
  const t0 = performance.now();
  const id = setInterval(() => {
    const secs = ((performance.now() - t0) / 1000).toFixed(1);
    process.stderr.write(`\r  ${paint(C.gold, frames[i++ % frames.length])} ${paint(C.slate, label)} ${paint(C.gray, `(${secs}s)`)}   `);
  }, 80);
  return {
    stop() {
      clearInterval(id);
      process.stderr.write('\r' + ' '.repeat(78) + '\r');
    },
  };
}

// ── Output Emitters ─────────────────────────────────────────────────────────
function emitStreamEvent(type, payload) {
  process.stdout.write(JSON.stringify({ ts: new Date().toISOString(), type, ...payload }) + '\n');
}

function outputResult(opts, data, humanRenderer) {
  if (opts.format === 'json') {
    process.stdout.write(JSON.stringify(data, null, 2) + '\n');
    return;
  }
  if (opts.format === 'stream-json') {
    emitStreamEvent('result', { data });
    return;
  }
  const rendered = typeof humanRenderer === 'function' ? humanRenderer(data) : String(data);
  if (rendered !== '') process.stdout.write(rendered + '\n');
}

// ── Live Code-Mode MCP Client & 10-Min Offline Cache ────────────────────────
function unwrapMcpText(text) {
  const str = String(text || '');
  const m = str.match(/<untrusted-data-[^>]+>\s*([\s\S]*?)\s*<\/untrusted-data-[^>]+>/);
  const raw = m ? m[1].trim() : str.trim();
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

export async function callRemoteMcp(method, params = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  const t0 = performance.now();
  try {
    const res = await fetch(MCP_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': `khalidnaami-cli/${CLI_VERSION}`,
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method, params }),
      signal: controller.signal,
    });
    const latencyMs = Math.round(performance.now() - t0);
    if (!res.ok) throw new Error(`MCP endpoint HTTP ${res.status}`);
    const json = await res.json();
    if (json.error) throw new Error(`MCP RPC Error ${json.error.code}: ${json.error.message}`);
    return { latencyMs, result: json.result };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchMcpDataset(dataset, { noCache = false } = {}) {
  const cacheFile = path.join(CACHE_DIR, `${dataset}.json`);
  if (!noCache && fs.existsSync(cacheFile)) {
    try {
      const stat = fs.statSync(cacheFile);
      if (Date.now() - stat.mtimeMs < CACHE_TTL_MS) {
        return { data: JSON.parse(fs.readFileSync(cacheFile, 'utf8')), cached: true, latencyMs: 0 };
      }
    } catch {
      // Refetch
    }
  }

  try {
    const { latencyMs, result } = await callRemoteMcp('resources/read', { uri: `khalidnaami://${dataset}` });
    const text = result?.contents?.[0]?.text || '';
    const data = unwrapMcpText(text);
    try {
      ensureDir(CACHE_DIR);
      fs.writeFileSync(cacheFile, JSON.stringify(data), 'utf8');
    } catch {
      // Ignore
    }
    return { data, cached: false, latencyMs };
  } catch (err) {
    if (fs.existsSync(cacheFile)) {
      return { data: JSON.parse(fs.readFileSync(cacheFile, 'utf8')), cached: true, latencyMs: 0, stale: true };
    }
    throw new Error(`Unable to fetch khalidnaami://${dataset} from ${MCP_ENDPOINT}: ${err instanceof Error ? err.message : String(err)}`);
  }
}

// ── Quantitative Finance Math Engine (100% Offline) ─────────────────────────
function erf(x) {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-ax * ax);
  return sign * y;
}

const normCdf = (x) => 0.5 * (1 + erf(x / Math.SQRT2));
const normPdf = (x) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);

export function computeBlackScholes(S, K, days, ivPct, rPct = 4.5) {
  const T = Math.max(days / 365, 1e-6);
  const sigma = Math.max(ivPct / 100, 1e-6);
  const r = rPct / 100;
  const sqrtT = Math.sqrt(T);
  const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * sqrtT);
  const d2 = d1 - sigma * sqrtT;

  const nd1 = normCdf(d1);
  const nd2 = normCdf(d2);
  const nNegD1 = normCdf(-d1);
  const nNegD2 = normCdf(-d2);
  const pdfD1 = normPdf(d1);
  const disc = Math.exp(-r * T);

  const callPrice = S * nd1 - K * disc * nd2;
  const putPrice = K * disc * nNegD2 - S * nNegD1;
  const gamma = pdfD1 / (S * sigma * sqrtT);
  const vega = (S * pdfD1 * sqrtT) / 100;
  const callTheta = (-(S * pdfD1 * sigma) / (2 * sqrtT) - r * K * disc * nd2) / 365;
  const putTheta = (-(S * pdfD1 * sigma) / (2 * sqrtT) + r * K * disc * nNegD2) / 365;
  const callRho = (K * T * disc * nd2) / 100;
  const putRho = (-K * T * disc * nNegD2) / 100;
  const vanna = -pdfD1 * (d2 / sigma);
  const charm = (-pdfD1 * ((2 * r * T - d2 * sigma * sqrtT) / (2 * T * sigma * sqrtT))) / 365;

  return {
    inputs: { spot: S, strike: K, days, ivPercent: ivPct, ratePercent: rPct, d1: +d1.toFixed(4), d2: +d2.toFixed(4) },
    call: {
      price: +callPrice.toFixed(4),
      delta: +nd1.toFixed(4),
      gamma: +gamma.toFixed(4),
      vega: +vega.toFixed(4),
      theta: +callTheta.toFixed(4),
      rho: +callRho.toFixed(4),
      vanna: +vanna.toFixed(4),
      charm: +charm.toFixed(4),
    },
    put: {
      price: +putPrice.toFixed(4),
      delta: +(nd1 - 1).toFixed(4),
      gamma: +gamma.toFixed(4),
      vega: +vega.toFixed(4),
      theta: +putTheta.toFixed(4),
      rho: +putRho.toFixed(4),
      vanna: +vanna.toFixed(4),
      charm: +charm.toFixed(4),
    },
  };
}

export function computeKelly(winProbPct, winLossRatio, bankroll = 10000) {
  const p = winProbPct > 1 ? winProbPct / 100 : winProbPct;
  const q = 1 - p;
  const b = winLossRatio;
  const fullKelly = (b * p - q) / b;
  const edge = p * b - q;
  const clamped = Math.max(0, fullKelly);
  const expectedGrowth = clamped > 0 ? p * Math.log(1 + clamped * b) + q * Math.log(Math.max(1e-9, 1 - clamped)) : 0;
  return {
    inputs: { winProbability: +(p * 100).toFixed(2), winLossRatio: b, bankroll },
    positiveEdge: edge > 0,
    expectedValuePerUnit: +edge.toFixed(4),
    fullKellyPct: +(clamped * 100).toFixed(2),
    halfKellyPct: +(clamped * 50).toFixed(2),
    quarterKellyPct: +(clamped * 25).toFixed(2),
    allocations: {
      full: +(bankroll * clamped).toFixed(2),
      half: +(bankroll * clamped * 0.5).toFixed(2),
      quarter: +(bankroll * clamped * 0.25).toFixed(2),
    },
    geometricGrowthPerBetPct: +(expectedGrowth * 100).toFixed(3),
  };
}

export function computeSharpe(returnsPct, rfAnnualPct = 4.5, periodsPerYear = 12) {
  const r = returnsPct.map((x) => x / 100);
  const n = r.length;
  const rfPeriod = rfAnnualPct / 100 / periodsPerYear;
  const mean = r.reduce((a, b) => a + b, 0) / n;
  const variance = r.reduce((acc, x) => acc + (x - mean) ** 2, 0) / Math.max(1, n - 1);
  const std = Math.sqrt(variance);
  const downsideVals = r.filter((x) => x < rfPeriod).map((x) => (x - rfPeriod) ** 2);
  const downsideDev = Math.sqrt(downsideVals.reduce((a, b) => a + b, 0) / Math.max(1, n));

  const sharpe = std > 0 ? ((mean - rfPeriod) / std) * Math.sqrt(periodsPerYear) : 0;
  const sortino = downsideDev > 0 ? ((mean - rfPeriod) / downsideDev) * Math.sqrt(periodsPerYear) : 0;

  let equity = 1;
  let peak = 1;
  let maxDd = 0;
  for (const x of r) {
    equity *= 1 + x;
    if (equity > peak) peak = equity;
    const dd = (peak - equity) / peak;
    if (dd > maxDd) maxDd = dd;
  }
  const cagr = (equity ** (periodsPerYear / n) - 1) * 100;

  return {
    periods: n,
    periodsPerYear,
    riskFreeAnnualPct: rfAnnualPct,
    annualizedReturnPct: +(mean * periodsPerYear * 100).toFixed(2),
    cagrPct: +cagr.toFixed(2),
    annualizedVolatilityPct: +(std * Math.sqrt(periodsPerYear) * 100).toFixed(2),
    maxDrawdownPct: +(maxDd * 100).toFixed(2),
    sharpeRatio: +sharpe.toFixed(3),
    sortinoRatio: +sortino.toFixed(3),
    totalReturnPct: +((equity - 1) * 100).toFixed(2),
  };
}

// ── MCP Config Generator (8 Coding Agents) ──────────────────────────────────
export function buildMcpClientConfig(client = 'antigravity', transport = 'http') {
  const key = String(client).toLowerCase();
  const isStdio = transport === 'stdio';
  const httpDef = { url: MCP_ENDPOINT };
  const stdioDef = { command: 'node', args: ['khalidnaami-mcp.mjs'] };

  if (key === 'claude-code') {
    return isStdio
      ? `claude mcp add khalidnaami -- node khalidnaami-mcp.mjs`
      : `claude mcp add --transport http khalidnaami ${MCP_ENDPOINT}`;
  }
  if (key === 'codex') {
    return isStdio
      ? `[mcp_servers.khalidnaami]\ncommand = "node"\nargs = ["khalidnaami-mcp.mjs"]`
      : `[mcp_servers.khalidnaami]\nurl = "${MCP_ENDPOINT}"`;
  }
  if (key === 'vscode') {
    return JSON.stringify(
      { servers: { khalidnaami: isStdio ? { type: 'stdio', ...stdioDef } : { type: 'http', ...httpDef } } },
      null,
      2
    );
  }
  if (key === 'zed') {
    return JSON.stringify(
      { context_servers: { khalidnaami: isStdio ? { command: { path: 'node', args: ['khalidnaami-mcp.mjs'] } } : { url: MCP_ENDPOINT } } },
      null,
      2
    );
  }
  if (key === 'windsurf') {
    return JSON.stringify({ mcpServers: { khalidnaami: isStdio ? stdioDef : { serverUrl: MCP_ENDPOINT } } }, null, 2);
  }
  return JSON.stringify({ mcpServers: { khalidnaami: isStdio ? stdioDef : { type: 'http', ...httpDef } } }, null, 2);
}

// ── Alpha-Beta Chess Engine (Zero-Dep, TrueColor Unicode) ───────────────────
const INIT_BOARD = [
  'rnbqkbnr',
  'pppppppp',
  '........',
  '........',
  '........',
  '........',
  'PPPPPPPP',
  'RNBQKBNR',
];
const PIECE_VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
const PIECE_GLYPH = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
};
const isWhite = (p) => p >= 'A' && p <= 'Z';
const isBlack = (p) => p >= 'a' && p <= 'z';
const sameSide = (p, side) => (side === 'w' ? isWhite(p) : isBlack(p));
const enemySide = (p, side) => (side === 'w' ? isBlack(p) : isWhite(p));
const cloneBoard = (b) => b.map((row) => row.slice());
const boardFromStrings = (rows) => rows.map((r) => r.split(''));

function sqToCoord(sq) {
  if (!/^[a-h][1-8]$/.test(sq)) return null;
  return [8 - Number(sq[1]), sq.charCodeAt(0) - 97];
}
function coordToSq(r, c) {
  return String.fromCharCode(97 + c) + String(8 - r);
}
function boardToFen(board, turn = 'w') {
  const ranks = board.map((row) => {
    let out = '';
    let empty = 0;
    for (const cell of row) {
      if (cell === '.') empty++;
      else {
        if (empty) { out += empty; empty = 0; }
        out += cell;
      }
    }
    if (empty) out += empty;
    return out;
  });
  return `${ranks.join('/')} ${turn} - - 0 1`;
}

function generatePseudoMoves(board, side) {
  const moves = [];
  const inBounds = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!sameSide(p, side)) continue;
      const t = p.toLowerCase();
      if (t === 'p') {
        const dir = side === 'w' ? -1 : 1;
        const startRow = side === 'w' ? 6 : 1;
        if (inBounds(r + dir, c) && board[r + dir][c] === '.') {
          moves.push({ fr: r, fc: c, tr: r + dir, tc: c });
          if (r === startRow && board[r + 2 * dir][c] === '.') {
            moves.push({ fr: r, fc: c, tr: r + 2 * dir, tc: c });
          }
        }
        for (const dc of [-1, 1]) {
          const nr = r + dir;
          const nc = c + dc;
          if (inBounds(nr, nc) && enemySide(board[nr][nc], side)) {
            moves.push({ fr: r, fc: c, tr: nr, tc: nc });
          }
        }
      } else if (t === 'n') {
        for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
          const nr = r + dr, nc = c + dc;
          if (inBounds(nr, nc) && !sameSide(board[nr][nc], side)) moves.push({ fr: r, fc: c, tr: nr, tc: nc });
        }
      } else if (t === 'k') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (!dr && !dc) continue;
            const nr = r + dr, nc = c + dc;
            if (inBounds(nr, nc) && !sameSide(board[nr][nc], side)) moves.push({ fr: r, fc: c, tr: nr, tc: nc });
          }
        }
      } else {
        const dirs = [];
        if (t === 'b' || t === 'q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
        if (t === 'r' || t === 'q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
        for (const [dr, dc] of dirs) {
          let nr = r + dr, nc = c + dc;
          while (inBounds(nr, nc)) {
            if (board[nr][nc] === '.') {
              moves.push({ fr: r, fc: c, tr: nr, tc: nc });
            } else {
              if (enemySide(board[nr][nc], side)) moves.push({ fr: r, fc: c, tr: nr, tc: nc });
              break;
            }
            nr += dr;
            nc += dc;
          }
        }
      }
    }
  }
  return moves;
}

function applyMove(board, m) {
  const next = cloneBoard(board);
  let p = next[m.fr][m.fc];
  next[m.fr][m.fc] = '.';
  if (p === 'P' && m.tr === 0) p = 'Q';
  if (p === 'p' && m.tr === 7) p = 'q';
  next[m.tr][m.tc] = p;
  return next;
}

function isKingInCheck(board, side) {
  const king = side === 'w' ? 'K' : 'k';
  let kr = -1, kc = -1;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === king) { kr = r; kc = c; }
    }
  }
  if (kr === -1) return true;
  const opp = side === 'w' ? 'b' : 'w';
  return generatePseudoMoves(board, opp).some((m) => m.tr === kr && m.tc === kc);
}

function generateLegalMoves(board, side) {
  return generatePseudoMoves(board, side).filter((m) => !isKingInCheck(applyMove(board, m), side));
}

function evaluateBoard(board) {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p === '.') continue;
      const base = PIECE_VAL[p.toLowerCase()] || 0;
      const centerBonus = (3.5 - Math.abs(3.5 - r)) * 4 + (3.5 - Math.abs(3.5 - c)) * 4;
      score += isWhite(p) ? base + centerBonus : -(base + centerBonus);
    }
  }
  return score;
}

function alphaBeta(board, depth, alpha, beta, maximizing) {
  const side = maximizing ? 'w' : 'b';
  const moves = generateLegalMoves(board, side);
  if (!moves.length) return isKingInCheck(board, side) ? (maximizing ? -99999 : 99999) : 0;
  if (depth === 0) return evaluateBoard(board);
  if (maximizing) {
    let best = -Infinity;
    for (const m of moves) {
      best = Math.max(best, alphaBeta(applyMove(board, m), depth - 1, alpha, beta, false));
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  }
  let best = Infinity;
  for (const m of moves) {
    best = Math.min(best, alphaBeta(applyMove(board, m), depth - 1, alpha, beta, true));
    beta = Math.min(beta, best);
    if (beta <= alpha) break;
  }
  return best;
}

function pickAiMove(board, depth = 2) {
  const moves = generateLegalMoves(board, 'b');
  if (!moves.length) return null;
  let bestMove = moves[0];
  let bestScore = Infinity;
  for (const m of moves) {
    const score = alphaBeta(applyMove(board, m), depth - 1, -Infinity, Infinity, true) + (Math.random() - 0.5) * 4;
    if (score < bestScore) {
      bestScore = score;
      bestMove = m;
    }
  }
  return bestMove;
}

function renderChessBoard(board, lastMove = null) {
  const lines = [`     ${paint(C.cyan, 'a  b  c  d  e  f  g  h')}`];
  for (let r = 0; r < 8; r++) {
    let rowStr = `  ${paint(C.cyan, String(8 - r))} `;
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      const light = (r + c) % 2 === 0;
      const isLast = lastMove && ((lastMove.fr === r && lastMove.fc === c) || (lastMove.tr === r && lastMove.tc === c));
      const sqBg = isLast ? bg(96, 130, 44) : light ? bg(48, 62, 84) : bg(22, 30, 44);
      const glyph = p === '.' ? ' ' : PIECE_GLYPH[p] || p;
      const pieceCol = p === '.' ? '' : isWhite(p) ? fg(248, 250, 252) : fg(255, 214, 36);
      rowStr += `${sqBg}${pieceCol} ${glyph} ${C.reset}`;
    }
    rowStr += ` ${paint(C.cyan, String(8 - r))}`;
    lines.push(rowStr);
  }
  lines.push(`     ${paint(C.cyan, 'a  b  c  d  e  f  g  h')}`);
  return lines.join('\n');
}

// ── CLI Argument Parser ─────────────────────────────────────────────────────
export function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  let format = 'text';
  let noCache = false;

  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i];
    if (tok === '--json' || tok === '-j') {
      format = 'json';
    } else if (tok === '--no-cache') {
      noCache = true;
    } else if (tok === '--output-format' && argv[i + 1]) {
      const v = argv[++i];
      if (v === 'json' || v === 'stream-json' || v === 'text') format = v;
    } else if (tok === '-v' || tok === '--version') {
      flags.version = true;
    } else if (tok === '-h' || tok === '--help') {
      flags.help = true;
    } else if (tok.startsWith('--')) {
      const eq = tok.indexOf('=');
      if (eq !== -1) {
        flags[tok.slice(2, eq)] = tok.slice(eq + 1);
      } else {
        const key = tok.slice(2);
        const next = argv[i + 1];
        if (next && !next.startsWith('-')) {
          flags[key] = argv[++i];
        } else {
          flags[key] = true;
        }
      }
    } else {
      positionals.push(tok);
    }
  }
  return { positionals, flags, format, noCache };
}

function splitReplLine(line) {
  const out = [];
  let cur = '';
  let quote = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === quote) quote = null;
      else cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (cur) { out.push(cur); cur = ''; }
    } else {
      cur += ch;
    }
  }
  if (cur) out.push(cur);
  return out;
}

// ── Arcade Persistence ──────────────────────────────────────────────────────
function loadArcadeStats() {
  try {
    if (fs.existsSync(ARCADE_FILE)) return JSON.parse(fs.readFileSync(ARCADE_FILE, 'utf8'));
  } catch {
    // Ignore
  }
  return { best2048: 0, bestQuiz: 0, chessWins: 0 };
}

function saveArcadeStats(patch) {
  try {
    const cur = loadArcadeStats();
    ensureDir(path.dirname(ARCADE_FILE));
    fs.writeFileSync(ARCADE_FILE, JSON.stringify({ ...cur, ...patch }, null, 2), 'utf8');
  } catch {
    // Ignore
  }
}

// ── Agent SKILL.md Builder ──────────────────────────────────────────────────
function buildAgentSkillMarkdown() {
  return `---
name: khalidnaami-cli
description: Official Khalid Naami Terminal CLI (khalidnaami / kn v${CLI_VERSION}) — 30-capability zero-dependency Node.js CLI with deterministic --json output, live Code-Mode MCP client (mcp.khalidnaami.com/mcp), offline Quant engine (Black-Scholes Greeks, Kelly, Sharpe/Sortino, Compound), Security/SEO auditing, and terminal arcade.
---

# Khalid Naami Official Terminal CLI (\`khalidnaami\` / \`kn\` v${CLI_VERSION})

## Install (Zero Dependencies, Node.js >= 18)
- Windows (PowerShell): \`irm https://khalidnaami.com/cli/install.ps1 | iex\`
- macOS / Linux: \`curl -fsSL https://khalidnaami.com/cli/install.sh | sh\`

## Deterministic Agent Commands (Always pass \`--json\` or \`--output-format stream-json\`)
- \`khalidnaami doctor --json\` — Live latency health check of khalidnaami.com & mcp.khalidnaami.com/mcp
- \`khalidnaami profile --json\` — Verified profile, KRONVEX pillars, philosophy & contact emails
- \`khalidnaami search "<query>" --json\` — Live Code-Mode MCP search across 26 articles, 200 books, resume & projects
- \`khalidnaami blog --json\` / \`khalidnaami blog read <slug> --json\` — List or read full research articles
- \`khalidnaami books [read|toread] --json\` — Curated 200-book reading library
- \`khalidnaami resume --json\` — Experience, education & publications
- \`khalidnaami greeks <S> <K> <days> <iv%> [r%] --json\` — Offline Black-Scholes-Merton pricing & 1st/2nd-order Greeks
- \`khalidnaami kelly <winProb%> <ratio> --json\` — Optimal Kelly Criterion position sizing
- \`khalidnaami sharpe <r1,r2,...> --rf 4.5 --json\` — Sharpe, Sortino, Volatility, Max Drawdown & CAGR
- \`khalidnaami audit <url> --json\` — Live Security Headers + SEO/GEO/AEO score out of 100
- \`khalidnaami scan <dir> --json\` — Recursive repository secret leak scanner (CI gate)
- \`khalidnaami bench --json\` — Local compute & AI readiness tier benchmark
- \`khalidnaami mcp config <antigravity|claude-desktop|claude-code|cursor|vscode|windsurf|zed|codex>\` — MCP setup generator
`;
}

// ── Help Screen ─────────────────────────────────────────────────────────────
function renderMainHelp() {
  const theme = THEMES[ACTIVE_THEME] || THEMES.quant;
  const accent = fg(...theme.accent);
  const sec = fg(...theme.secondary);
  const gold = fg(...theme.gold);

  const section = (title, items) =>
    `\n  ${paint(C.bold + gold, title)}\n` +
    items.map(([c, d]) => `    ${paint(accent, c.padEnd(34))} ${paint(C.slate, d)}`).join('\n');

  return [
    '',
    renderHeroHeader(ACTIVE_THEME),
    '',
    `  ${paint(C.bold + C.white, `khalidnaami / kn v${CLI_VERSION}`)} ${paint(C.gray, '—')} ${paint(C.slate, `${CLI_CAPABILITIES} Capabilities · Live Code-Mode MCP · Offline Quant · 0 Dependencies`)}`,
    `  ${paint(C.gray, 'Global flags:')} ${paint(sec, '--json')} · ${paint(sec, '--output-format stream-json')} · ${paint(sec, '--no-cache')} · ${paint(sec, '--version')}`,
    section('RESEARCH & LIVE MCP (mcp.khalidnaami.com/mcp)', [
      ['khalidnaami', 'Launch TrueColor interactive ReplSkin with Tab completion & /json'],
      ['doctor', 'Live latency probe of khalidnaami.com & MCP + host diagnostics'],
      ['profile', 'Verified bio, philosophy, KRONVEX pillars & contact emails'],
      ['search "<query>"', 'Live fuzzy search across articles, 200 books, resume & projects'],
      ['blog [list|read <slug|#>]', 'List all 26 articles or read full Markdown inside your terminal'],
      ['books [read|toread|search <q>]', 'Explore the curated 200-book library (94 read + 106 to-read)'],
      ['resume | experience | education', 'Structured CV, roles, academic background & publications'],
      ['projects | timeline', 'Flagship open-source projects & 2022-2026 engineering timeline'],
      ['mcp [discover|tools|call|config]', 'Inspect live MCP gateway & generate configs for 8 coding agents'],
    ]),
    section('QUANTITATIVE FINANCE ENGINE (100% OFFLINE)', [
      ['greeks <S> <K> <days> <iv%> [r%]', 'Black-Scholes Call/Put + Delta, Gamma, Vega, Theta, Rho, Vanna, Charm'],
      ['kelly <win%> <ratio> [--bankroll]', 'Full, Half & Quarter Kelly optimal sizing + geometric growth rate'],
      ['sharpe <r1,r2,...> [--rf 4.5]', 'Annualized Sharpe, Sortino, Volatility, Max Drawdown & CAGR'],
      ['compound <P> <rate%> <yrs>', 'Compound growth table + TrueColor ANSI trajectory bar chart'],
    ]),
    section('LOCAL AI, SECURITY & ENGINEERING AUDITORS', [
      ['chat [prompt]', 'Stream private local AI chat via Ollama (127.0.0.1:11434)'],
      ['bench', 'SHA-256 MB/s + Prime Sieve + JSON speed -> Local-AI Readiness Tier'],
      ['scan [dir]', 'Recursive zero-dep repository secret & API-key leak scanner'],
      ['audit <url>', 'Live Security Headers + SEO/GEO/AEO audit score out of 100 (A+ - F)'],
      ['hash <file> [--verify <hex>]', 'Streaming SHA-256 / SHA-512 cryptographic integrity verifier'],
      ['tree [dir]', 'Color-coded project topology tree + language & LOC breakdown'],
    ]),
    section('TERMINAL ARCADE & SYSTEM', [
      ['chess [--move e2e4]', 'Play Alpha-Beta Chess on TrueColor board (TTY or --json agent mode)'],
      ['quiz [--lang en|fr|ar]', 'Trilingual Quant, Python, Systems, AI & MCP terminal quiz arena'],
      ['2048', 'Real-time TrueColor ANSI 2048 game with saved local high scores'],
      ['open [page]', 'Open any khalidnaami.com page in your default browser'],
      ['completion [pwsh|bash|zsh]', 'Generate native OS shell Tab-completion script'],
      ['crest | theme [name]', 'Render large KN Quant Lattice emblem or switch 4 TrueColor themes'],
      ['skill-md | cache | update', 'Export AI SKILL.md, manage local cache, or self-update with SHA-256'],
    ]),
    '',
  ].join('\n');
}

// ── Command Implementations ─────────────────────────────────────────────────
async function cmdDoctor(opts) {
  const spin = startSpinner(opts, 'Probing khalidnaami.com & mcp.khalidnaami.com/mcp...');
  const checks = [
    { name: 'Website', url: SITE_ORIGIN },
    { name: 'MCP Health', url: 'https://mcp.khalidnaami.com/health' },
    { name: 'MCP Manifest', url: `${SITE_ORIGIN}/.well-known/mcp.json` },
  ];

  const results = [];
  for (const c of checks) {
    const t0 = performance.now();
    try {
      const res = await fetch(c.url, { headers: { 'User-Agent': `khalidnaami-cli/${CLI_VERSION}` } });
      results.push({ name: c.name, url: c.url, ok: res.ok, status: res.status, latencyMs: Math.round(performance.now() - t0) });
    } catch (err) {
      results.push({ name: c.name, url: c.url, ok: false, status: 0, latencyMs: Math.round(performance.now() - t0), error: String(err.message || err) });
    }
  }
  spin.stop();

  const host = {
    platform: `${os.platform()}/${os.arch()}`,
    node: process.version,
    cpuCores: os.cpus().length,
    ramGb: +(os.totalmem() / 1024 ** 3).toFixed(1),
    cliVersion: CLI_VERSION,
    theme: ACTIVE_THEME,
  };

  outputResult(opts, { ok: results.every((r) => r.ok), host, checks: results }, () => {
    const lines = [
      '',
      ReplSkin.toolCard('Doctor', 'Live Edge & Code-Mode MCP Diagnostics', `${host.platform} · Node ${host.node}`),
      '',
    ];
    for (const r of results) {
      const badge = r.ok ? paint(C.green, 'PASS') : paint(C.ruby, 'FAIL');
      const barLen = Math.min(20, Math.max(1, Math.round(r.latencyMs / 40)));
      const barCol = r.latencyMs < 350 ? C.green : r.latencyMs < 750 ? C.gold : C.ruby;
      lines.push(
        `  [${badge}] ${paint(C.white, r.name.padEnd(14))} ${paint(C.cyan, `HTTP ${r.status || 'ERR'}`.padEnd(9))} ${paint(barCol, '█'.repeat(barLen).padEnd(20))} ${paint(C.gold, `${r.latencyMs}ms`.padStart(6))}  ${paint(C.gray, r.url)}`
      );
    }
    lines.push('');
    lines.push(ReplSkin.kv('Host Hardware', `${host.cpuCores} CPU cores · ${host.ramGb} GB RAM`));
    lines.push(ReplSkin.kv('Cache Directory', CACHE_DIR));
    lines.push('');
    return lines.join('\n');
  });
  return results.every((r) => r.ok) ? 0 : 1;
}

async function cmdProfile(opts) {
  const spin = startSpinner(opts, 'Fetching verified profile via Code-Mode MCP...');
  const { data, cached, latencyMs } = await fetchMcpDataset('profile', opts);
  spin.stop();

  outputResult(opts, { ...data, cached, latencyMs }, () => {
    const id = data.identity || {};
    const kvx = data.kronvex || {};
    const lines = [
      '',
      ReplSkin.toolCard('Verified Profile', `${id.name || 'Khalid Naami'} — ${id.role || 'Founder of KRONVEX'}`, cached ? 'cache' : `${latencyMs}ms MCP`),
      '',
      ReplSkin.kv('Name', id.name),
      ReplSkin.kv('Role', id.role),
      ReplSkin.kv('Location', id.location),
      ReplSkin.kv('Philosophy', `"${id.philosophy}"`),
      ReplSkin.kv('Emails', `${id.emails?.personal || 'research@khalidnaami.com'} · ${id.emails?.kronvex || 'research@kronvex.org'}`),
      ReplSkin.kv('Expertise', (id.expertise || []).join(' · ')),
      '',
      `  ${paint(C.bold + C.gold, '◈ KRONVEX Pillars')} ${paint(C.gray, `(${kvx.url || 'https://kronvex.org'})`)}`,
      ...(kvx.pillars || []).map((p) => `    ${paint(C.green, '•')} ${paint(C.white, p)}`),
      '',
    ];
    return lines.join('\n');
  });
  return 0;
}

async function cmdSearch(args, opts) {
  const query = args.join(' ').trim();
  if (!query) {
    process.stderr.write(ReplSkin.error('Usage: khalidnaami search "<query>"\n'));
    return 2;
  }
  const spin = startSpinner(opts, `Searching "${query}" via mcp.khalidnaami.com/mcp...`);
  const { latencyMs, result } = await callRemoteMcp('tools/call', {
    name: 'khalidnaami_search',
    arguments: { query, limit: Number(opts.flags.limit) || 12 },
  });
  spin.stop();

  const parsed = result?.structuredContent || unwrapMcpText(result?.content?.[0]?.text || '{}');
  const matches = parsed?.results || [];

  outputResult(opts, { query, totalMatches: matches.length, latencyMs, source: 'remote-mcp', results: matches }, () => {
    const lines = [
      '',
      ReplSkin.toolCard('Code-Mode Search', `"${query}"`, `${matches.length} matches · ${latencyMs}ms`),
      '',
    ];
    if (!matches.length) {
      lines.push(ReplSkin.warn('No matching records found.'));
    } else {
      matches.forEach((m, i) => {
        const tag = paint(C.gold, `[${String(m.type || 'ITEM').toUpperCase()}]`);
        lines.push(`  ${paint(C.cyan, String(i + 1).padStart(2) + '.')} ${tag} ${paint(C.bold + C.white, m.title || m.slug || '')}`);
        if (m.snippet || m.summary) {
          lines.push(`      ${paint(C.slate, String(m.snippet || m.summary).slice(0, 112))}`);
        }
        if (m.url) lines.push(`      ${paint(C.gray, m.url)}`);
      });
    }
    lines.push('');
    return lines.join('\n');
  });
  return 0;
}

function renderMarkdownAnsi(md) {
  const lines = String(md || '').split(/\r?\n/);
  let inCode = false;
  return lines
    .map((line) => {
      if (line.trim().startsWith('```')) {
        inCode = !inCode;
        return paint(C.gray, '  ' + '─'.repeat(68));
      }
      if (inCode) return `    ${paint(C.green, line)}`;
      if (line.startsWith('### ')) return `\n  ${paint(C.bold + C.gold, '▸ ' + line.slice(4))}`;
      if (line.startsWith('## ')) return `\n  ${paint(C.bold + C.cyan, '◈ ' + line.slice(3))}`;
      if (line.startsWith('# ')) return `\n  ${paint(C.bold + C.white, line.slice(2))}`;
      if (line.startsWith('> ')) return `  ${paint(C.amber, '│ ' + line.slice(2))}`;
      return '  ' + line.replace(/\*\*([^*]+)\*\*/g, (_, t) => paint(C.bold + C.white, t)).replace(/`([^`]+)`/g, (_, t) => paint(C.cyan, t));
    })
    .join('\n');
}

async function cmdBlog(args, opts) {
  const sub = (args[0] || 'list').toLowerCase();
  const spin = startSpinner(opts, 'Loading research articles via Code-Mode MCP...');
  const { data: blog, cached, latencyMs } = await fetchMcpDataset('blog', opts);
  const posts = blog.posts || [];

  if (sub === 'read') {
    const target = args.slice(1).join(' ').trim();
    if (!target) {
      spin.stop();
      process.stderr.write(ReplSkin.error('Usage: khalidnaami blog read <slug | #number>\n'));
      return 2;
    }
    const idx = /^\d+$/.test(target) ? Number(target) - 1 : -1;
    const match = idx >= 0 ? posts[idx] : posts.find((p) => p.slug === target || p.slug.includes(target.toLowerCase()) || p.title.toLowerCase().includes(target.toLowerCase()));
    if (!match) {
      spin.stop();
      process.stderr.write(ReplSkin.error(`Article not found: "${target}". Run \`khalidnaami blog\` to list all ${posts.length} articles.\n`));
      return 1;
    }
    const { latencyMs: postMs, result } = await callRemoteMcp('tools/call', {
      name: 'khalidnaami_query',
      arguments: { dataset: 'post', slug: match.slug },
    });
    spin.stop();
    const postData = result?.structuredContent || unwrapMcpText(result?.content?.[0]?.text || '{}');
    const body = postData?.content || postData?.markdown || '';

    outputResult(opts, { ...match, content: body, latencyMs: postMs }, () => [
      '',
      ReplSkin.toolCard('Article Reader', match.title, `${match.date} · ${match.readingTimeMin || 5} min read`),
      `  ${paint(C.gray, match.url)}`,
      '',
      renderMarkdownAnsi(body),
      '',
    ].join('\n'));
    return 0;
  }

  spin.stop();
  const filter = sub !== 'list' ? args.join(' ').toLowerCase() : (opts.flags.tag || '').toString().toLowerCase();
  const filtered = filter
    ? posts.filter((p) => p.title.toLowerCase().includes(filter) || p.slug.toLowerCase().includes(filter) || (p.tags || []).some((t) => t.toLowerCase().includes(filter)))
    : posts;

  outputResult(opts, { count: filtered.length, total: posts.length, cached, latencyMs, posts: filtered }, () => {
    const rows = filtered.map((p, i) => [String(i + 1), p.date || '', (p.tags || []).slice(0, 2).join(', '), p.title]);
    return [
      '',
      ReplSkin.toolCard('Research Blog', `${filtered.length} published articles`, cached ? 'cache' : `${latencyMs}ms MCP`),
      '',
      ReplSkin.table(['#', 'DATE', 'TAGS', 'TITLE'], rows, 48),
      '',
      ReplSkin.info(`Read any article: ${paint(C.green, 'khalidnaami blog read 1')}  ·  RSS: ${paint(C.gray, 'https://khalidnaami.com/blog/rss.xml')}`),
      '',
    ].join('\n');
  });
  return 0;
}

async function cmdBooks(args, opts) {
  const spin = startSpinner(opts, 'Loading 200-book reading library via MCP...');
  const { data: books, cached, latencyMs } = await fetchMcpDataset('books', opts);
  spin.stop();

  const sub = (args[0] || 'all').toLowerCase();
  let list = [];
  let label = 'All Books';
  if (sub === 'read' || sub === 'already-read') {
    list = books.alreadyRead || [];
    label = `Already Read (${list.length})`;
  } else if (sub === 'toread' || sub === 'to-read') {
    list = books.toRead || [];
    label = `To Read (${list.length})`;
  } else if (sub === 'search' || (sub !== 'all' && args.length > 0)) {
    const q = (sub === 'search' ? args.slice(1) : args).join(' ').toLowerCase();
    list = [...(books.alreadyRead || []), ...(books.toRead || [])].filter(
      (b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
    );
    label = `Search "${q}" (${list.length})`;
  } else {
    list = [...(books.alreadyRead || []), ...(books.toRead || [])];
    label = `Full Library (${books.counts?.alreadyRead || 0} read · ${books.counts?.toRead || 0} to-read)`;
  }

  const limit = Number(opts.flags.limit) || (sub === 'all' ? 25 : 50);
  const shown = list.slice(0, limit);

  outputResult(opts, { label, totalMatching: list.length, counts: books.counts, books: shown }, () => [
    '',
    ReplSkin.toolCard('Curated Books Library', label, cached ? 'cache' : `${latencyMs}ms MCP`),
    '',
    ReplSkin.table(
      ['#', 'STATUS', 'TITLE', 'AUTHOR'],
      shown.map((b, i) => [String(i + 1), b.status === 'already-read' ? 'READ' : 'TO-READ', b.title, b.author]),
      42
    ),
    list.length > shown.length ? `\n  ${paint(C.gray, `Showing ${shown.length} of ${list.length}. Pass --limit ${list.length} or \`books read\` / \`books toread\` / \`books search <q>\`.`)}` : '',
    '',
  ].join('\n'));
  return 0;
}

async function cmdResume(section, opts) {
  const spin = startSpinner(opts, 'Loading structured resume via MCP...');
  const { data: resume, cached, latencyMs } = await fetchMcpDataset('resume', opts);
  spin.stop();

  const payload =
    section === 'experience' ? { experience: resume.experience } :
    section === 'education' ? { education: resume.education } :
    resume;

  outputResult(opts, { ...payload, cached, latencyMs }, () => {
    const lines = [
      '',
      ReplSkin.toolCard('Structured Resume', `Khalid Naami — ${section.toUpperCase()}`, cached ? 'cache' : `${latencyMs}ms MCP`),
      '',
    ];
    if (section === 'all' || section === 'experience') {
      lines.push(`  ${paint(C.bold + C.gold, '◈ Experience')}`);
      for (const e of resume.experience || []) {
        lines.push(`    ${paint(C.green, '▸')} ${paint(C.bold + C.white, e.title)} ${paint(C.gray, '@')} ${paint(C.cyan, e.company)} ${paint(C.gray, `(${e.daterange})`)}`);
        if (e.summary) lines.push(`      ${paint(C.slate, e.summary.slice(0, 140))}`);
      }
      lines.push('');
    }
    if (section === 'all' || section === 'education') {
      lines.push(`  ${paint(C.bold + C.gold, '◈ Education')}`);
      for (const ed of resume.education || []) {
        lines.push(`    ${paint(C.green, '▸')} ${paint(C.bold + C.white, ed.degree)} ${paint(C.gray, '—')} ${paint(C.cyan, ed.school)} ${paint(C.gray, `(${ed.date})`)}`);
      }
      lines.push('');
    }
    if (section === 'all' && (resume.articles || []).length) {
      lines.push(`  ${paint(C.bold + C.gold, '◈ Featured Publications')}`);
      for (const a of resume.articles) {
        lines.push(`    ${paint(C.green, '•')} ${paint(C.white, a.title)} ${paint(C.gray, `(${a.conference})`)}`);
      }
      lines.push('');
    }
    return lines.join('\n');
  });
  return 0;
}

async function cmdProjectsOrTimeline(kind, opts) {
  const spin = startSpinner(opts, `Fetching ${kind} via MCP...`);
  const { data: profile, cached, latencyMs } = await fetchMcpDataset('profile', opts);
  spin.stop();

  const items = kind === 'timeline' ? profile.timeline || [] : profile.projects || [];
  outputResult(opts, { kind, count: items.length, items }, () => {
    if (kind === 'timeline') {
      return [
        '',
        ReplSkin.toolCard('Engineering Timeline', 'Khalid Naami Milestones (2022–2026)', cached ? 'cache' : `${latencyMs}ms MCP`),
        '',
        ...items.map((t) => `  ${paint(C.bold + C.gold, String(t.year))}  ${paint(C.cyan, '━━')}  ${paint(C.white, t.milestone)}`),
        '',
      ].join('\n');
    }
    return [
      '',
      ReplSkin.toolCard('Flagship Projects', `${items.length} quantitative & AI systems`, cached ? 'cache' : `${latencyMs}ms MCP`),
      '',
      ReplSkin.table(
        ['PROJECT', 'STACK', 'DESCRIPTION', 'URL'],
        items.map((p) => [p.name, (p.technologies || []).join(', '), p.description, p.url]),
        38
      ),
      '',
    ].join('\n');
  });
  return 0;
}

async function cmdMcp(args, opts) {
  const sub = (args[0] || 'discover').toLowerCase();
  if (sub === 'config') {
    const client = (args[1] || 'antigravity').toLowerCase();
    const transport = opts.flags.stdio ? 'stdio' : 'http';
    const snippet = buildMcpClientConfig(client, transport);
    outputResult(opts, { client, transport, endpoint: MCP_ENDPOINT, config: snippet }, () => [
      '',
      ReplSkin.toolCard('MCP Config Generator', `Client: ${client} (${transport})`, MCP_ENDPOINT),
      '',
      snippet.split('\n').map((l) => `  ${paint(C.green, l)}`).join('\n'),
      '',
      ReplSkin.info(`Supported clients: ${paint(C.cyan, 'antigravity · claude-desktop · claude-code · cursor · vscode · windsurf · zed · codex')}`),
      '',
    ].join('\n'));
    return 0;
  }

  if (sub === 'tools') {
    const spin = startSpinner(opts, 'Listing live Code-Mode MCP tools...');
    const { latencyMs, result } = await callRemoteMcp('tools/list');
    spin.stop();
    const tools = result?.tools || [];
    outputResult(opts, { endpoint: MCP_ENDPOINT, latencyMs, count: tools.length, tools }, () => [
      '',
      ReplSkin.toolCard('Live MCP Tools', `${tools.length} read-only Code-Mode tools`, `${latencyMs}ms · ~433 tokens`),
      '',
      ReplSkin.table(['TOOL', 'DESCRIPTION'], tools.map((t) => [t.name, t.description]), 60),
      '',
    ].join('\n'));
    return 0;
  }

  if (sub === 'call') {
    const toolName = args[1];
    if (!toolName) {
      process.stderr.write(ReplSkin.error('Usage: khalidnaami mcp call <toolName> \'{"query":"polars"}\'\n'));
      return 2;
    }
    const rawArgs = args.slice(2).join(' ') || '{}';
    const parsedArgs = JSON.parse(rawArgs);
    const spin = startSpinner(opts, `Invoking ${toolName}...`);
    const { latencyMs, result } = await callRemoteMcp('tools/call', { name: toolName, arguments: parsedArgs });
    spin.stop();
    const payload = result?.structuredContent || unwrapMcpText(result?.content?.[0]?.text || '{}');
    outputResult(opts, { tool: toolName, latencyMs, result: payload }, () => [
      '',
      ReplSkin.toolCard('MCP Tool Call', toolName, `${latencyMs}ms`),
      '',
      JSON.stringify(payload, null, 2).split('\n').map((l) => `  ${paint(C.slate, l)}`).join('\n'),
      '',
    ].join('\n'));
    return 0;
  }

  const spin = startSpinner(opts, `Discovering ${MCP_ENDPOINT}...`);
  const { latencyMs, result } = await callRemoteMcp('server/discover');
  spin.stop();
  outputResult(opts, { endpoint: MCP_ENDPOINT, latencyMs, discovery: result }, () => [
    '',
    ReplSkin.toolCard('Live MCP Discovery', MCP_ENDPOINT, `${latencyMs}ms · read-only`),
    '',
    JSON.stringify(result, null, 2).split('\n').map((l) => `  ${paint(C.cyan, l)}`).join('\n'),
    '',
  ].join('\n'));
  return 0;
}

// ── Quant Finance Commands ──────────────────────────────────────────────────
async function cmdGreeks(args, opts) {
  const S = Number(args[0] ?? 100);
  const K = Number(args[1] ?? 105);
  const days = Number(args[2] ?? 30);
  const iv = Number(args[3] ?? 25);
  const r = Number(args[4] ?? 4.5);
  if ([S, K, days, iv, r].some((n) => !Number.isFinite(n) || S <= 0 || K <= 0 || days <= 0 || iv <= 0)) {
    process.stderr.write(ReplSkin.error('Usage: khalidnaami greeks <spot> <strike> <days> <iv%> [rate%]\nExample: khalidnaami greeks 100 105 30 25 4.5\n'));
    return 2;
  }
  const data = computeBlackScholes(S, K, days, iv, r);
  outputResult(opts, data, () => [
    '',
    ReplSkin.toolCard('Black-Scholes Options Greeks', `S=${S} · K=${K} · T=${days}d · IV=${iv}% · r=${r}%`, '100% offline'),
    '',
    ReplSkin.table(
      ['METRIC', 'CALL', 'PUT'],
      [
        ['Theoretical Price', data.call.price.toFixed(4), data.put.price.toFixed(4)],
        ['Delta (Δ)', data.call.delta.toFixed(4), data.put.delta.toFixed(4)],
        ['Gamma (Γ)', data.call.gamma.toFixed(4), data.put.gamma.toFixed(4)],
        ['Vega (ν / 1% IV)', data.call.vega.toFixed(4), data.put.vega.toFixed(4)],
        ['Theta (Θ / day)', data.call.theta.toFixed(4), data.put.theta.toFixed(4)],
        ['Rho (ρ / 1% r)', data.call.rho.toFixed(4), data.put.rho.toFixed(4)],
        ['Vanna (∂Δ/∂σ)', data.call.vanna.toFixed(4), data.put.vanna.toFixed(4)],
        ['Charm (∂Δ/∂t day)', data.call.charm.toFixed(4), data.put.charm.toFixed(4)],
      ],
      28
    ),
    `\n  ${paint(C.gray, `d1 = ${data.inputs.d1}  ·  d2 = ${data.inputs.d2}  ·  Zero-network pure math engine`)}\n`,
  ].join('\n'));
  return 0;
}

async function cmdKelly(args, opts) {
  const winProb = Number(args[0] ?? 55);
  const ratio = Number(args[1] ?? 1.8);
  const bankroll = Number(opts.flags.bankroll ?? args[2] ?? 10000);
  if (!Number.isFinite(winProb) || !Number.isFinite(ratio) || winProb <= 0 || ratio <= 0) {
    process.stderr.write(ReplSkin.error('Usage: khalidnaami kelly <winProb%> <winLossRatio> [--bankroll 10000]\n'));
    return 2;
  }
  const data = computeKelly(winProb, ratio, bankroll);
  outputResult(opts, data, () => [
    '',
    ReplSkin.toolCard('Kelly Criterion Sizing', `Win=${data.inputs.winProbability}% · Payoff=${ratio}:1 · Bankroll=$${bankroll.toLocaleString()}`, data.positiveEdge ? 'POSITIVE EDGE' : 'NO EDGE'),
    '',
    ReplSkin.table(
      ['STRATEGY', 'FRACTION', 'ALLOCATION', 'RISK PROFILE'],
      [
        ['Full Kelly (1.0x)', `${data.fullKellyPct}%`, `$${data.allocations.full.toLocaleString()}`, 'Max log-growth · high volatility'],
        ['Half Kelly (0.5x)', `${data.halfKellyPct}%`, `$${data.allocations.half.toLocaleString()}`, '75% growth · 50% variance (recommended)'],
        ['Quarter Kelly (0.25x)', `${data.quarterKellyPct}%`, `$${data.allocations.quarter.toLocaleString()}`, 'Institutional drawdown protection'],
      ],
      40
    ),
    `\n  ${ReplSkin.kv('Expected Value / Unit', (data.expectedValuePerUnit >= 0 ? '+' : '') + data.expectedValuePerUnit)}`,
    `  ${ReplSkin.kv('Log Growth / Trade', `${data.geometricGrowthPerBetPct}%`)}\n`,
  ].join('\n'));
  return 0;
}

async function cmdSharpe(args, opts) {
  const raw = (args[0] || '2.1,-0.8,3.4,1.2,-1.5,2.8,1.9,0.5,-0.4,3.1,2.2,1.6').split(',').map(Number).filter(Number.isFinite);
  if (raw.length < 2) {
    process.stderr.write(ReplSkin.error('Usage: khalidnaami sharpe 2.1,-0.8,3.4,1.2,... [--rf 4.5] [--periods 12]\n'));
    return 2;
  }
  const rf = Number(opts.flags.rf ?? 4.5);
  const periods = Number(opts.flags.periods ?? 12);
  const data = computeSharpe(raw, rf, periods);
  outputResult(opts, data, () => {
    const rating = data.sharpeRatio >= 2 ? paint(C.green, 'EXCELLENT (>= 2.0)') : data.sharpeRatio >= 1 ? paint(C.cyan, 'STRONG (>= 1.0)') : paint(C.gold, 'MODERATE (< 1.0)');
    return [
      '',
      ReplSkin.toolCard('Portfolio Risk Metrics', `${data.periods} periods · Rf=${rf}%`, `Sharpe ${data.sharpeRatio}`),
      '',
      ReplSkin.kv('Sharpe Ratio', `${paint(C.bold + C.green, String(data.sharpeRatio))}  (${rating})`),
      ReplSkin.kv('Sortino Ratio', paint(C.cyan, String(data.sortinoRatio))),
      ReplSkin.kv('CAGR (Annualized)', `${data.cagrPct}%`),
      ReplSkin.kv('Annualized Volatility', `${data.annualizedVolatilityPct}%`),
      ReplSkin.kv('Max Drawdown', paint(C.ruby, `-${data.maxDrawdownPct}%`)),
      ReplSkin.kv('Cumulative Return', `${data.totalReturnPct}%`),
      '',
    ].join('\n');
  });
  return 0;
}

async function cmdCompound(args, opts) {
  const principal = Number(args[0] ?? 10000);
  const ratePct = Number(args[1] ?? 12);
  const years = Math.min(50, Math.max(1, Math.trunc(Number(args[2] ?? 10))));
  const monthly = Number(opts.flags.monthly ?? 0);
  const r = ratePct / 100 / 12;

  let bal = principal;
  let contributed = principal;
  const series = [];
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      bal = bal * (1 + r) + monthly;
      contributed += monthly;
    }
    series.push({ year: y, balance: Math.round(bal), contributed: Math.round(contributed), gain: Math.round(bal - contributed) });
  }
  const finalVal = series[series.length - 1].balance;

  outputResult(opts, { principal, ratePct, years, monthly, finalBalance: finalVal, totalContributed: Math.round(contributed), totalGain: Math.round(finalVal - contributed), series }, () => {
    const lines = [
      '',
      ReplSkin.toolCard('Compound Growth Engine', `$${principal.toLocaleString()} @ ${ratePct}% for ${years}y${monthly ? ` + $${monthly}/mo` : ''}`, `Final: $${finalVal.toLocaleString()}`),
      '',
    ];
    const step = years > 12 ? Math.ceil(years / 10) : 1;
    for (const pt of series) {
      if (pt.year % step !== 0 && pt.year !== years) continue;
      const barLen = Math.max(1, Math.round((pt.balance / finalVal) * 34));
      lines.push(
        `  ${paint(C.cyan, `Y${String(pt.year).padStart(2, '0')}`)}  ${paint(C.green, '█'.repeat(barLen).padEnd(34))}  ${paint(C.bold + C.white, `$${pt.balance.toLocaleString()}`)} ${paint(C.gray, `(+ $${pt.gain.toLocaleString()})`)}`
      );
    }
    lines.push('');
    return lines.join('\n');
  });
  return 0;
}

// ── Local AI, Security & Engineering Auditors ───────────────────────────────
async function cmdChat(args, opts) {
  const prompt = args.join(' ').trim();
  const base = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';
  const spin = startSpinner(opts, `Connecting to local Ollama (${base})...`);
  let models = [];
  try {
    const res = await fetch(`${base}/api/tags`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    models = (data.models || []).map((m) => m.name);
  } catch {
    spin.stop();
    const msg = `Ollama not reachable at ${base}. Start Ollama locally (\`ollama serve\`) and retry.`;
    outputResult(opts, { ok: false, error: msg }, () => `\n${ReplSkin.warn(msg)}\n`);
    return 1;
  }
  spin.stop();
  const model = opts.flags.model || models[0];
  if (!model) {
    process.stderr.write(ReplSkin.warn('Ollama is running but has 0 models. Run `ollama pull llama3.2` first.\n'));
    return 1;
  }
  if (!prompt) {
    outputResult(opts, { ok: true, endpoint: base, activeModel: model, availableModels: models }, () => [
      '',
      ReplSkin.toolCard('Local AI (Ollama)', `Connected to ${base}`, `${models.length} models`),
      '',
      ReplSkin.kv('Active Model', model),
      ReplSkin.kv('Installed Models', models.join(', ')),
      '',
      ReplSkin.info(`Ask a question: ${paint(C.green, `khalidnaami chat "Explain Vanna and Charm in options"`)}`),
      '',
    ].join('\n'));
    return 0;
  }

  const res = await fetch(`${base}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, prompt, stream: false }),
  });
  const data = await res.json();
  outputResult(opts, { model, prompt, response: data.response || '' }, () => [
    '',
    ReplSkin.toolCard('Local AI Response', model, '100% private · localhost'),
    '',
    renderMarkdownAnsi(data.response || ''),
    '',
  ].join('\n'));
  return 0;
}

async function cmdBench(opts) {
  const spin = startSpinner(opts, 'Running SHA-256, Prime Sieve & JSON compute benchmarks...');
  // 1. SHA-256 throughput (32 MB)
  const buf = crypto.randomBytes(1024 * 1024);
  const tHash0 = performance.now();
  for (let i = 0; i < 32; i++) crypto.createHash('sha256').update(buf).digest();
  const hashMs = performance.now() - tHash0;
  const shaMbPerSec = Math.round(32 / (hashMs / 1000));

  // 2. Prime Sieve (250k)
  const tSieve0 = performance.now();
  const limit = 250_000;
  const sieve = new Uint8Array(limit + 1);
  let primes = 0;
  for (let i = 2; i <= limit; i++) {
    if (!sieve[i]) {
      primes++;
      for (let j = i * i; j <= limit; j += i) sieve[j] = 1;
    }
  }
  const sieveMs = +(performance.now() - tSieve0).toFixed(2);

  // 3. JSON parse/stringify ops
  const sample = { items: Array.from({ length: 200 }, (_, i) => ({ id: i, v: Math.sin(i), tag: 'quant' })) };
  const tJson0 = performance.now();
  for (let i = 0; i < 150; i++) JSON.parse(JSON.stringify(sample));
  const jsonMs = +(performance.now() - tJson0).toFixed(2);

  spin.stop();
  const ramGb = +(os.totalmem() / 1024 ** 3).toFixed(1);
  const cores = os.cpus().length;
  const tier = ramGb >= 30 && cores >= 8 ? 'S (Workstation AI)' : ramGb >= 15 && cores >= 6 ? 'A (Pro Local AI)' : ramGb >= 7.5 ? 'B (Edge / 7B Quant)' : 'C (Nano / 1B-3B)';
  const llmRec = ramGb >= 30 ? '14B – 32B Q4_K_M' : ramGb >= 15 ? '7B – 14B Q4_K_M' : ramGb >= 7.5 ? '3B – 7B Q4_K_M' : '1B – 3B Q4_K_M';

  const data = { shaMbPerSec, sieveMs, primes, jsonMs, ramGb, cores, tier, recommendedLocalLlm: llmRec };
  outputResult(opts, data, () => [
    '',
    ReplSkin.toolCard('Local Compute Benchmark', `Readiness Tier: ${tier}`, `${cores} cores · ${ramGb}GB RAM`),
    '',
    ReplSkin.kv('SHA-256 Throughput', paint(C.green, `${shaMbPerSec.toLocaleString()} MB/s`)),
    ReplSkin.kv('CPU Prime Sieve (250k)', paint(C.cyan, `${sieveMs} ms (${primes.toLocaleString()} primes)`)),
    ReplSkin.kv('JSON Codec (150x)', paint(C.cyan, `${jsonMs} ms`)),
    ReplSkin.kv('Recommended Local LLM', paint(C.gold, llmRec)),
    '',
  ].join('\n'));
  return 0;
}

const SECRET_RULES = [
  { name: 'AWS Access Key', re: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: 'GitHub Token', re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{36,}\b/g },
  { name: 'OpenAI / Anthropic Key', re: /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{24,}\b/g },
  { name: 'Stripe Live Key', re: /\bsk_live_[0-9a-zA-Z]{24,}\b/g },
  { name: 'Private Key PEM', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
  { name: 'Generic Bearer/JWT', re: /\beyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\b/g },
];

const IGNORE_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', 'target', '.next', '.cache', '.synapse', 'coverage']);

async function cmdScan(args, opts) {
  const targetDir = path.resolve(args[0] || '.');
  const spin = startSpinner(opts, `Scanning ${targetDir} for leaked secrets...`);
  let filesScanned = 0;
  const findings = [];

  function walk(dir) {
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const ent of entries) {
      if (IGNORE_DIRS.has(ent.name)) continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        walk(full);
      } else if (ent.isFile()) {
        try {
          const st = fs.statSync(full);
          if (st.size > 512 * 1024) continue;
          const content = fs.readFileSync(full, 'utf8');
          if (content.includes('\0')) continue;
          filesScanned++;
          const lines = content.split(/\r?\n/);
          lines.forEach((line, idx) => {
            for (const rule of SECRET_RULES) {
              rule.re.lastIndex = 0;
              const m = rule.re.exec(line);
              if (m) {
                const raw = m[0];
                const redacted = raw.length > 10 ? `${raw.slice(0, 6)}…${raw.slice(-4)}` : '***';
                findings.push({ file: path.relative(targetDir, full), line: idx + 1, type: rule.name, match: redacted });
              }
            }
          });
        } catch {
          // Skip unreadable
        }
      }
    }
  }
  walk(targetDir);
  spin.stop();

  outputResult(opts, { targetDir, filesScanned, leaksFound: findings.length, clean: findings.length === 0, findings }, () => {
    const status = findings.length === 0 ? 'CLEAN · 0 LEAKS' : `${findings.length} POTENTIAL LEAKS`;
    const lines = [
      '',
      ReplSkin.toolCard('Secret Leak Scanner', `Scanned ${filesScanned} files`, status),
      '',
    ];
    if (!findings.length) {
      lines.push(ReplSkin.success('Zero leaked API keys, tokens, or private keys detected.'));
    } else {
      lines.push(ReplSkin.table(['TYPE', 'FILE', 'LINE', 'REDACTED'], findings.map((f) => [f.type, f.file, String(f.line), f.match]), 40));
    }
    lines.push('');
    return lines.join('\n');
  });
  return findings.length === 0 ? 0 : 1;
}

async function cmdAudit(args, opts) {
  const rawUrl = args[0] || SITE_ORIGIN;
  const url = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  const spin = startSpinner(opts, `Auditing Security Headers & SEO/GEO on ${url}...`);
  const t0 = performance.now();
  const res = await fetch(url, { headers: { 'User-Agent': `khalidnaami-cli/${CLI_VERSION}` } });
  const html = await res.text();
  const latencyMs = Math.round(performance.now() - t0);
  const origin = new URL(url).origin;

  const [robotsRes, llmsRes] = await Promise.all([
    fetch(`${origin}/robots.txt`).catch(() => null),
    fetch(`${origin}/llms.txt`).catch(() => null),
  ]);
  spin.stop();

  const h = res.headers;
  const secChecks = [
    ['Strict-Transport-Security', Boolean(h.get('strict-transport-security'))],
    ['Content-Security-Policy', Boolean(h.get('content-security-policy')) || /http-equiv=["']Content-Security-Policy["']/i.test(html)],
    ['X-Content-Type-Options', Boolean(h.get('x-content-type-options'))],
    ['X-Frame-Options', Boolean(h.get('x-frame-options')) || /frame-ancestors/i.test(h.get('content-security-policy') || '')],
    ['Referrer-Policy', Boolean(h.get('referrer-policy')) || /name=["']referrer["']/i.test(html)],
    ['Permissions-Policy', Boolean(h.get('permissions-policy'))],
  ];
  const seoChecks = [
    ['<title> tag', /<title[^>]*>[^<]+<\/title>/i.test(html)],
    ['Meta description', /name=["']description["']/i.test(html)],
    ['Canonical URL', /rel=["']canonical["']/i.test(html)],
    ['JSON-LD Schema', /type=["']application\/ld\+json["']/i.test(html)],
    ['robots.txt', Boolean(robotsRes?.ok)],
    ['llms.txt (AI/GEO)', Boolean(llmsRes?.ok)],
  ];

  const secScore = Math.round((secChecks.filter((x) => x[1]).length / secChecks.length) * 100);
  const seoScore = Math.round((seoChecks.filter((x) => x[1]).length / seoChecks.length) * 100);
  const total = Math.round((secScore + seoScore) / 2);
  const grade = total >= 95 ? 'A+' : total >= 85 ? 'A' : total >= 75 ? 'B' : total >= 60 ? 'C' : 'D';

  const data = {
    url,
    httpStatus: res.status,
    latencyMs,
    grade,
    overallScore: total,
    securityScore: secScore,
    seoGeoScore: seoScore,
    security: Object.fromEntries(secChecks),
    seoGeo: Object.fromEntries(seoChecks),
  };

  outputResult(opts, data, () => [
    '',
    ReplSkin.toolCard('Live Security & SEO/GEO Audit', url, `Grade ${grade} · ${total}/100 · ${latencyMs}ms`),
    '',
    ReplSkin.kv('Security Headers Score', paint(secScore >= 80 ? C.green : C.gold, `${secScore} / 100`)),
    ReplSkin.kv('SEO & GEO/AI Score', paint(seoScore >= 80 ? C.green : C.gold, `${seoScore} / 100`)),
    '',
    ReplSkin.table(
      ['CATEGORY', 'CHECK', 'STATUS'],
      [
        ...secChecks.map(([k, ok]) => ['Security', k, ok ? 'PASS' : 'MISSING']),
        ...seoChecks.map(([k, ok]) => ['SEO / GEO', k, ok ? 'PASS' : 'MISSING']),
      ],
      34
    ),
    '',
  ].join('\n'));
  return 0;
}

async function cmdHash(args, opts) {
  const filePath = args[0];
  if (!filePath || !fs.existsSync(filePath)) {
    process.stderr.write(ReplSkin.error('Usage: khalidnaami hash <file> [--algo sha256|sha512] [--verify <expectedHex>]\n'));
    return 2;
  }
  const algo = String(opts.flags.algo || 'sha256').toLowerCase();
  const hash = crypto.createHash(algo);
  await new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .on('data', (chunk) => hash.update(chunk))
      .on('end', resolve)
      .on('error', reject);
  });
  const digest = hash.digest('hex');
  const expected = opts.flags.verify ? String(opts.flags.verify).toLowerCase().trim() : null;
  const verified = expected ? digest === expected : null;

  outputResult(opts, { file: path.resolve(filePath), algorithm: algo, digest, verified }, () => [
    '',
    ReplSkin.toolCard('Cryptographic Hash', path.basename(filePath), algo.toUpperCase()),
    '',
    ReplSkin.kv('File', path.resolve(filePath)),
    ReplSkin.kv(algo.toUpperCase(), paint(C.cyan, digest)),
    verified !== null ? (verified ? ReplSkin.success('Integrity VERIFIED — digest matches expected hash.') : ReplSkin.error('Integrity MISMATCH — digest does NOT match!')) : '',
    '',
  ].join('\n'));
  return verified === false ? 1 : 0;
}

async function cmdTree(args, opts) {
  const root = path.resolve(args[0] || '.');
  const maxDepth = Number(opts.flags.depth || 3);
  const langCounts = {};
  let totalFiles = 0;
  let totalLoc = 0;
  const treeLines = [];

  function walk(dir, prefix, depth) {
    if (depth > maxDepth) return;
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }).filter((e) => !IGNORE_DIRS.has(e.name)); } catch { return; }
    entries.sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name));
    entries.slice(0, 40).forEach((ent, idx) => {
      const isLast = idx === Math.min(entries.length, 40) - 1;
      const conn = isLast ? '└── ' : '├── ';
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        treeLines.push(`  ${paint(C.gray, prefix + conn)}${paint(C.bold + C.cyan, ent.name + '/')}`);
        walk(full, prefix + (isLast ? '    ' : '│   '), depth + 1);
      } else {
        totalFiles++;
        const ext = path.extname(ent.name).toLowerCase() || '(no ext)';
        langCounts[ext] = (langCounts[ext] || 0) + 1;
        try {
          const st = fs.statSync(full);
          if (st.size < 256 * 1024) {
            const text = fs.readFileSync(full, 'utf8');
            if (!text.includes('\0')) totalLoc += text.split('\n').length;
          }
        } catch {
          // Ignore
        }
        treeLines.push(`  ${paint(C.gray, prefix + conn)}${paint(C.white, ent.name)}`);
      }
    });
  }
  walk(root, '', 1);
  const topLangs = Object.entries(langCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);

  outputResult(opts, { root, totalFiles, totalLoc, languages: Object.fromEntries(topLangs) }, () => [
    '',
    ReplSkin.toolCard('Codebase Topology', path.basename(root), `${totalFiles} files · ${totalLoc.toLocaleString()} LOC`),
    '',
    ...treeLines.slice(0, 60),
    treeLines.length > 60 ? paint(C.gray, `  … (${treeLines.length - 60} more entries truncated)`) : '',
    '',
    `  ${paint(C.bold + C.gold, 'Top Extensions:')} ${topLangs.map(([k, v]) => `${paint(C.cyan, k)}:${paint(C.white, String(v))}`).join('  ')}`,
    '',
  ].join('\n'));
  return 0;
}

// ── Terminal Games (Chess, EN/FR/AR Quiz, Real-Time 2048) ───────────────────
async function cmdChess(args, opts) {
  let board = boardFromStrings(INIT_BOARD);
  const singleMove = opts.flags.move || (args[0] && /^[a-h][1-8][a-h][1-8]$/.test(args[0]) ? args[0] : null);

  if (singleMove || opts.format !== 'text' || !process.stdin.isTTY) {
    const mvStr = String(singleMove || 'e2e4').toLowerCase();
    const from = sqToCoord(mvStr.slice(0, 2));
    const to = sqToCoord(mvStr.slice(2, 4));
    const legal = generateLegalMoves(board, 'w');
    const chosen = from && to ? legal.find((m) => m.fr === from[0] && m.fc === from[1] && m.tr === to[0] && m.tc === to[1]) : null;
    if (!chosen) {
      process.stderr.write(ReplSkin.error(`Illegal move: ${mvStr}. Example: e2e4\n`));
      return 2;
    }
    board = applyMove(board, chosen);
    const ai = pickAiMove(board, 2);
    const aiStr = ai ? `${coordToSq(ai.fr, ai.fc)}${coordToSq(ai.tr, ai.tc)}` : null;
    if (ai) board = applyMove(board, ai);
    outputResult(opts, { yourMove: mvStr, aiMove: aiStr, fen: boardToFen(board, 'w') }, () => [
      '',
      ReplSkin.toolCard('Neural Chess', `You: ${mvStr} · AI: ${aiStr || 'none'}`, 'Alpha-Beta depth 2'),
      '',
      renderChessBoard(board, ai || chosen),
      '',
    ].join('\n'));
    return 0;
  }

  process.stdout.write(`\n${ReplSkin.toolCard('Neural Chess', 'Interactive TrueColor Alpha-Beta Chess', 'Type e2e4 or quit')}\n\n${renderChessBoard(board)}\n\n`);
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  let last = null;
  await new Promise((resolve) => {
    const ask = () => rl.question(`  ${paint(C.green, 'Your move (e.g. e2e4, or quit):')} `, (ans) => {
      const s = ans.trim().toLowerCase();
      if (!s || s === 'quit' || s === 'exit' || s === 'q') { rl.close(); resolve(); return; }
      const from = sqToCoord(s.slice(0, 2));
      const to = sqToCoord(s.slice(2, 4));
      const legal = generateLegalMoves(board, 'w');
      const mv = from && to ? legal.find((m) => m.fr === from[0] && m.fc === from[1] && m.tr === to[0] && m.tc === to[1]) : null;
      if (!mv) {
        process.stdout.write(ReplSkin.warn('Illegal move. Try standard UCI like e2e4, g1f3.\n'));
        ask();
        return;
      }
      board = applyMove(board, mv);
      const ai = pickAiMove(board, 2);
      if (!ai) {
        process.stdout.write(`\n${renderChessBoard(board, mv)}\n\n${ReplSkin.success('Checkmate / Stalemate — You win!')}\n`);
        saveArcadeStats({ chessWins: loadArcadeStats().chessWins + 1 });
        rl.close();
        resolve();
        return;
      }
      board = applyMove(board, ai);
      last = ai;
      const aiNotation = `${coordToSq(ai.fr, ai.fc)}${coordToSq(ai.tr, ai.tc)}`;
      process.stdout.write(`\n  ${paint(C.gold, `AI plays ${aiNotation}`)}\n\n${renderChessBoard(board, last)}\n\n`);
      ask();
    });
    ask();
  });
  return 0;
}

const QUIZ_BANK = {
  en: [
    { q: 'Which second-order Greek measures sensitivity of Delta to changes in Implied Volatility?', opts: ['Gamma', 'Vanna', 'Charm', 'Theta'], a: 1 },
    { q: 'In Black-Scholes, what does Charm (∂Δ/∂t) measure?', opts: ['Rate of Delta decay over time', 'Interest rate sensitivity', 'Convexity of Vega', 'Skew slope'], a: 0 },
    { q: 'Why does Code-Mode MCP expose 2 meta-tools instead of 30+ individual tools?', opts: ['Faster DNS', 'Drastically lower LLM context token footprint', 'Bigger JSON payloads', 'Requires WebSockets'], a: 1 },
    { q: 'What is Half-Kelly compared to Full-Kelly in portfolio sizing?', opts: ['50% growth, 50% variance', '75% of growth rate with 50% of variance', 'Higher drawdown risk', 'Zero edge required'], a: 1 },
    { q: 'Why is Polars significantly faster than single-threaded Pandas on large datasets?', opts: ['Uses Python GIL', 'Rust Apache Arrow columnar engine + SIMD + lazy query optimization', 'Runs in CSS', 'No memory allocation'], a: 1 },
  ],
  fr: [
    { q: 'Quel grec du second ordre mesure la sensibilité du Delta à la volatilité implicite ?', opts: ['Gamma', 'Vanna', 'Charm', 'Rhô'], a: 1 },
    { q: 'Pourquoi le mode Code-Mode MCP n’expose-t-il que 2 outils en lecture seule ?', opts: ['Réduire fortement le coût en tokens du contexte LLM', 'Bloquer HTTPS', 'Supprimer JSON-RPC', 'Augmenter la latence'], a: 0 },
    { q: 'Quel moteur rend Polars ultra-rapide en finance quantitative ?', opts: ['PHP', 'Rust + Apache Arrow + exécution paresseuse multi-thread', 'jQuery', 'SQLite seul'], a: 1 },
  ],
  ar: [
    { q: 'أي معامل يوناني (Greek) من الدرجة الثانية يقيس حساسية Delta لتغير التقلب الضمني (IV)؟', opts: ['Gamma', 'Vanna', 'Theta', 'Rho'], a: 1 },
    { q: 'لماذا يعتمد خادم Code-Mode MCP على أداتين فقط بدلاً من 30 أداة؟', opts: ['لتقليل استهلاك التوكنز في سياق الذكاء الاصطناعي بشكل كبير', 'لزيادة حجم الملفات', 'لإلغاء JSON', 'لإبطاء الاستجابة'], a: 0 },
    { q: 'ما هي ميزة Half-Kelly مقارنة بـ Full-Kelly في إدارة المخاطر؟', opts: ['يحقق 75% من معدل النمو بنصف التقلب والمخاطرة', 'يضاعف الخسارة', 'يحتاج لإنترنت دائم', 'لا يعتمد على الاحتمالات'], a: 0 },
  ],
};

async function cmdQuiz(args, opts) {
  const lang = String(opts.flags.lang || args[0] || 'en').toLowerCase();
  const bank = QUIZ_BANK[lang] || QUIZ_BANK.en;
  if (opts.format !== 'text' || !process.stdin.isTTY) {
    outputResult(opts, { lang, count: bank.length, questions: bank.map(({ q, opts: choices }) => ({ q, choices })) }, () => '');
    return 0;
  }
  const stats = loadArcadeStats();
  process.stdout.write(`\n${ReplSkin.toolCard('Quant & AI Quiz Arena', `Language: ${lang.toUpperCase()} · ${bank.length} questions`, `Best: ${stats.bestQuiz}`)}\n\n`);
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  let score = 0;
  for (let i = 0; i < bank.length; i++) {
    const item = bank[i];
    process.stdout.write(`  ${paint(C.bold + C.cyan, `Q${i + 1}.`)} ${paint(C.white, item.q)}\n`);
    item.opts.forEach((o, idx) => process.stdout.write(`      ${paint(C.gold, `${idx + 1})`)} ${paint(C.slate, o)}\n`));
    const ans = await new Promise((res) => rl.question(`  ${paint(C.green, 'Answer (1-4):')} `, res));
    if (Number(ans.trim()) - 1 === item.a) {
      score++;
      process.stdout.write(`${ReplSkin.success('Correct!')}\n\n`);
    } else {
      process.stdout.write(`${ReplSkin.error(`Wrong — correct answer: ${item.opts[item.a]}`)}\n\n`);
    }
  }
  rl.close();
  if (score > stats.bestQuiz) saveArcadeStats({ bestQuiz: score });
  process.stdout.write(`${ReplSkin.info(`Final Score: ${paint(C.bold + C.gold, `${score} / ${bank.length}`)}`)}\n\n`);
  return 0;
}

async function cmd2048(opts) {
  if (opts.format !== 'text' || !process.stdin.isTTY) {
    outputResult(opts, { game: '2048', bestScore: loadArcadeStats().best2048, hint: 'Run interactively in a TTY terminal.' }, () => ReplSkin.info('Run `khalidnaami 2048` in an interactive terminal to play!'));
    return 0;
  }
  const grid = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  let score = 0;
  let best = loadArcadeStats().best2048;

  const spawnTile = () => {
    const empty = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (grid[r][c] === 0) empty.push([r, c]);
    if (!empty.length) return;
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    grid[r][c] = Math.random() < 0.9 ? 2 : 4;
  };
  const slideRow = (row) => {
    const vals = row.filter(Boolean);
    const out = [];
    for (let i = 0; i < vals.length; i++) {
      if (vals[i] === vals[i + 1]) {
        const merged = vals[i] * 2;
        score += merged;
        out.push(merged);
        i++;
      } else out.push(vals[i]);
    }
    while (out.length < 4) out.push(0);
    return out;
  };
  const move = (dir) => {
    const prev = JSON.stringify(grid);
    if (dir === 'left') {
      for (let r = 0; r < 4; r++) grid[r] = slideRow(grid[r]);
    } else if (dir === 'right') {
      for (let r = 0; r < 4; r++) grid[r] = slideRow(grid[r].slice().reverse()).reverse();
    } else if (dir === 'up') {
      for (let c = 0; c < 4; c++) {
        const col = slideRow([grid[0][c], grid[1][c], grid[2][c], grid[3][c]]);
        for (let r = 0; r < 4; r++) grid[r][c] = col[r];
      }
    } else if (dir === 'down') {
      for (let c = 0; c < 4; c++) {
        const col = slideRow([grid[3][c], grid[2][c], grid[1][c], grid[0][c]]).reverse();
        for (let r = 0; r < 4; r++) grid[r][c] = col[r];
      }
    }
    if (JSON.stringify(grid) !== prev) spawnTile();
    if (score > best) { best = score; saveArcadeStats({ best2048: best }); }
  };

  const tileColor = (v) => {
    const map = {
      0: [30, 41, 59], 2: [51, 65, 85], 4: [30, 90, 120], 8: [16, 130, 110],
      16: [22, 163, 74], 32: [202, 138, 4], 64: [234, 88, 12], 128: [220, 38, 38],
      256: [190, 24, 93], 512: [147, 51, 234], 1024: [37, 99, 235], 2048: [255, 214, 36],
    };
    const rgb = map[v] || [255, 56, 92];
    const txt = v === 0 ? '  ·   ' : String(v).padStart(4).padEnd(6);
    const fgCol = v === 2048 ? fg(15, 23, 42) : fg(248, 250, 252);
    return `${bg(...rgb)}${fgCol}${C.bold}${txt}${C.reset}`;
  };

  const render = () => {
    process.stdout.write('\x1b[2J\x1b[0f');
    const lines = [
      '',
      ReplSkin.toolCard('Terminal 2048', `Score: ${score}  ·  Best: ${best}`, 'Arrows / WASD · Q to quit'),
      '',
    ];
    for (let r = 0; r < 4; r++) {
      lines.push('    ' + grid[r].map(tileColor).join(' '));
      lines.push('');
    }
    process.stdout.write(lines.join('\n'));
  };

  spawnTile();
  spawnTile();
  render();

  readline.emitKeypressEvents(process.stdin);
  const prevRaw = process.stdin.isRaw;
  if (process.stdin.setRawMode) process.stdin.setRawMode(true);

  await new Promise((resolve) => {
    const onKey = (_, key = {}) => {
      if (key.name === 'q' || key.name === 'escape' || (key.ctrl && key.name === 'c')) {
        process.stdin.off('keypress', onKey);
        if (process.stdin.setRawMode) process.stdin.setRawMode(Boolean(prevRaw));
        process.stdout.write(`\n${ReplSkin.info(`2048 session ended — Final Score: ${score} (Best: ${best})`)}\n\n`);
        resolve();
        return;
      }
      if (key.name === 'up' || key.name === 'w') move('up');
      else if (key.name === 'down' || key.name === 's') move('down');
      else if (key.name === 'left' || key.name === 'a') move('left');
      else if (key.name === 'right' || key.name === 'd') move('right');
      render();
    };
    process.stdin.on('keypress', onKey);
  });
  return 0;
}

// ── System, Brand & Maintenance Commands ────────────────────────────────────
async function cmdOpen(args, opts) {
  const routes = {
    home: `${SITE_ORIGIN}/`,
    blog: `${SITE_ORIGIN}/blog/`,
    books: `${SITE_ORIGIN}/books/`,
    resume: `${SITE_ORIGIN}/resume/`,
    media: `${SITE_ORIGIN}/media/`,
    games: `${SITE_ORIGIN}/games/`,
    mcp: `${SITE_ORIGIN}/mcp/`,
    cli: `${SITE_ORIGIN}/cli/`,
    github: 'https://github.com/khalid-naami',
    kronvex: 'https://kronvex.org',
  };
  const key = (args[0] || 'home').toLowerCase();
  const url = routes[key] || (key.startsWith('http') ? key : `${SITE_ORIGIN}/${key}/`);
  if (opts.format === 'text') {
    const opener = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
    spawn(opener[0], opener[1], { detached: true, stdio: 'ignore' }).unref();
  }
  outputResult(opts, { page: key, url, opened: opts.format === 'text' }, () => `\n${ReplSkin.success(`Opened ${paint(C.cyan, url)}`)}\n`);
  return 0;
}

const ALL_TOP_COMMANDS = [
  'doctor', 'profile', 'search', 'blog', 'books', 'resume', 'experience', 'education',
  'projects', 'timeline', 'mcp', 'greeks', 'kelly', 'sharpe', 'compound', 'chat', 'bench',
  'scan', 'audit', 'hash', 'tree', 'chess', 'quiz', '2048', 'open', 'completion',
  'crest', 'theme', 'skill-md', 'cache', 'update', 'help',
];

async function cmdCompletion(args, opts) {
  const shell = (args[0] || (process.platform === 'win32' ? 'pwsh' : 'bash')).toLowerCase();
  const cmds = ALL_TOP_COMMANDS.join(' ');
  const script =
    shell === 'pwsh' || shell === 'powershell'
      ? `Register-ArgumentCompleter -Native -CommandName khalidnaami,kn -ScriptBlock {\n  param($wordToComplete)\n  @('${ALL_TOP_COMMANDS.join("','")}') | Where-Object { $_ -like "$wordToComplete*" } | ForEach-Object { [System.Management.Automation.CompletionResult]::new($_, $_, 'ParameterValue', $_) }\n}`
      : shell === 'zsh'
        ? `#compdef khalidnaami kn\n_khalidnaami() { _arguments "1:command:(${cmds})"; }\ncompdef _khalidnaami khalidnaami kn`
        : `complete -W "${cmds}" khalidnaami kn`;
  outputResult(opts, { shell, script }, () => `${script}\n`);
  return 0;
}

async function cmdTheme(args, opts) {
  const requested = (args[0] || '').toLowerCase();
  if (!requested) {
    outputResult(opts, { active: ACTIVE_THEME, available: Object.keys(THEMES).map((k) => ({ name: k, label: THEMES[k].label })) }, () => [
      '',
      ReplSkin.toolCard('TrueColor Brand Themes', `Active: ${ACTIVE_THEME}`, '4 palettes'),
      '',
      ...Object.values(THEMES).map((t) => `  ${t.name === ACTIVE_THEME ? paint(C.green, '●') : paint(C.gray, '○')} ${paint(C.bold + C.white, t.name.padEnd(12))} ${paint(C.slate, t.label)}`),
      '',
      ReplSkin.info(`Switch theme: ${paint(C.cyan, 'khalidnaami theme obsidian')}`),
      '',
    ].join('\n'));
    return 0;
  }
  if (!THEMES[requested]) {
    process.stderr.write(ReplSkin.error(`Unknown theme "${requested}". Choose: ${Object.keys(THEMES).join(', ')}\n`));
    return 2;
  }
  ACTIVE_THEME = requested;
  saveTheme(requested);
  outputResult(opts, { active: ACTIVE_THEME, label: THEMES[ACTIVE_THEME].label }, () => `\n${renderHeroHeader(ACTIVE_THEME)}\n\n${ReplSkin.success(`Theme switched to ${paint(C.bold + C.gold, ACTIVE_THEME)}`)}\n`);
  return 0;
}

async function cmdCache(args, opts) {
  const sub = (args[0] || 'status').toLowerCase();
  if (sub === 'clear') {
    let removed = 0;
    if (fs.existsSync(CACHE_DIR)) {
      for (const f of fs.readdirSync(CACHE_DIR)) {
        fs.unlinkSync(path.join(CACHE_DIR, f));
        removed++;
      }
    }
    outputResult(opts, { cleared: true, removed }, () => `\n${ReplSkin.success(`Cleared ${removed} cached MCP datasets from ${CACHE_DIR}`)}\n`);
    return 0;
  }
  const files = fs.existsSync(CACHE_DIR) ? fs.readdirSync(CACHE_DIR) : [];
  outputResult(opts, { cacheDir: CACHE_DIR, files }, () => [
    '',
    ReplSkin.toolCard('Offline MCP Cache', CACHE_DIR, `${files.length} files · 10m TTL`),
    '',
    files.length ? ReplSkin.kv('Cached Datasets', files.join(', ')) : ReplSkin.info('Cache is empty. Run `khalidnaami profile` or `blog` to populate.'),
    '',
  ].join('\n'));
  return 0;
}

async function cmdUpdate(opts) {
  const selfUrl = `${SITE_ORIGIN}/cli/khalidnaami.mjs`;
  const target = path.join(KN_HOME, 'bin', 'khalidnaami.mjs');
  const spin = startSpinner(opts, `Downloading latest khalidnaami.mjs from ${selfUrl}...`);
  const res = await fetch(selfUrl, { headers: { 'User-Agent': `khalidnaami-cli/${CLI_VERSION}` } });
  if (!res.ok) {
    spin.stop();
    throw new Error(`Update download failed: HTTP ${res.status}`);
  }
  const code = await res.text();
  spin.stop();
  ensureDir(path.dirname(target));
  fs.writeFileSync(target, code, 'utf8');
  const sha256 = crypto.createHash('sha256').update(code).digest('hex');
  outputResult(opts, { updated: true, target, bytes: Buffer.byteLength(code), sha256 }, () => [
    '',
    ReplSkin.success(`Updated khalidnaami CLI at ${paint(C.cyan, target)}`),
    ReplSkin.kv('SHA-256', sha256),
    '',
  ].join('\n'));
  return 0;
}

// ── Main Dispatcher ─────────────────────────────────────────────────────────
export async function dispatch(argv) {
  const opts = parseArgs(argv);
  const [rawCmd, ...rest] = opts.positionals;
  const cmd = rawCmd ? rawCmd.replace(/^\//, '').toLowerCase() : '';

  if (opts.flags.version || cmd === 'version') {
    outputResult(opts, { name: CLI_NAME, alias: CLI_ALIAS, version: CLI_VERSION, capabilities: CLI_CAPABILITIES, theme: ACTIVE_THEME, node: process.version }, () => `${CLI_NAME} v${CLI_VERSION} (${os.platform()}/${os.arch()} · Node ${process.version})`);
    return 0;
  }
  if (opts.flags.help || cmd === 'help') {
    process.stdout.write(renderMainHelp());
    return 0;
  }
  if (!cmd) {
    if (!process.stdin.isTTY) { process.stdout.write(renderMainHelp()); return 0; }
    return runRepl();
  }

  try {
    switch (cmd) {
      case 'doctor': case 'status': return await cmdDoctor(opts);
      case 'profile': case 'bio': case 'whoami': return await cmdProfile(opts);
      case 'search': return await cmdSearch(rest, opts);
      case 'blog': case 'articles': return await cmdBlog(rest, opts);
      case 'books': case 'library': return await cmdBooks(rest, opts);
      case 'resume': case 'cv': return await cmdResume('all', opts);
      case 'experience': return await cmdResume('experience', opts);
      case 'education': return await cmdResume('education', opts);
      case 'projects': return await cmdProjectsOrTimeline('projects', opts);
      case 'timeline': return await cmdProjectsOrTimeline('timeline', opts);
      case 'mcp': return await cmdMcp(rest, opts);
      case 'greeks': case 'bs': return await cmdGreeks(rest, opts);
      case 'kelly': return await cmdKelly(rest, opts);
      case 'sharpe': case 'sortino': return await cmdSharpe(rest, opts);
      case 'compound': return await cmdCompound(rest, opts);
      case 'chat': return await cmdChat(rest, opts);
      case 'bench': return await cmdBench(opts);
      case 'scan': return await cmdScan(rest, opts);
      case 'audit': return await cmdAudit(rest, opts);
      case 'hash': return await cmdHash(rest, opts);
      case 'tree': return await cmdTree(rest, opts);
      case 'chess': return await cmdChess(rest, opts);
      case 'quiz': return await cmdQuiz(rest, opts);
      case '2048': case 'arcade': case 'game': return await cmd2048(opts);
      case 'open': return await cmdOpen(rest, opts);
      case 'completion': return await cmdCompletion(rest, opts);
      case 'crest': case 'logo': {
        outputResult(opts, { emblem: 'Khalid Naami KN Quant Lattice', theme: ACTIVE_THEME, version: CLI_VERSION }, () =>
          `\n${renderQuantCrest()}\n\n${renderHeroHeader(ACTIVE_THEME)}\n\n  ${paint(C.gold, '◈')} ${paint(C.slate, 'Khalid Naami — Founder of KRONVEX · Quantitative Finance · Systems & AI')}\n`
        );
        return 0;
      }
      case 'theme': return await cmdTheme(rest, opts);
      case 'cache': return await cmdCache(rest, opts);
      case 'update': return await cmdUpdate(opts);
      case 'skill-md': case 'skill': {
        const md = buildAgentSkillMarkdown();
        outputResult(opts, { name: 'khalidnaami-cli', version: CLI_VERSION, markdown: md }, () => md);
        return 0;
      }
      default:
        process.stderr.write(ReplSkin.error(`Unknown command: "${rawCmd}". Run \`khalidnaami --help\` for all ${CLI_CAPABILITIES} capabilities.\n`));
        return 2;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (opts.format === 'json') process.stdout.write(JSON.stringify({ ok: false, error: message }, null, 2) + '\n');
    else if (opts.format === 'stream-json') emitStreamEvent('error', { error: message });
    else process.stderr.write(ReplSkin.error(message) + '\n');
    return 1;
  }
}

// ── Stateful Interactive REPL ───────────────────────────────────────────────
const REPL_COMMANDS = [...ALL_TOP_COMMANDS, '/crest', '/theme', '/json', '/help', '/clear', '/exit'];

async function runRepl() {
  process.stdout.write(ReplSkin.banner());
  let jsonMode = false;
  let history = [];
  if (fs.existsSync(HISTORY_FILE)) {
    try { history = fs.readFileSync(HISTORY_FILE, 'utf8').split('\n').filter(Boolean).slice(-120).reverse(); } catch { /* ignore */ }
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    history,
    historySize: 120,
    completer: (line) => {
      const hits = REPL_COMMANDS.filter((c) => c.startsWith(line.trim()));
      return [hits.length ? hits : REPL_COMMANDS, line];
    },
  });

  const printPromptBar = () => {
    const theme = THEMES[ACTIVE_THEME] || THEMES.quant;
    const accentRgb = fg(...theme.accent);
    process.stdout.write(`${ReplSkin.statusFooter(jsonMode)}\n`);
    rl.setPrompt(`  ${paint(accentRgb, '❯')}${jsonMode ? paint(C.gold, ' [json]') : ''} `);
    rl.prompt();
  };

  printPromptBar();

  return new Promise((resolve) => {
    rl.on('line', async (rawLine) => {
      const line = rawLine.trim();
      if (!line) { rl.prompt(); return; }
      if (line === 'exit' || line === 'quit' || line === '/exit') { rl.close(); return; }
      if (line === 'clear' || line === '/clear') {
        process.stdout.write('\x1b[2J\x1b[0f');
        process.stdout.write(ReplSkin.banner());
        printPromptBar();
        return;
      }
      if (line === '/json') {
        jsonMode = !jsonMode;
        process.stdout.write(`\n${ReplSkin.info(`JSON agent mode ${jsonMode ? paint(C.green, 'ENABLED') : paint(C.slate, 'DISABLED')}`)}\n\n`);
        printPromptBar();
        return;
      }
      try { ensureDir(path.dirname(HISTORY_FILE)); fs.appendFileSync(HISTORY_FILE, line + '\n', 'utf8'); } catch { /* ignore */ }

      const tokens = splitReplLine(line);
      if (jsonMode && !tokens.includes('--json')) tokens.push('--json');
      const baseCmd = (tokens[0] || '').replace(/^\//, '').toLowerCase();
      const needsExclusiveStdin = ['chess', 'quiz', '2048', 'arcade', 'game'].includes(baseCmd) && !tokens.includes('--json');
      if (needsExclusiveStdin) rl.pause();
      await dispatch(tokens);
      if (needsExclusiveStdin) rl.resume();
      printPromptBar();
    });

    rl.on('close', () => {
      process.stdout.write(`\n${ReplSkin.info('Session closed. "He who owns the data, owns the market."')}\n`);
      resolve(0);
    });
  });
}

const invokedDirectly =
  process.argv[1] &&
  (path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')) ||
    process.argv[1].endsWith('khalidnaami.mjs') ||
    process.argv[1].endsWith('khalidnaami') ||
    process.argv[1].endsWith('kn'));

if (invokedDirectly) {
  process.exitCode = await dispatch(process.argv.slice(2));
}
