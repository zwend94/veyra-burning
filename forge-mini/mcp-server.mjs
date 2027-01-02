// Forge Mini as a stdio MCP server. Lists only the tools of the scopes asked for:
//   node forge-mini/mcp-server.mjs --scope core,character-designer
// Tools change an in-memory session and write nothing to disk.
import { openForge } from './node-host.mjs';
import { createInterface } from 'node:readline';
const i = process.argv.indexOf('--scope'), scopes = (i < 0 ? 'core,character-designer' : process.argv[i + 1]).split(',');
const forge = await openForge();
const send = m => process.stdout.write(JSON.stringify(m) + '\n');
createInterface({ input: process.stdin }).on('line', async line => {
  let m; try { m = JSON.parse(line); } catch { return send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } }); }
  const reply = result => m.id !== undefined && send({ jsonrpc: '2.0', id: m.id, result }), fail = (code, message) => m.id !== undefined && send({ jsonrpc: '2.0', id: m.id, error: { code, message } });
  try {
    if (m.method === 'initialize') return reply({ protocolVersion: m.params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'forge-mini', version: '1' } });
    if (m.method === 'notifications/initialized' || m.method?.startsWith('notifications/')) return;
    if (m.method === 'ping') return reply({});
    if (m.method === 'tools/list') return reply({ tools: forge.toolsFor(scopes) });
    if (m.method === 'tools/call') { const out = await forge.callTool(m.params.name, m.params.arguments, scopes); return reply({ content: [{ type: 'text', text: JSON.stringify(out) }], structuredContent: Array.isArray(out) ? { results: out } : out, isError: out?.ok === false }); }
    fail(-32601, 'unknown method ' + m.method);
  } catch (e) { fail(-32602, e.message); }
});
