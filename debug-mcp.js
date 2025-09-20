#!/usr/bin/env node
/* eslint-disable no-console */

// Simple debug script to test MCP operations directly
import { createTechnicalRequirementsClient } from './dist/libs/technical-requirements-client/src/index.js';
import path from 'path';

const serverPath = path.resolve(
  './apps/technical-requirements-mcp/dist/main.js'
);

async function debugMCPOperations() {
  console.log('🔍 Debugging MCP Operations');
  console.log('📍 Server path:', serverPath);

  const client = createTechnicalRequirementsClient({
    command: 'node',
    args: [serverPath],
    env: {
      MONGODB_URI:
        'mongodb://localhost:27017/principal-architect-service-e2e-test',
      NODE_ENV: 'test',
    },
  });

  try {
    console.log('🚀 Testing createFeatureRequirements...');

    await client.withClient(async mcpClient => {
      console.log('✅ Connected to MCP server');

      const result = await mcpClient.createFeatureRequirements({
        title: 'Test Feature',
        description: 'A test feature for debugging',
        status: 'Draft',
      });

      console.log('📊 Create result:', JSON.stringify(result, null, 2));

      if (result.error) {
        console.error('❌ Error details:', result.error);
      }
    });
  } catch (error) {
    console.error('💥 Error:', error.message);
    console.error('📋 Stack:', error.stack);
  } finally {
    await client.disconnect();
    console.log('🔒 Disconnected from MCP server');
  }
}

debugMCPOperations().catch(console.error);
