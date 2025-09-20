#!/usr/bin/env node

/**
 * Integration Test for Technical Requirements MCP Client
 *
 * This script demonstrates the full workflow of creating, reading, updating,
 * and searching technical requirements using the MCP client.
 */

/* eslint-disable no-console */

import { createTechnicalRequirementsClient } from './lib/technical-requirements-client';
import type { CreateFeatureRequirementsInput } from './lib/types';

async function runIntegrationTest() {
  console.log(
    '🚀 Starting Technical Requirements MCP Client Integration Test\n'
  );

  // Create client instance
  const client = createTechnicalRequirementsClient();

  try {
    // Test with automatic connection management
    await client.withClient(async client => {
      console.log('✅ Connected to MCP server');

      // Test data: Create a fake technical requirements document
      const testRequirement: CreateFeatureRequirementsInput = {
        title: 'E-Commerce Shopping Cart System',
        description:
          'Implement a comprehensive shopping cart system with persistent storage, real-time updates, and payment integration',
        status: 'Draft',
      };

      console.log('\n📝 Creating technical requirement...');
      console.log('Input:', JSON.stringify(testRequirement, null, 2));

      // 1. Create Feature Requirements
      const createResult = await client.createFeatureRequirements(
        testRequirement
      );

      if (!createResult.success) {
        throw new Error(`Failed to create requirement: ${createResult.error}`);
      }

      console.log('\n✅ Successfully created technical requirement!');
      console.log('Created ID:', createResult.data?._id);
      console.log('Feature:', createResult.data?.metadata?.feature);
      console.log('Status:', createResult.data?.metadata?.status);

      const requirementId = createResult.data?._id;
      if (!requirementId) {
        throw new Error('No ID returned from created requirement');
      }

      // 2. Get Feature Requirements by ID
      console.log('\n🔍 Retrieving technical requirement by ID...');
      const getResult = await client.getFeatureRequirements(requirementId);

      if (!getResult.success) {
        throw new Error(`Failed to get requirement: ${getResult.error}`);
      }

      console.log('✅ Successfully retrieved technical requirement!');
      console.log('Retrieved ID:', getResult.data?._id);
      console.log('Feature:', getResult.data?.metadata?.feature);

      // 3. Update Feature Requirements
      console.log('\n📝 Updating technical requirement status...');
      const updateResult = await client.updateFeatureRequirements(
        requirementId,
        {
          'metadata.status': 'Review',
        }
      );

      if (!updateResult.success) {
        throw new Error(`Failed to update requirement: ${updateResult.error}`);
      }

      console.log('✅ Successfully updated technical requirement!');
      console.log('New Status:', updateResult.data?.metadata?.status);

      // 4. Find Requirements by Feature
      console.log('\n🔍 Searching for requirements by feature name...');
      const searchResult = await client.findRequirementsByFeature(
        'E-Commerce Shopping Cart System'
      );

      if (!searchResult.success) {
        throw new Error(`Failed to search requirements: ${searchResult.error}`);
      }

      console.log('✅ Successfully found requirements!');
      console.log(
        `Found ${searchResult.data?.length} requirements matching the feature`
      );

      if (searchResult.data && searchResult.data.length > 0) {
        searchResult.data.forEach((req, index) => {
          console.log(
            `  ${index + 1}. ${req.metadata.feature} (${req.metadata.status})`
          );
        });
      }

      // 5. Test Error Handling - Try to get non-existent requirement
      console.log('\n⚠️  Testing error handling with non-existent ID...');
      const errorResult = await client.getFeatureRequirements(
        'non-existent-id'
      );

      if (!errorResult.success) {
        console.log('✅ Error handling works correctly:', errorResult.error);
      } else {
        console.log(
          '⚠️  Expected an error but got success - this might indicate an issue'
        );
      }

      console.log('\n🎉 Integration test completed successfully!');
    });
  } catch (error) {
    console.error('\n❌ Integration test failed:', error);
    process.exit(1);
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  runIntegrationTest()
    .then(() => {
      console.log('\n✨ All tests passed!');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n💥 Test suite failed:', error);
      process.exit(1);
    });
}

export { runIntegrationTest };
