#!/usr/bin/env node
/**
 * Khalid Naami Official Terminal CLI (khalidnaami / kn) — v2.1.0
 * 100% Native CLI for khalidnaami.com & mcp.khalidnaami.com/mcp
 *
 * Zero Dependencies · Pure Node.js >= 18 · Cross-Platform (Windows / macOS / Linux)
 * - Signature KN Quant-Lattice TrueColor Logo + Crisp 3D KHALID NAAMI Wordmark + 4 Themes
 * - Stateful Interactive ReplSkin (Tab Autocomplete, Persistent History, /json Toggle)
 * - Live Code-Mode MCP Client (https://mcp.khalidnaami.com/mcp) + 10-Min Offline Cache
 * - Full khalidnaami.com Mirror: Profile, 26 Research Articles, 200 Books, Resume, Projects, Timeline
 * - Intelligence Knowledge Graph (/intelligence), Zoro AI Research Assistant (/chat), Mewtwo Arcade (/game)
 * - Offline Quantitative Finance Engine (Black-Scholes Greeks + Vanna/Charm, Kelly Criterion, Sharpe/Sortino)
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
export const CLI_VERSION = '2.1.0';
export const CLI_CAPABILITIES = 22;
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
  purple: fg(192, 132, 252),
  bronze: fg(212, 144, 86),
  white: fg(248, 250, 252),
  slate: fg(175, 190, 210),
  gray: fg(108, 122, 145),
};

const paint = (color, text) => `${color}${text}${C.reset}`;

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

// ── Signature KN Quant-Lattice Logo (Preserved) + Crisp KHALID NAAMI Wordmark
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
    `${cyan('██')}  ${white('██')}${green('◢◤')} ${white('██◣')}  ${cyan('██')}  `,
    `${azure('██')}  ${white('███')}  ${white('██')}${gold('◥◣')} ${azure('██')}  `,
    `${azure('██')}  ${white('██')}${ruby('◥◣')} ${white('██')} ${white('██')}${azure('██')}  `,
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

const ANSI_SHADOW_KHALID = [
  '██╗  ██╗ ██╗  ██╗  █████╗  ██╗      ██╗ ██████╗ ',
  '██║ ██╔╝ ██║  ██║ ██╔══██╗ ██║      ██║ ██╔══██╗',
  '█████╔╝  ███████║ ███████║ ██║      ██║ ██║  ██║',
  '██╔═██╗  ██╔══██║ ██╔══██║ ██║      ██║ ██║  ██║',
  '██║  ██╗ ██║  ██║ ██║  ██║ ███████╗ ██║ ██████╔╝',
  '╚═╝  ╚═╝ ╚═╝  ╚═╝ ╚═╝  ╚═╝ ╚══════╝ ╚═╝ ╚═════╝ ',
];

const ANSI_SHADOW_NAAMI = [
  '███╗   ██╗  █████╗   █████╗  ███╗   ███╗ ██╗',
  '████╗  ██║ ██╔══██╗ ██╔══██╗ ████╗ ████║ ██║',
  '██╔██╗ ██║ ███████║ ███████║ ██╔████╔██║ ██║',
  '██║╚██╗██║ ██╔══██║ ██╔══██║ ██║╚██╔╝██║ ██║',
  '██║ ╚████║ ██║  ██║ ██║  ██║ ██║ ╚═╝ ██║ ██║',
  '╚═╝  ╚═══╝ ╚═╝  ╚═╝ ╚═╝  ╚═╝ ╚═╝     ╚═╝ ╚═╝',
];

function colorizeWordRows(rows, themeName = ACTIVE_THEME, forceColor = false) {
  const theme = THEMES[themeName] || THEMES.quant;
  const colorEnabled = USE_COLOR || forceColor;
  const fgRgb = (r, g, b) => (colorEnabled ? `\x1b[38;2;${r};${g};${b}m` : '');
  const rst = colorEnabled ? '\x1b[0m' : '';
  const totalCols = Math.max(1, ...rows.map((r) => r.length));

  return rows.map((row) => {
    let out = '';
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === ' ') {
        out += ' ';
      } else if (ch === '█') {
        const [rr, gg, bb] = interpolateStops(theme.stops, c / totalCols);
        out += `${fgRgb(rr, gg, bb)}█`;
      } else {
        const [rr, gg, bb] = interpolateStops(theme.stops, c / totalCols);
        out += `${fgRgb(Math.round(rr * 0.55), Math.round(gg * 0.55), Math.round(bb * 0.55))}${ch}`;
      }
    }
    return out + rst;
  });
}

export function renderHeroHeader(themeName = ACTIVE_THEME, forceColor = false) {
  const cols = process.stdout.columns || 120;
  const emblemLines = renderQuantLatticeMini(forceColor);

  if (cols >= 118) {
    const combined = ANSI_SHADOW_KHALID.map((l, i) => `${l}   ${ANSI_SHADOW_NAAMI[i]}`);
    const wordLines = colorizeWordRows(combined, themeName, forceColor);
    const out = [];
    for (let i = 0; i < emblemLines.length; i++) {
      const right = i === 0 ? '' : wordLines[i - 1] || '';
      out.push(`  ${emblemLines[i]}   ${right}`);
    }
    return out.join('\n');
  }

  // Standard / compact terminal (< 118 cols): crisp 2-line stacked KHALID / NAAMI right beside the logo
  const topWord = colorizeWordRows(ANSI_SHADOW_KHALID, themeName, forceColor);
  const botWord = colorizeWordRows(ANSI_SHADOW_NAAMI, themeName, forceColor);
  const stacked = [...topWord, ...botWord];
  const out = [];
  for (let i = 0; i < stacked.length; i++) {
    const emblemIdx = i - 2;
    const left = emblemIdx >= 0 && emblemIdx < emblemLines.length ? emblemLines[emblemIdx] : ' '.repeat(18);
    out.push(`  ${left}   ${stacked[i]}`);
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

    const noticeText = `khalidnaami.com · 26 Articles · 200 Books · Zoro AI · Mewtwo Game · MCP`;
    const padNotice = Math.max(0, w - 5 - noticeText.length);

    return [
      '',
      renderHeroHeader(ACTIVE_THEME),
      '',
      `  ${paint(goldRgb, '◈')} ${paint(C.bold + C.white, 'KHALID NAAMI')} ${paint(C.gray, '·')} ${paint(C.slate, 'Founder & CEO of KRONVEX · Quantitative Finance · AI & Systems')}`,
      `  ${paint(C.gray, '  "He who owns the data, owns the market."')}`,
      '',
      `${paint(C.slate, '  Explore khalidnaami.com from your terminal:')}`,
      `  ${paint(C.gray, '1.')} Archive:  ${paint(accentRgb, 'profile')}, ${paint(accentRgb, 'blog')}, ${paint(accentRgb, 'books')}, ${paint(accentRgb, 'resume')}, ${paint(accentRgb, 'projects')}, ${paint(accentRgb, 'timeline')}`,
      `  ${paint(C.gray, '2.')} AI & Lab: ${paint(secRgb, 'zoro "polars"')}, ${paint(secRgb, 'graph')}, ${paint(secRgb, 'search "macro"')}, ${paint(secRgb, 'greeks 100 105 30 25 4.5')}, ${paint(secRgb, 'game')}`,
      `  ${paint(C.gray, '3.')} MCP & UI: ${paint(goldRgb, 'doctor')}, ${paint(goldRgb, 'mcp config')}, ${paint(goldRgb, '/help')} · ${paint(goldRgb, '/json')} · ${paint(goldRgb, '/crest')} · ${paint(goldRgb, '/theme')}`,
      '',
      `  ${paint(borderRgb, `╭${'─'.repeat(w - 2)}╮`)}`,
      `  ${paint(borderRgb, '│')} ${paint(C.ruby, '●')} ${paint(C.white, noticeText)}${' '.repeat(padNotice)}${paint(borderRgb, '│')}`,
      `  ${paint(borderRgb, `╰${'─'.repeat(w - 2)}╯`)}`,
      '',
      `  ${paint(C.gray, `Workspace: ${shortCwd()}`)}   ${paint(C.gray, '│')}   ${paint(secRgb, `v${CLI_VERSION}`)}   ${paint(C.gray, '│')}   ${paint(C.green, 'mcp.khalidnaami.com/mcp')}   ${paint(C.gray, '│')}   ${paint(accentRgb, `theme:${ACTIVE_THEME}`)}`,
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
    if (plain.length > w - 5) {
      const budget = Math.max(8, w - 8 - toolLabel.length - (meta ? meta.length + 4 : 0));
      detailStr = detail.length > budget ? `${detail.slice(0, budget - 1)}…` : detail;
    }
    const visLen = `◈ ${toolLabel}  ${detailStr}${meta ? `  (${meta})` : ''}`.length;
    const pad = Math.max(0, w - 5 - visLen);
    return [
      `  ${paint(borderRgb, `╭${'─'.repeat(w - 2)}╮`)}`,
      `  ${paint(borderRgb, '│')} ${paint(accentRgb, '◈')} ${paint(C.bold + C.white, toolLabel)}  ${paint(C.slate, detailStr)}${meta ? `  ${paint(C.gold, `(${meta})`)}` : ''}${' '.repeat(pad)} ${paint(borderRgb, '│')}`,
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
  return { bestMewtwoScore: 0, bestWave: 1, gamesPlayed: 0 };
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
description: Official Khalid Naami Terminal CLI (khalidnaami / kn v${CLI_VERSION}) — 22-capability zero-dependency Node.js CLI native to khalidnaami.com with deterministic --json output, live Code-Mode MCP (mcp.khalidnaami.com/mcp), 26 research articles, 200 books, resume, Intelligence Graph, Zoro AI RAG search, Mewtwo arcade, and offline Black-Scholes Greeks / Kelly / Sharpe engine.
---

# Khalid Naami Official Terminal CLI (\`khalidnaami\` / \`kn\` v${CLI_VERSION})

## Install (Zero Dependencies, Node.js >= 18)
- Windows (PowerShell): \`irm https://khalidnaami.com/cli/install.ps1 | iex\`
- macOS / Linux: \`curl -fsSL https://khalidnaami.com/cli/install.sh | sh\`

## Deterministic Agent Commands (Pass \`--json\` or \`--output-format stream-json\`)
- \`khalidnaami doctor --json\` — Live edge check of khalidnaami.com, mcp.khalidnaami.com/health & RSS
- \`khalidnaami profile --json\` — Verified bio, philosophy, KRONVEX pillars & contact emails
- \`khalidnaami search "<query>" --json\` — Live Code-Mode MCP search across 26 articles, 200 books, resume & projects
- \`khalidnaami zoro "<question>" --json\` — Zoro AI archive research query with sourced article excerpts & URLs
- \`khalidnaami blog [list|read <slug|#>|tags|stats] --json\` — List/read articles or inspect tags & archive stats
- \`khalidnaami books [all|read|toread|search <q>|random] --json\` — Query the 200-book library
- \`khalidnaami resume --json\` / \`experience\` / \`education\` / \`articles\` — Structured CV
- \`khalidnaami graph [tag] --json\` — Intelligence Knowledge Graph connecting topics & articles
- \`khalidnaami greeks <S> <K> <days> <iv%> [r%] --json\` — Offline Black-Scholes-Merton + Vanna/Charm
- \`khalidnaami kelly <winProb%> <ratio> --json\` — Kelly Criterion optimal position sizing
- \`khalidnaami sharpe <r1,r2,...> --rf 4.5 --json\` — Sharpe, Sortino, Volatility, Max Drawdown & CAGR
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
    items.map(([c, d]) => `    ${paint(accent, c.padEnd(36))} ${paint(C.slate, d)}`).join('\n');

  return [
    '',
    renderHeroHeader(ACTIVE_THEME),
    '',
    `  ${paint(C.bold + C.white, `khalidnaami / kn v${CLI_VERSION}`)} ${paint(C.gray, '—')} ${paint(C.slate, `${CLI_CAPABILITIES} khalidnaami.com Capabilities · Live MCP · Offline Quant · 0 Deps`)}`,
    `  ${paint(C.gray, 'Global flags:')} ${paint(sec, '--json')} · ${paint(sec, '--output-format stream-json')} · ${paint(sec, '--no-cache')} · ${paint(sec, '--version')}`,
    section('KHALIDNAAMI.COM ARCHIVE (LIVE VIA MCP)', [
      ['khalidnaami / kn', 'Launch TrueColor interactive ReplSkin with Tab completion & /json'],
      ['profile | about', 'Verified bio, philosophy, KRONVEX pillars & expertise'],
      ['contact', 'Direct research emails & verified official links'],
      ['blog [list|read <slug|#>|tags|stats]', 'Browse 26 articles, read full Markdown, inspect tags & stats'],
      ['books [all|read|toread|search|random]', 'Query the 200-book library or get a random book recommendation'],
      ['resume | experience | education', 'Structured CV, engineering roles & academic background'],
      ['articles', 'Featured publications & technical papers'],
      ['projects | timeline', 'Flagship projects & 2022-2026 engineering milestones'],
    ]),
    section('INTELLIGENCE, ZORO AI & MEWTWO GAME', [
      ['search "<query>"', 'Live Code-Mode MCP search across articles, books, resume & projects'],
      ['zoro "<question>"', 'Zoro AI Research Assistant — sourced excerpts from khalidnaami.com'],
      ['graph [tag]', 'Intelligence Knowledge Graph of topic clusters & article links'],
      ['game | mewtwo', 'Play Mewtwo Pokéball Collector right in your terminal (TrueColor)'],
    ]),
    section('QUANTITATIVE FINANCE ENGINE (100% OFFLINE)', [
      ['greeks <S> <K> <days> <iv%> [r%]', 'Black-Scholes Call/Put + Delta, Gamma, Vega, Theta, Rho, Vanna, Charm'],
      ['kelly <win%> <ratio> [--bankroll]', 'Full, Half & Quarter Kelly sizing + expected log-growth rate'],
      ['sharpe <r1,r2,...> [--rf 4.5]', 'Annualized Sharpe, Sortino, Volatility, Max Drawdown & CAGR'],
    ]),
    section('MCP GATEWAY, DIAGNOSTICS & SYSTEM', [
      ['doctor', 'Live latency check of khalidnaami.com, MCP gateway & RSS feed'],
      ['mcp [discover|tools|call|config]', 'Inspect mcp.khalidnaami.com/mcp & generate configs for 8 AI agents'],
      ['open [page]', 'Launch any khalidnaami.com page in your default browser'],
      ['crest | theme [name]', 'Display large KN Quant-Lattice logo or switch 4 TrueColor themes'],
      ['completion [pwsh|bash|zsh]', 'Generate native OS shell Tab-completion script'],
      ['skill-md | cache | update', 'Export agent SKILL.md, manage local cache, or self-update'],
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
    { name: 'Blog RSS', url: `${SITE_ORIGIN}/blog/rss.xml` },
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
    cliVersion: CLI_VERSION,
    theme: ACTIVE_THEME,
  };

  outputResult(opts, { ok: results.every((r) => r.ok), host, checks: results }, () => {
    const lines = [
      '',
      ReplSkin.toolCard('Doctor', 'Live khalidnaami.com & MCP Diagnostics', `${host.platform} · Node ${host.node}`),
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
    return [
      '',
      ReplSkin.toolCard('Verified Profile', `${id.name || 'Khalid Naami'} — ${id.role || 'Founder & CEO of KRONVEX'}`, cached ? 'cache' : `${latencyMs}ms MCP`),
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
    ].join('\n');
  });
  return 0;
}

async function cmdContact(opts) {
  const spin = startSpinner(opts, 'Fetching official contact details...');
  const { data, cached, latencyMs } = await fetchMcpDataset('profile', opts);
  spin.stop();
  const id = data.identity || {};
  const contact = {
    emails: id.emails || { personal: 'research@khalidnaami.com', kronvex: 'research@kronvex.org' },
    links: id.links || {},
    contactPage: `${SITE_ORIGIN}/contact/`,
  };
  outputResult(opts, contact, () => [
    '',
    ReplSkin.toolCard('Contact & Official Links', 'Khalid Naami — Verified Channels', cached ? 'cache' : `${latencyMs}ms MCP`),
    '',
    ReplSkin.kv('Personal Research', paint(C.green, contact.emails.personal)),
    ReplSkin.kv('KRONVEX Inquiries', paint(C.green, contact.emails.kronvex)),
    ReplSkin.kv('Website', paint(C.cyan, contact.links.website || SITE_ORIGIN)),
    ReplSkin.kv('KRONVEX', paint(C.cyan, contact.links.kronvex || 'https://kronvex.org')),
    ReplSkin.kv('GitHub', paint(C.cyan, contact.links.github || 'https://github.com/khalid-naami')),
    ReplSkin.kv('X / Twitter', paint(C.cyan, contact.links.x || 'https://x.com/khalidnaami0')),
    ReplSkin.kv('LinkedIn', paint(C.cyan, contact.links.linkedin || 'https://www.linkedin.com/in/khalid-naami/')),
    ReplSkin.kv('KRONVEX LinkedIn', paint(C.cyan, 'https://www.linkedin.com/company/kronvex-org/')),
    ReplSkin.kv('YouTube', paint(C.cyan, contact.links.youtube || 'https://www.youtube.com/@khalid-naami')),
    '',
  ].join('\n'));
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
      lines.push(ReplSkin.warn('No matching records found in khalidnaami.com archive.'));
    } else {
      matches.forEach((m, i) => {
        const tag = paint(C.gold, `[${String(m.type || 'ITEM').toUpperCase()}]`);
        lines.push(`  ${paint(C.cyan, String(i + 1).padStart(2) + '.')} ${tag} ${paint(C.bold + C.white, m.title || m.slug || '')}`);
        if (m.snippet || m.summary) lines.push(`      ${paint(C.slate, String(m.snippet || m.summary).slice(0, 114))}`);
        if (m.url) lines.push(`      ${paint(C.gray, m.url)}`);
      });
    }
    lines.push('');
    return lines.join('\n');
  });
  return 0;
}

// ── Zoro AI Terminal Research Assistant (mirrors khalidnaami.com/chat) ──────
async function cmdZoro(args, opts) {
  const question = args.join(' ').trim();
  if (!question) {
    process.stderr.write(ReplSkin.error('Usage: khalidnaami zoro "<your question about Khalid Naami or his research>"\n'));
    return 2;
  }
  const spin = startSpinner(opts, `Zoro AI retrieving verified sources for "${question}"...`);
  const { latencyMs, result } = await callRemoteMcp('tools/call', {
    name: 'khalidnaami_search',
    arguments: { query: question, limit: 5 },
  });
  const parsed = result?.structuredContent || unwrapMcpText(result?.content?.[0]?.text || '{}');
  const matches = parsed?.results || [];

  // Pull full excerpt from top blog match if available
  const topBlog = matches.find((m) => m.type === 'blog' && (m.slug || m.url));
  const topSlug = topBlog ? topBlog.slug || topBlog.url?.match(/\/blog\/([^/]+)/)?.[1] : null;
  let excerpt = null;
  if (topBlog && topSlug) {
    try {
      const { result: postRes } = await callRemoteMcp('tools/call', {
        name: 'khalidnaami_query',
        arguments: { dataset: 'post', slug: topSlug },
      });
      const postData = postRes?.structuredContent || unwrapMcpText(postRes?.content?.[0]?.text || '{}');
      const body = String(postData?.content || postData?.markdown || '');
      const paras = body.split(/\r?\n\r?\n/).map((p) => p.replace(/[#>*`]/g, '').replace(/\s+/g, ' ').trim()).filter((p) => p.length > 60);
      const qTerms = question.toLowerCase().split(/\s+/).filter((t) => t.length > 2);
      const bestPara = paras.find((p) => qTerms.some((t) => p.toLowerCase().includes(t))) || paras[0] || '';
      if (bestPara) excerpt = bestPara.slice(0, 420) + (bestPara.length > 420 ? '…' : '');
    } catch {
      // Fallback to search snippets
    }
  }
  spin.stop();

  const payload = {
    assistant: 'Zoro AI (khalidnaami.com/chat)',
    question,
    latencyMs,
    groundedSources: matches.length,
    topExcerpt: excerpt,
    sources: matches.map((m) => ({ type: m.type, title: m.title, url: m.url, snippet: m.snippet || m.summary || '' })),
  };

  outputResult(opts, payload, () => {
    const lines = [
      '',
      ReplSkin.toolCard('Zoro AI Research Assistant', `Question: "${question}"`, `${matches.length} verified sources · ${latencyMs}ms`),
      '',
    ];
    if (!matches.length) {
      lines.push(ReplSkin.warn('No directly matching articles found. Try broader terms like "polars", "numba", "repo", "bonds", or "kronvex".'));
    } else {
      if (excerpt && topBlog) {
        lines.push(`  ${paint(C.bold + C.green, '◈ Grounded Synthesis')} ${paint(C.gray, `from "${topBlog.title}"`)}`);
        lines.push(`  ${paint(C.white, excerpt)}`);
        lines.push('');
      }
      lines.push(`  ${paint(C.bold + C.gold, '◈ Verified Citations from khalidnaami.com')}`);
      matches.forEach((m, i) => {
        const label = m.title || m.degree || m.school || m.slug || 'Archive Entry';
        lines.push(`    ${paint(C.cyan, `[${i + 1}]`)} ${paint(C.bold + C.white, label)} ${paint(C.gray, `(${m.type})`)}`);
        if (m.snippet || m.summary) lines.push(`        ${paint(C.slate, String(m.snippet || m.summary).slice(0, 110))}`);
        if (m.url) lines.push(`        ${paint(C.gray, m.url)}`);
      });
    }
    lines.push('');
    lines.push(ReplSkin.info(`Full interactive RAG chat: ${paint(C.cyan, 'https://khalidnaami.com/chat/')}`));
    lines.push('');
    return lines.join('\n');
  });
  return 0;
}

// ── Intelligence Knowledge Graph (mirrors khalidnaami.com/intelligence) ─────
async function cmdGraph(args, opts) {
  const focusTag = args.join(' ').trim().toLowerCase();
  const spin = startSpinner(opts, 'Building Intelligence Knowledge Graph from 26 articles...');
  const { data: blog, cached, latencyMs } = await fetchMcpDataset('blog', opts);
  spin.stop();

  const posts = blog.posts || [];
  const tagMap = new Map();
  const edges = new Map();

  for (const p of posts) {
    const tags = (p.tags || []).map((t) => String(t).trim()).filter(Boolean);
    for (const t of tags) {
      if (!tagMap.has(t)) tagMap.set(t, []);
      tagMap.get(t).push(p);
    }
    for (let i = 0; i < tags.length; i++) {
      for (let j = i + 1; j < tags.length; j++) {
        const pair = [tags[i], tags[j]].sort().join(' ↔ ');
        edges.set(pair, (edges.get(pair) || 0) + 1);
      }
    }
  }

  const clusters = [...tagMap.entries()]
    .map(([tag, list]) => ({ tag, count: list.length, posts: list.map((p) => ({ slug: p.slug, title: p.title, url: p.url })) }))
    .sort((a, b) => b.count - a.count);

  const topEdges = [...edges.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([pair, weight]) => ({ pair, weight }));

  if (focusTag) {
    const matched = clusters.filter((c) => c.tag.toLowerCase().includes(focusTag));
    outputResult(opts, { focusTag, clusters: matched }, () => {
      const lines = [
        '',
        ReplSkin.toolCard('Intelligence Graph', `Topic Focus: "${focusTag}"`, `${matched.length} matching clusters`),
        '',
      ];
      if (!matched.length) {
        lines.push(ReplSkin.warn(`No topic node matched "${focusTag}". Run \`khalidnaami graph\` to see all clusters.`));
      } else {
        for (const c of matched) {
          lines.push(`  ${paint(C.bold + C.gold, `◉ [${c.tag}]`)} ${paint(C.gray, `(${c.count} linked articles)`)}`);
          c.posts.forEach((p, idx) => {
            const branch = idx === c.posts.length - 1 ? '└──' : '├──';
            lines.push(`    ${paint(C.cyan, branch)} ${paint(C.white, p.title)}`);
            lines.push(`        ${paint(C.gray, p.url)}`);
          });
          lines.push('');
        }
      }
      return lines.join('\n');
    });
    return 0;
  }

  outputResult(opts, { totalArticles: posts.length, totalTopics: clusters.length, topClusters: clusters.slice(0, 12), strongestLinks: topEdges }, () => {
    const maxCount = clusters[0]?.count || 1;
    const lines = [
      '',
      ReplSkin.toolCard('Intelligence Knowledge Graph', `${posts.length} Articles · ${clusters.length} Topic Nodes`, cached ? 'cache' : `${latencyMs}ms MCP`),
      '',
      `  ${paint(C.bold + C.gold, '◈ Top Research Clusters')}`,
    ];
    for (const c of clusters.slice(0, 10)) {
      const bar = '█'.repeat(Math.max(2, Math.round((c.count / maxCount) * 24)));
      lines.push(`    ${paint(C.cyan, c.tag.padEnd(26))} ${paint(C.green, bar.padEnd(24))} ${paint(C.white, `${c.count} articles`)}`);
    }
    if (topEdges.length) {
      lines.push('');
      lines.push(`  ${paint(C.bold + C.gold, '◈ Strongest Topic Co-Occurrences')}`);
      for (const e of topEdges) {
        lines.push(`    ${paint(C.amber, '◈')} ${paint(C.white, e.pair)} ${paint(C.gray, `(${e.weight} shared articles)`)}`);
      }
    }
    lines.push('');
    lines.push(ReplSkin.info(`Inspect a cluster: ${paint(C.green, 'khalidnaami graph python')}  ·  Web D3 Graph: ${paint(C.gray, 'https://khalidnaami.com/intelligence/')}`));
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

  if (sub === 'tags') {
    spin.stop();
    const counts = {};
    for (const p of posts) for (const t of p.tags || []) counts[t] = (counts[t] || 0) + 1;
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    outputResult(opts, { totalTags: sorted.length, tags: Object.fromEntries(sorted) }, () => [
      '',
      ReplSkin.toolCard('Blog Tags', `${sorted.length} topics across ${posts.length} articles`, cached ? 'cache' : `${latencyMs}ms MCP`),
      '',
      ReplSkin.table(['TAG', 'ARTICLES'], sorted.map(([t, n]) => [t, String(n)]), 40),
      '',
    ].join('\n'));
    return 0;
  }

  if (sub === 'stats') {
    spin.stop();
    const totalWords = posts.reduce((s, p) => s + (p.wordCount || 0), 0);
    const totalMin = posts.reduce((s, p) => s + (p.readingTimeMin || 0), 0);
    const avgWords = Math.round(totalWords / Math.max(1, posts.length));
    const stats = { totalArticles: posts.length, totalWords, avgWordsPerArticle: avgWords, totalReadingMinutes: totalMin, latestDate: posts[0]?.date || null };
    outputResult(opts, stats, () => [
      '',
      ReplSkin.toolCard('Blog Archive Statistics', 'khalidnaami.com/blog', `${posts.length} articles`),
      '',
      ReplSkin.kv('Published Articles', stats.totalArticles),
      ReplSkin.kv('Total Word Count', stats.totalWords.toLocaleString()),
      ReplSkin.kv('Average Words / Post', stats.avgWordsPerArticle.toLocaleString()),
      ReplSkin.kv('Total Reading Time', `${stats.totalReadingMinutes} minutes (~${(stats.totalReadingMinutes / 60).toFixed(1)} hrs)`),
      ReplSkin.kv('Latest Dispatch', stats.latestDate),
      '',
    ].join('\n'));
    return 0;
  }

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
      ReplSkin.info(`Read: ${paint(C.green, 'khalidnaami blog read 1')}  ·  Tags: ${paint(C.cyan, 'blog tags')}  ·  Stats: ${paint(C.gold, 'blog stats')}`),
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
  const allBooks = [...(books.alreadyRead || []), ...(books.toRead || [])];

  if (sub === 'random' || sub === 'pick') {
    const pick = allBooks[Math.floor(Math.random() * allBooks.length)];
    outputResult(opts, { pick, totalLibrary: allBooks.length }, () => [
      '',
      ReplSkin.toolCard('Curated Book Pick', pick?.title || 'N/A', pick?.status === 'already-read' ? 'ALREADY READ' : 'TO READ'),
      '',
      ReplSkin.kv('Title', pick?.title),
      ReplSkin.kv('Author', pick?.author),
      ReplSkin.kv('Shelf', pick?.status === 'already-read' ? 'khalidnaami.com/books/already-read' : 'khalidnaami.com/books/to-read'),
      '',
    ].join('\n'));
    return 0;
  }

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
    list = allBooks.filter((b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q));
    label = `Search "${q}" (${list.length})`;
  } else {
    list = allBooks;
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
    list.length > shown.length ? `\n  ${paint(C.gray, `Showing ${shown.length} of ${list.length}. Try \`books read\`, \`books toread\`, \`books search <q>\`, or \`books random\`.`)}` : '',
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
    section === 'articles' ? { articles: resume.articles } :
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
    if ((section === 'all' || section === 'articles') && (resume.articles || []).length) {
      lines.push(`  ${paint(C.bold + C.gold, '◈ Featured Publications')}`);
      for (const a of resume.articles) {
        lines.push(`    ${paint(C.green, '•')} ${paint(C.white, a.title)} ${paint(C.gray, `(${a.conference})`)}`);
        if (a.url) lines.push(`      ${paint(C.gray, a.url)}`);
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

// ── Mewtwo Pokéball Collector Terminal Game (Alternate Screen, Zero Flicker)
async function cmdGame(opts) {
  const stats = loadArcadeStats();
  if (opts.format !== 'text' || !process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
    outputResult(
      opts,
      {
        game: 'Mewtwo Pokéball Collector',
        webUrl: `${SITE_ORIGIN}/game/`,
        bestScore: stats.bestMewtwoScore,
        bestWave: stats.bestWave,
        gamesPlayed: stats.gamesPlayed,
        controls: 'Left/Right Arrows or A/D to move Mewtwo, Q to quit',
      },
      () => ReplSkin.info(`Run \`khalidnaami game\` in an interactive terminal to play Mewtwo Pokéball Collector! (Best: ${stats.bestMewtwoScore})`)
    );
    return 0;
  }

  const cols = process.stdout.columns || 100;
  const rows = process.stdout.rows || 30;
  const W = Math.min(72, Math.max(48, Math.floor(cols * 0.68)));
  const H = Math.min(20, Math.max(14, rows - 9));
  const pad = ' '.repeat(Math.max(2, Math.floor((cols - (W + 2)) / 2)));
  const topPad = '\n'.repeat(Math.max(1, Math.floor((rows - H - 6) / 2)));

  let px = Math.floor(W / 2);
  let score = 0;
  let lives = 3;
  let combo = 0;
  let wave = 1;
  let best = stats.bestMewtwoScore;
  let items = [];
  let running = true;
  const stars = Array.from({ length: 22 }, (_, i) => ({
    x: ((i * 19 + 7) % (W - 2)) + 1,
    y: (i * 7 + 2) % (H - 2),
  }));

  return new Promise((resolve) => {
    readline.emitKeypressEvents(process.stdin);
    const prevRaw = process.stdin.isRaw;
    process.stdin.setRawMode(true);
    process.stdin.resume();
    // Switch to Alternate Screen Buffer & hide cursor (locked viewport, zero scrollback)
    process.stdout.write('\x1b[?1049h\x1b[?25l\x1b[2J');

    const cleanup = () => {
      if (!running) return;
      running = false;
      clearInterval(loop);
      process.stdin.removeListener('keypress', onKey);
      process.stdin.setRawMode(Boolean(prevRaw));
      process.stdout.write('\x1b[?25h\x1b[?1049l');
      const finalBest = Math.max(best, score);
      saveArcadeStats({
        bestMewtwoScore: finalBest,
        bestWave: Math.max(stats.bestWave, wave),
        gamesPlayed: stats.gamesPlayed + 1,
      });
      process.stdout.write(`\n${ReplSkin.toolCard('Mewtwo Pokéball Collector — Game Over', `Final Score: ${score} · Wave ${wave}`, `Best: ${finalBest}`)}\n\n`);
      resolve(0);
    };

    const onKey = (_, key) => {
      if (!key) return;
      if (key.name === 'q' || key.name === 'escape' || (key.ctrl && key.name === 'c')) return cleanup();
      if (key.name === 'left' || key.name === 'a') px = Math.max(2, px - 3);
      else if (key.name === 'right' || key.name === 'd') px = Math.min(W - 3, px + 3);
    };
    process.stdin.on('keypress', onKey);

    const loop = setInterval(() => {
      wave = 1 + Math.floor(score / 120);
      const spawnChance = Math.min(0.42, 0.16 + wave * 0.025);
      if (Math.random() < spawnChance) {
        const roll = Math.random();
        const kind = roll < 0.14 ? 'master' : roll < 0.36 ? 'shadow' : 'ball';
        items.push({ x: 2 + Math.floor(Math.random() * (W - 4)), y: 0, kind });
      }

      const next = [];
      for (const it of items) {
        it.y += 0.42 + Math.min(0.45, wave * 0.045);
        if (Math.floor(it.y) >= H - 1) {
          if (Math.abs(it.x - px) <= 2) {
            if (it.kind === 'shadow') {
              lives--;
              combo = 0;
            } else {
              combo++;
              const mult = Math.min(4, 1 + Math.floor(combo / 4));
              score += (it.kind === 'master' ? 50 : 10) * mult;
              if (score > best) best = score;
            }
          } else if (it.kind === 'ball') {
            combo = 0;
          }
        } else {
          next.push(it);
        }
      }
      items = next;
      if (lives <= 0) return cleanup();

      const grid = Array.from({ length: H }, () => Array(W).fill(' '));
      for (const s of stars) grid[s.y][s.x] = '.';
      for (const it of items) {
        const r = Math.floor(it.y);
        if (r >= 0 && r < H && it.x >= 0 && it.x < W) grid[r][it.x] = it.kind;
      }

      const hearts = '♥'.repeat(lives) + '♡'.repeat(Math.max(0, 3 - lives));
      let frame = `\x1b[H${topPad}${pad}${paint(C.purple, '◈ MEWTWO POKÉBALL COLLECTOR')}   ${paint(C.gold, `SCORE:${score}`)}   ${paint(C.green, `WAVE:${wave}`)}   ${paint(C.cyan, `x${Math.max(1, combo)}`)}   ${paint(C.ruby, hearts)}   ${paint(C.gray, '[←/→ · A/D · Q]')}\x1b[K\n`;
      frame += `${pad}${paint(C.azure, `╔${'═'.repeat(W)}╗`)}\x1b[K\n`;
      for (let r = 0; r < H; r++) {
        let rowStr = '';
        for (let c = 0; c < W; c++) {
          if (r === H - 1 && Math.abs(c - px) <= 1) {
            if (c === px - 1) rowStr += paint(C.purple, '◢');
            else if (c === px) rowStr += paint(C.bold + C.white, 'M');
            else rowStr += paint(C.purple, '◣');
          } else {
            const cell = grid[r][c];
            if (cell === 'ball') rowStr += paint(C.ruby, '◉');
            else if (cell === 'master') rowStr += paint(C.gold, '★');
            else if (cell === 'shadow') rowStr += paint(C.amber, '✖');
            else if (cell === '.') rowStr += paint(C.gray, '·');
            else rowStr += ' ';
          }
        }
        frame += `${pad}${paint(C.azure, '║')}${rowStr}${paint(C.azure, '║')}\x1b[K\n`;
      }
      frame += `${pad}${paint(C.azure, `╚${'═'.repeat(W)}╝`)}\x1b[K\n`;
      frame += `${pad}${paint(C.ruby, '◉')} Pokéball (+10)   ${paint(C.gold, '★')} Master Ball (+50)   ${paint(C.amber, '✖')} Shadow Orb (-1 ♥)   ${paint(C.gray, `BEST: ${best}`)}\x1b[K\n`;
      process.stdout.write(frame);
    }, 65);
  });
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
    `\n  ${paint(C.gray, `d1 = ${data.inputs.d1}  ·  d2 = ${data.inputs.d2}  ·  Project: github.com/khalid-naami/black-scholes-option`)}\n`,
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
    ReplSkin.toolCard('Kelly Criterion Sizing', `Win=${data.inputs.winProbability}% · Payoff=${ratio}:1 · $${bankroll.toLocaleString()}`, data.positiveEdge ? 'POSITIVE EDGE' : 'NO EDGE'),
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

// ── MCP Inspector & System Commands ─────────────────────────────────────────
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

async function cmdOpen(args, opts) {
  const routes = {
    home: `${SITE_ORIGIN}/`,
    about: `${SITE_ORIGIN}/about/`,
    contact: `${SITE_ORIGIN}/contact/`,
    blog: `${SITE_ORIGIN}/blog/`,
    books: `${SITE_ORIGIN}/books/already-read/`,
    resume: `${SITE_ORIGIN}/resume/experience/`,
    media: `${SITE_ORIGIN}/media/interviews/`,
    intelligence: `${SITE_ORIGIN}/intelligence/`,
    graph: `${SITE_ORIGIN}/intelligence/`,
    chat: `${SITE_ORIGIN}/chat/`,
    zoro: `${SITE_ORIGIN}/chat/`,
    game: `${SITE_ORIGIN}/game/`,
    mewtwo: `${SITE_ORIGIN}/game/`,
    mcp: `${SITE_ORIGIN}/mcp/`,
    cli: `${SITE_ORIGIN}/cli/`,
    github: 'https://github.com/khalid-naami',
    linkedin: 'https://www.linkedin.com/in/khalid-naami/',
    x: 'https://x.com/khalidnaami0',
    kronvex: 'https://kronvex.org',
    'kronvex-linkedin': 'https://www.linkedin.com/company/kronvex-org/',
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
  'doctor', 'profile', 'about', 'contact', 'search', 'zoro', 'blog', 'books',
  'resume', 'experience', 'education', 'articles', 'projects', 'timeline',
  'graph', 'game', 'greeks', 'kelly', 'sharpe', 'mcp', 'open', 'completion',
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
      case 'profile': case 'about': case 'bio': case 'whoami': return await cmdProfile(opts);
      case 'contact': return await cmdContact(opts);
      case 'search': return await cmdSearch(rest, opts);
      case 'zoro': case 'ask': case 'chat': return await cmdZoro(rest, opts);
      case 'blog': return await cmdBlog(rest, opts);
      case 'books': case 'library': return await cmdBooks(rest, opts);
      case 'resume': case 'cv': return await cmdResume('all', opts);
      case 'experience': return await cmdResume('experience', opts);
      case 'education': return await cmdResume('education', opts);
      case 'articles': return await cmdResume('articles', opts);
      case 'projects': return await cmdProjectsOrTimeline('projects', opts);
      case 'timeline': return await cmdProjectsOrTimeline('timeline', opts);
      case 'graph': case 'intelligence': return await cmdGraph(rest, opts);
      case 'game': case 'mewtwo': case 'play': case 'arcade': return await cmdGame(opts);
      case 'greeks': case 'bs': return await cmdGreeks(rest, opts);
      case 'kelly': return await cmdKelly(rest, opts);
      case 'sharpe': case 'sortino': return await cmdSharpe(rest, opts);
      case 'mcp': return await cmdMcp(rest, opts);
      case 'open': return await cmdOpen(rest, opts);
      case 'completion': return await cmdCompletion(rest, opts);
      case 'crest': case 'logo': {
        outputResult(opts, { emblem: 'Khalid Naami KN Quant Lattice', theme: ACTIVE_THEME, version: CLI_VERSION }, () =>
          `\n${renderQuantCrest()}\n\n${renderHeroHeader(ACTIVE_THEME)}\n\n  ${paint(C.gold, '◈')} ${paint(C.slate, 'Khalid Naami — Founder & CEO of KRONVEX · khalidnaami.com')}\n`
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
        process.stderr.write(ReplSkin.error(`Unknown command: "${rawCmd}". Run \`khalidnaami --help\` for all ${CLI_CAPABILITIES} khalidnaami.com tools.\n`));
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
      const needsExclusiveStdin = ['game', 'mewtwo', 'play', 'arcade'].includes(baseCmd) && !tokens.includes('--json');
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
