#!/usr/bin/env node

import 'reflect-metadata';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { tools, handleToolCall } from './tools.js';
import { prompts, getPromptTemplate } from './prompts.js';
import { logger } from './logger.js';

const server = new Server(
  {
    name: 'technical-requirements-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      prompts: {},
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

// Register prompt handlers
server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return { prompts };
});

server.setRequestHandler(GetPromptRequestSchema, async request => {
  const { name, arguments: args } = request.params;

  const prompt = prompts.find(p => p.name === name);
  if (!prompt) {
    throw new Error(`Unknown prompt: ${name}`);
  }

  try {
    const template = getPromptTemplate(name, args || {});
    return {
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: template,
          },
        },
      ],
    };
  } catch (error) {
    throw new Error(
      `Error generating prompt: ${
        error instanceof Error ? error.message : 'Unknown error'
      }`
    );
  }
});

async function main() {
  const transport = new StdioServerTransport();

  logger.info('Starting Technical Requirements MCP Server...');
  logger.info('API URL:', process.env.API_URL || 'http://localhost:3000');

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
