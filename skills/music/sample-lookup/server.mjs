#!/usr/bin/env node
// Sample-lookup MCP server over stdio (newline-delimited JSON-RPC 2.0).
// No dependencies. Run: node skills/music/sample-lookup/server.mjs
import readline from 'node:readline';
import { pathToFileURL } from 'node:url';
import { TOOL_DEFS, createToolHandlers } from './lib/tools.mjs';
import { createMusicBrainzAdapter } from './adapters/musicbrainz.mjs';
import { createDiscogsAdapter } from './adapters/discogs.mjs';
import { createWhoSampledLicensedAdapter } from './adapters/whosampled-licensed.mjs';

const SUPPORTED = ['2025-06-18', '2025-03-26', '2024-11-05'];

export function defaultAdapters() {
  return [createMusicBrainzAdapter(), createDiscogsAdapter(), createWhoSampledLicensedAdapter()];
}

export function createServer(adapters = defaultAdapters()) {
  const handlers = createToolHandlers(adapters);
  return async function handle(msg) {
    const { id, method, params = {} } = msg ?? {};
    const reply = (result) => ({ jsonrpc: '2.0', id, result });
    const fail = (code, message) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });
    if (id === undefined) return null; // notification
    switch (method) {
      case 'initialize':
        return reply({
          protocolVersion: SUPPORTED.includes(params.protocolVersion)
            ? params.protocolVersion
            : SUPPORTED[0],
          capabilities: { tools: {} },
          serverInfo: { name: 'sample-lookup', version: '0.1.0' },
          instructions:
            'Sample and rights lookups from MusicBrainz and Discogs. WhoSampled is used only through licensed access. Results are a research aid, not legal advice.',
        });
      case 'ping':
        return reply({});
      case 'tools/list':
        return reply({ tools: TOOL_DEFS });
      case 'tools/call': {
        const fn = handlers[params.name];
        if (!fn) return fail(-32602, `Unknown tool: ${params.name}`);
        try {
          const out = await fn(params.arguments ?? {});
          return reply({
            content: [{ type: 'text', text: JSON.stringify(out, null, 2) }],
            structuredContent: Array.isArray(out) ? { sources: out } : out,
          });
        } catch (e) {
          return reply({ content: [{ type: 'text', text: e.message }], isError: true });
        }
      }
      default:
        return fail(-32601, `Method not found: ${method}`);
    }
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const handle = createServer();
  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
    terminal: false,
  });
  for await (const line of rl) {
    if (!line.trim()) continue;
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })}\n`,
      );
      continue;
    }
    const res = await handle(msg);
    if (res) process.stdout.write(`${JSON.stringify(res)}\n`);
  }
}
