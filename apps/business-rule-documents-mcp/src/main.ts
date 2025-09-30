#!/usr/bin/env node

import 'reflect-metadata';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { tools, handleToolCall } from './tools.js';
import { logger } from './logger.js';

const server = new Server(
  {
    name: 'business-rule-documents-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Register tool handlers
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

server.setRequestHandler(CallToolRequestSchema, async request => {
  const { name, arguments: args } = request.params;
  return await handleToolCall(name, args || {});
});

async function main() {
  const transport = new StdioServerTransport();

  logger.info('Starting Business Rule Documents MCP Server...');
  logger.info('API URL:', process.env.API_URL || 'http://localhost:3000/api');

  await server.connect(transport);
  logger.info('Server connected and ready!');
}

// Handle shutdown gracefully
process.on('SIGINT', async () => {
  logger.info('Shutting down...');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Shutting down...');
  process.exit(0);
});

main().catch(error => {
  logger.error('Failed to start server:', error);
  process.exit(1);
});
