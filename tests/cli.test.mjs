import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CLI_NAME,
  CLI_VERSION,
  CLI_CAPABILITIES,
  parseArgs,
  computeBlackScholes,
  computeKelly,
  computeSharpe,
  buildMcpClientConfig,
  renderHeroHeader,
  renderQuantCrest,
  dispatch,
} from '../static/cli/khalidnaami.mjs';

test('CLI metadata and argument parser', () => {
  assert.equal(CLI_NAME, 'khalidnaami');
  assert.equal(CLI_VERSION, '2.1.0');
  assert.equal(CLI_CAPABILITIES, 22);

  const parsed = parseArgs(['zoro', 'polars', '--json', '--no-cache']);
  assert.deepEqual(parsed.positionals, ['zoro', 'polars']);
  assert.equal(parsed.format, 'json');
  assert.equal(parsed.noCache, true);
});

test('Black-Scholes-Merton pricing & put-call parity', () => {
  const res = computeBlackScholes(100, 105, 30, 25, 4.5);
  assert.ok(res.call.price > 1.1 && res.call.price < 1.3);
  assert.ok(res.put.price > 5.7 && res.put.price < 5.9);
  assert.ok(Math.abs(res.call.delta - res.put.delta - 1) < 1e-3);
  assert.equal(res.call.gamma, res.put.gamma);
});

test('Kelly Criterion and Sharpe/Sortino math', () => {
  const k = computeKelly(55, 1.8, 10000);
  assert.equal(k.positiveEdge, true);
  assert.equal(k.fullKellyPct, 30);
  assert.equal(k.halfKellyPct, 15);

  const s = computeSharpe([2.1, -0.8, 3.4, 1.2, -1.5, 2.8], 4.5, 12);
  assert.equal(s.periods, 6);
  assert.ok(s.sharpeRatio > 1.0);
});

test('MCP client config generator and TrueColor artwork', () => {
  const agy = JSON.parse(buildMcpClientConfig('antigravity', 'http'));
  assert.equal(agy.mcpServers.khalidnaami.url, 'https://mcp.khalidnaami.com/mcp');
  assert.ok(renderHeroHeader('quant', true).includes('\x1b[38;2;'));
  assert.ok(renderQuantCrest(true).includes('\x1b[38;2;'));
});

test('dispatch offline commands succeed cleanly', async () => {
  assert.equal(await dispatch(['--version', '--json']), 0);
  assert.equal(await dispatch(['greeks', '100', '100', '30', '20', '4', '--json']), 0);
  assert.equal(await dispatch(['game', '--json']), 0);
  assert.equal(await dispatch(['mcp', 'config', 'antigravity', '--json']), 0);
});
