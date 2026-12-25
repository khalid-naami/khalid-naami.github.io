import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleMcpRequest } from '../cloudflare-mcp-worker/worker.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BIN = path.join(ROOT, 'static', 'mcp', 'khalidnaami-mcp.mjs');
const DATA_DIR = path.join(ROOT, 'static', 'mcp', 'data');
const MANIFEST_PATH = path.join(ROOT, 'static', '.well-known', 'mcp.json');

async function mockFetchJson(relPath) {
  const file = path.basename(relPath);
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf-8'));
}

function runStdio(messages, extraArgs = []) {
  const input = messages.map((m) => JSON.stringify(m)).join('\n') + '\n';
  const r = spawnSync(process.execPath, [BIN, ...extraArgs], {
    input,
    encoding: 'utf-8',
    timeout: 10_000,
  });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

test('Generated static MCP data files and .well-known/mcp.json SHA-256 are valid', () => {
  for (const name of ['profile.json', 'blog.json', 'blog-content.json', 'books.json', 'resume.json']) {
    const fp = path.join(DATA_DIR, name);
    assert.ok(fs.existsSync(fp), `Missing generated file: ${name}`);
    const parsed = JSON.parse(fs.readFileSync(fp, 'utf-8'));
    assert.ok(parsed && typeof parsed === 'object');
  }

  const blog = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'blog.json'), 'utf-8'));
  const books = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'books.json'), 'utf-8'));
  const resume = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'resume.json'), 'utf-8'));
  assert.ok(blog.posts.length >= 20, `Expected >= 20 blog posts, got ${blog.posts.length}`);
  assert.ok(books.counts.alreadyRead >= 50, `Expected >= 50 already-read books`);
  assert.ok(books.counts.toRead >= 50, `Expected >= 50 to-read books`);
  assert.ok(resume.experience.length >= 3);
  assert.ok(resume.education.length >= 3);

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
  const expectedSha = crypto.createHash('sha256').update(fs.readFileSync(BIN)).digest('hex');
  assert.equal(manifest.transports.stdio.sha256, expectedSha);
  assert.equal(manifest.name, 'khalidnaami-mcp');
});

test('Stdio Code Mode: initialize, 2026-07-28 server/discover, 2 compact read-only tools (<800 tokens)', () => {
  const replies = runStdio([
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} },
    { jsonrpc: '2.0', id: 2, method: 'server/discover', params: {} },
    { jsonrpc: '2.0', id: 3, method: 'tools/list', params: {} },
    { jsonrpc: '2.0', id: 4, method: 'resources/list', params: {} },
    { jsonrpc: '2.0', id: 5, method: 'prompts/list', params: {} },
  ]);

  assert.equal(replies.length, 5);
  assert.equal(replies[0].result.serverInfo.name, 'khalidnaami-mcp');
  assert.equal(replies[1].result.protocolVersion, '2026-07-28');
  assert.equal(replies[1].result.readOnly, true);

  const tools = replies[2].result.tools;
  assert.equal(tools.length, 2);
  assert.deepEqual(
    tools.map((t) => t.name),
    ['khalidnaami_search', 'khalidnaami_execute']
  );
  assert.ok(tools.every((t) => t.annotations.readOnlyHint === true && t.annotations.destructiveHint === false));

  // Verify Code-Mode token efficiency (~4 chars/token estimate strictly < 800 tokens)
  const approxTokens = Math.ceil(JSON.stringify(tools).length / 4);
  assert.ok(approxTokens < 800, `Expected Code-Mode tool schema < 800 tokens, got ~${approxTokens}`);

  assert.equal(replies[3].result.resources.length, 4);
  assert.equal(replies[4].result.prompts.length, 3);
});

test('Stdio Classic Mode exposes 6 individual read-only tools', () => {
  const [reply] = runStdio([{ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }], ['--mode', 'classic']);
  assert.equal(reply.result.tools.length, 6);
  assert.ok(reply.result.tools.every((t) => t.annotations.readOnlyHint === true));
});

test('Remote Streamable HTTP Worker handles /mcp JSON-RPC, field projection, on-demand posts, UUID boundaries & retires /sse (410)', async () => {
  const sseRes = await handleMcpRequest(new Request('https://mcp.khalidnaami.com/sse'), mockFetchJson);
  assert.equal(sseRes.status, 410);

  const healthRes = await handleMcpRequest(new Request('https://mcp.khalidnaami.com/health'), mockFetchJson);
  assert.equal(healthRes.status, 200);
  const healthJson = await healthRes.json();
  assert.equal(healthJson.ok, true);
  assert.equal(healthJson.mode, 'code-mode');

  // Notifications must return 202 Accepted
  const notifRes = await handleMcpRequest(
    new Request('https://mcp.khalidnaami.com/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }),
    }),
    mockFetchJson
  );
  assert.equal(notifRes.status, 202);

  // Code-mode tools/list token check on Worker
  const listRes = await handleMcpRequest(
    new Request('https://mcp.khalidnaami.com/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }),
    }),
    mockFetchJson
  );
  const listBody = await listRes.json();
  assert.equal(listBody.result.tools.length, 2);
  const workerTokens = Math.ceil(JSON.stringify(listBody.result.tools).length / 4);
  assert.ok(workerTokens < 800, `Worker tool schema too large: ~${workerTokens} tokens`);

  // Search with field projection (token-saving)
  const searchRes = await handleMcpRequest(
    new Request('https://mcp.khalidnaami.com/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/call',
        params: {
          name: 'khalidnaami_search',
          arguments: { query: 'polars', category: 'blog', limit: 3, fields: ['slug', 'title', 'url'] },
        },
      }),
    }),
    mockFetchJson
  );
  assert.equal(searchRes.status, 200);
  const searchBody = await searchRes.json();
  assert.ok(searchBody.result.structuredContent.totalMatches >= 1);
  assert.match(searchBody.result.content[0].text, /<untrusted-data-[0-9a-f-]+>/);
  const firstMatch = searchBody.result.structuredContent.results[0];
  assert.deepEqual(Object.keys(firstMatch).sort(), ['slug', 'title', 'url']);

  // On-demand single full article read via dataset="post"
  const postRes = await handleMcpRequest(
    new Request('https://mcp.khalidnaami.com/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: {
          name: 'khalidnaami_query',
          arguments: { dataset: 'post', slug: firstMatch.slug },
        },
      }),
    }),
    mockFetchJson
  );
  assert.equal(postRes.status, 200);
  const postBody = await postRes.json();
  assert.equal(postBody.result.structuredContent.dataset, 'post');
  assert.ok(postBody.result.structuredContent.data.markdown.length > 200);

  // Books query with filter & projection
  const booksRes = await handleMcpRequest(
    new Request('https://mcp.khalidnaami.com/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 4,
        method: 'tools/call',
        params: {
          name: 'khalidnaami_query',
          arguments: { dataset: 'books_read', filter: 'taleb', fields: ['title', 'author'], limit: 5 },
        },
      }),
    }),
    mockFetchJson
  );
  assert.equal(booksRes.status, 200);
  const booksBody = await booksRes.json();
  assert.ok(booksBody.result.structuredContent.count >= 1);

  // Resource read
  const resRead = await handleMcpRequest(
    new Request('https://mcp.khalidnaami.com/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 5,
        method: 'resources/read',
        params: { uri: 'khalidnaami://resume' },
      }),
    }),
    mockFetchJson
  );
  assert.equal(resRead.status, 200);
  assert.equal((await resRead.json()).result.contents[0].uri, 'khalidnaami://resume');
});
