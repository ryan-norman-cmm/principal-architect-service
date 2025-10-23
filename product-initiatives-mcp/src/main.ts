#!/usr/bin/env node

import 'reflect-metadata';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { tools, handleToolCall, initializeTools } from './tools/index.js';
import { logger } from './utils/logger.js';
import { API_BASE_URL } from './utils/api-client.js';

const server = new Server(
  {
    name: 'product-initiatives-mcp',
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
  return { tools: tools.value };
});

server.setRequestHandler(CallToolRequestSchema, async request => {
  const { name, arguments: args } = request.params;
  return await handleToolCall(name, args || {});
});

async function main() {
  const transport = new StdioServerTransport();

  logger.info('Starting Product Initiatives Unified MCP Server...');
  logger.info('Initializing tools...');

  // Initialize all tools before connecting
  await initializeTools();

  logger.info(`Registered ${tools.value.length} tools across 6 domains`);
  logger.info('API URL:', API_BASE_URL);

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
