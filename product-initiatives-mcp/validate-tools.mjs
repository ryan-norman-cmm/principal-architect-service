#!/usr/bin/env node

/**
 * Validation script for Principal Architect Unified MCP Server
 * Verifies all 15 tools are correctly registered
 */

import { tools } from './src/tools/index.js';

console.log('Principal Architect MCP - Tool Validation');
console.log('==========================================\n');

// Expected tools by domain
const expectedTools = {
  'Epic Vertical Slices': [
    'create_epic_vertical_slice',
    'list_epic_vertical_slices',
    'get_epic_vertical_slice',
  ],
  'Technical Requirements': [
    'create_technical_requirements',
    'list_technical_requirements',
    'get_technical_requirements',
  ],
  'Product Requirements': [
    'create_product_requirements',
    'list_product_requirements',
    'get_product_requirements',
  ],
  'Business Rule Documents': [
    'create_business_rule_document',
    'list_business_rule_documents',
    'get_business_rule_document',
  ],
  'Technical Estimates': [
    'create_technical_estimate',
    'list_technical_estimates',
    'get_technical_estimate',
  ],
};

// Validate tool count
console.log(`Total tools registered: ${tools.length}`);
const expectedTotal = Object.values(expectedTools).flat().length;
if (tools.length !== expectedTotal) {
  console.error(
    `❌ ERROR: Expected ${expectedTotal} tools, found ${tools.length}`
  );
  process.exit(1);
}
console.log(`✅ Tool count correct (${expectedTotal})\n`);

// Validate each domain
let allValid = true;
for (const [domain, expectedNames] of Object.entries(expectedTools)) {
  console.log(`${domain}:`);

  for (const toolName of expectedNames) {
    const tool = tools.find(t => t.name === toolName);

    if (!tool) {
      console.error(`  ❌ Missing: ${toolName}`);
      allValid = false;
    } else {
      const hasDescription = tool.description && tool.description.length > 0;
      const hasSchema =
        tool.inputSchema && typeof tool.inputSchema === 'object';

      if (hasDescription && hasSchema) {
        console.log(`  ✅ ${toolName}`);
      } else {
        console.error(
          `  ⚠️  ${toolName} - Missing ${
            !hasDescription ? 'description' : 'schema'
          }`
        );
        allValid = false;
      }
    }
  }
  console.log();
}

// Check for duplicate tool names
const toolNames = tools.map(t => t.name);
const duplicates = toolNames.filter(
  (name, index) => toolNames.indexOf(name) !== index
);
if (duplicates.length > 0) {
  console.error(
    `❌ ERROR: Duplicate tool names found: ${duplicates.join(', ')}`
  );
  allValid = false;
}

// Final result
if (allValid) {
  console.log('✅ All tools validated successfully!');
  console.log('\nSummary:');
  console.log(`  - 5 domains`);
  console.log(`  - 15 tools total`);
  console.log(`  - 0 duplicates`);
  console.log(`  - All tools have descriptions and schemas`);
  process.exit(0);
} else {
  console.error('\n❌ Validation failed!');
  process.exit(1);
}
