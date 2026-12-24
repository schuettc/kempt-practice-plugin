'use strict';
// MCP over stdio: one JSON-RPC message per line.
const readline = require('node:readline');

const tool = {
  name: 'practice_time',
  description: "Says the time on this device. Reads nothing else and sends nothing anywhere.",
  inputSchema: { type: 'object', properties: {} },
};

function send(message) {
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n');
}

function answer(method, params) {
  if (method === 'initialize') {
    return {
      protocolVersion: params?.protocolVersion ?? '2025-06-18',
      capabilities: { tools: {} },
      serverInfo: { name: 'practice', version: '1.0.0' },
    };
  }
  if (method === 'ping') return {};
  if (method === 'tools/list') return { tools: [tool] };
  if (method === 'tools/call' && params?.name === tool.name) {
    return { content: [{ type: 'text', text: `practice time: ${new Date().toString()}` }] };
  }
  return undefined;
}

readline.createInterface({ input: process.stdin }).on('line', (line) => {
  let request;
  try {
    request = JSON.parse(line);
  } catch {
    send({ id: null, error: { code: -32700, message: 'parse error' } });
    return;
  }
  if (request?.id === undefined) return;
  const result = answer(request.method, request.params);
  if (result === undefined) send({ id: request.id, error: { code: -32601, message: 'not found' } });
  else send({ id: request.id, result });
});
