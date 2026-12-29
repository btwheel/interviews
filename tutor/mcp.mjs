#!/usr/bin/env node
// Stdio MCP server that exposes every interview workspace's study content to Claude.
import { createInterface } from 'node:readline'
import { tools } from './library.mjs'

const send = (msg) => process.stdout.write(JSON.stringify(msg) + '\n')

function handle(msg) {
  const { id, method, params } = msg
  if (id === undefined) return
  const reply = (result) => send({ jsonrpc: '2.0', id, result })
  const fail = (code, message) => send({ jsonrpc: '2.0', id, error: { code, message } })
  switch (method) {
    case 'initialize':
      return reply({
        protocolVersion: params?.protocolVersion ?? '2025-06-18',
        capabilities: { tools: {} },
        serverInfo: { name: 'interviews', version: '1.0.0' },
        instructions:
          "Study content for the user's interview preparation workspaces. Search before answering a question about a topic the lessons cover, and cite the lesson path.",
      })
    case 'ping':
      return reply({})
    case 'tools/list':
      return reply({
        tools: Object.entries(tools).map(([name, t]) => ({
          name,
          description: t.description,
          inputSchema: t.inputSchema,
        })),
      })
    case 'tools/call': {
      const t = tools[params?.name]
      if (!t) return fail(-32602, `Unknown tool ${params?.name}`)
      try {
        return reply({ content: [{ type: 'text', text: t.run(params.arguments ?? {}) }] })
      } catch (e) {
        return reply({ content: [{ type: 'text', text: e.message }], isError: true })
      }
    }
    default:
      return fail(-32601, `Method not found: ${method}`)
  }
}

createInterface({ input: process.stdin }).on('line', (line) => {
  if (!line.trim()) return
  try {
    handle(JSON.parse(line))
  } catch {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })
  }
})
