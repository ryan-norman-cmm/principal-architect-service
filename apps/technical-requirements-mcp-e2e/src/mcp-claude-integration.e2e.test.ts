/**
 * E2E Tests for Technical Requirements MCP Server with Claude API Integration
 *
 * These tests validate the complete workflow:
 * 1. MCP client connects to MCP server
 * 2. MCP server processes requests
 * 3. Claude API integration generates AI-powered responses
 * 4. Database operations persist data correctly
 *
 * Note: This test suite relies on NX's dependency system to ensure
 * technical-requirements-mcp and technical-requirements-client are built
 * before these tests run.
 */

import { createTechnicalRequirementsClient } from '@principal-architect-service/technical-requirements-client';
import { configService } from '@principal-architect-service/config';
import path from 'path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';

interface TestContext {
  client: ReturnType<typeof createTechnicalRequirementsClient>;
}

// Test configuration
const TEST_CONFIG = {
  mcp: {
    // Use the built MCP server from NX's build output
    serverPath: path.resolve(
      __dirname,
      '../../../apps/technical-requirements-mcp/dist/main.js'
    ),
    startupTimeout: 15000,
    shutdownTimeout: 5000,
  },
  claude: {
    requireApiKey: !!configService.claudeApiKey,
    timeout: 30000, // Claude API calls can be slow
    // Note: Skip Claude tests if API key is invalid
    skipIfInvalid: true,
  },
  healthcare: {
    testFeatures: [
      {
        name: 'Patient Medication Management System',
        description:
          'Healthcare providers need a comprehensive system to manage patient medications, including prescription management, drug interaction checking, allergy alerts, and medication adherence tracking. The system must integrate with existing EHR systems and support FHIR standards.',
        context: {
          targetUsers: 'Healthcare providers, pharmacists, patients',
          integrationRequirements: 'Epic EHR, Cerner, FHIR R4',
          complianceRequirements: 'HIPAA, FDA regulations for drug databases',
          expectedVolume: '10,000 patients, 50,000 prescriptions per month',
        },
      },
      {
        name: 'Telehealth Video Consultation Platform',
        description:
          'Enable secure video consultations between healthcare providers and patients with recording capabilities and HIPAA compliance.',
        context: {
          targetUsers: 'Healthcare providers, patients',
          integrationRequirements: 'WebRTC, Twilio Video API, EHR integration',
          complianceRequirements: 'HIPAA, state telehealth regulations',
          expectedVolume: '5,000 consultations per month',
        },
      },
    ],
  },
};

describe('Technical Requirements MCP Server E2E Tests', () => {
  let testContext: TestContext;

  beforeAll(async () => {
    // Initialize test context
    testContext = {} as TestContext;

    // Check if Claude API key is available for AI tests
    if (TEST_CONFIG.claude.requireApiKey && !configService.claudeApiKey) {
      console.warn(
        '⚠️  ANTHROPIC_API_KEY not found - AI integration tests will be skipped'
      );
    }

    // Initialize client - it will spawn its own MCP server process
    testContext.client = createTechnicalRequirementsClient({
      command: 'node',
      args: [TEST_CONFIG.mcp.serverPath],
      env: {
        NODE_ENV: 'test',
        ANTHROPIC_API_KEY: configService.claudeApiKey,
      },
      claudeConfig: configService.claudeApiKey
        ? { apiKey: configService.claudeApiKey }
        : undefined,
    });
  }, 30000);

  afterAll(async () => {
    // Client will handle cleanup of its own MCP server process
    if (testContext.client) {
      await testContext.client.disconnect();
    }
  }, 10000);

  describe('MCP Server Basic Functionality', () => {
    test('should connect to MCP server successfully', async () => {
      await testContext.client.withClient(async client => {
        expect(client.isConnected).toBe(true);
      });
    });

    test('should create technical requirements document', async () => {
      const testFeature = TEST_CONFIG.healthcare.testFeatures[0];

      await testContext.client.withClient(async client => {
        const result = await client.createFeatureRequirements({
          metadata: {
            feature: testFeature.name,
            purpose: 'Test feature for validation',
            status: 'Draft',
          },
          basicInfo: {
            description: testFeature.description,
            priority: 'Medium',
          },
        });

        console.log('🔍 Create result:', JSON.stringify(result, null, 2));

        expect(result.success).toBe(true);
        expect(result.data).toBeDefined();
        expect(result.data?.metadata?.feature).toBe(testFeature.name);
      });
    }, 10000);

    test('should retrieve technical requirements by ID', async () => {
      const testFeature = TEST_CONFIG.healthcare.testFeatures[0];

      await testContext.client.withClient(async client => {
        // Create a requirement first
        const createResult = await client.createFeatureRequirements({
          metadata: {
            feature: testFeature.name,
            purpose: 'Test feature for validation',
            status: 'Draft',
          },
          basicInfo: {
            description: testFeature.description,
            priority: 'Medium',
          },
        });

        expect(createResult.success).toBe(true);
        const documentId = createResult.data?.id || createResult.data?._id;
        expect(documentId).toBeDefined();

        // Retrieve it
        const getResult = await client.getFeatureRequirements(documentId!);
        expect(getResult.success).toBe(true);
        expect(getResult.data?.metadata?.feature).toBe(testFeature.name);
      });
    }, 10000);
  });

  describe('Claude API Integration Tests', () => {
    test('should detect Claude integration availability', async () => {
      await testContext.client.withClient(async client => {
        const { hasClaudeIntegration } = client;

        if (TEST_CONFIG.claude.requireApiKey) {
          expect(hasClaudeIntegration).toBe(true);
        } else {
          console.log(
            'ℹ️  Claude integration test skipped - no API key provided'
          );
        }
      });
    });

    test(
      'should generate technical requirements with Claude AI',
      async () => {
        if (!TEST_CONFIG.claude.requireApiKey) {
          console.log('⏭️  Skipping Claude generation test - no API key');
          return;
        }

        const testFeature = TEST_CONFIG.healthcare.testFeatures[0];

        await testContext.client.withClient(async client => {
          const result = await client.generateRequirementsWithClaude(
            testFeature.name,
            testFeature.description,
            testFeature.context
          );

          if (!result.success) {
            console.error('Claude API Error:', result.error);
          }

          expect(result.success).toBe(true);
          expect(result.data).toBeDefined();
          expect(typeof result.data).toBe('string');
          expect(result.data!.length).toBeGreaterThan(100); // Should be substantial content

          // Check for healthcare-specific content
          expect(result.data!.toLowerCase()).toMatch(
            /(?:fhir|hipaa|healthcare|medication)/
          );
        });
      },
      TEST_CONFIG.claude.timeout
    );

    test(
      'should process MCP prompts with Claude AI',
      async () => {
        if (!TEST_CONFIG.claude.requireApiKey) {
          console.log('⏭️  Skipping Claude prompt test - no API key');
          return;
        }

        const testFeature = TEST_CONFIG.healthcare.testFeatures[1];

        await testContext.client.withClient(async client => {
          const result = await client.processPromptWithClaude(
            'define_feature_requirements',
            {
              feature_name: testFeature.name,
              business_context: testFeature.description,
            }
          );

          if (!result.success) {
            console.error('Claude API Error:', result.error);
          }

          expect(result.success).toBe(true);
          expect(result.data).toBeDefined();
          expect(typeof result.data).toBe('string');
          expect(result.data!.length).toBeGreaterThan(50);
        });
      },
      TEST_CONFIG.claude.timeout
    );
  });

  describe('Healthcare Domain Integration Tests', () => {
    test(
      'should handle FHIR-focused requirements generation',
      async () => {
        if (!TEST_CONFIG.claude.requireApiKey) {
          console.log('⏭️  Skipping FHIR test - no API key');
          return;
        }

        const fhirFeature = {
          name: 'FHIR Patient Resource Management',
          description:
            'Implement FHIR R4 Patient resource CRUD operations with search capabilities.',
          context: {
            fhirVersion: 'R4',
            resources: 'Patient, Practitioner, Organization',
            searchParameters: 'name, identifier, birthdate, gender',
          },
        };

        await testContext.client.withClient(async client => {
          const result = await client.generateRequirementsWithClaude(
            fhirFeature.name,
            fhirFeature.description,
            fhirFeature.context
          );

          if (!result.success) {
            console.error('Claude API Error:', result.error);
          }

          expect(result.success).toBe(true);
          expect(result.data).toBeDefined();

          // Check for FHIR-specific content
          const content = result.data!.toLowerCase();
          expect(content).toMatch(/fhir/);
          expect(content).toMatch(/patient/);
          expect(content).toMatch(/resource/);
        });
      },
      TEST_CONFIG.claude.timeout
    );

    test(
      'should generate HIPAA compliance requirements',
      async () => {
        if (!TEST_CONFIG.claude.requireApiKey) {
          console.log('⏭️  Skipping HIPAA test - no API key');
          return;
        }

        const hipaaFeature = {
          name: 'PHI Data Encryption and Access Control',
          description:
            'Implement HIPAA-compliant data encryption and access controls for patient health information.',
          context: {
            dataTypes: 'PHI, medical records, diagnostic images',
            encryptionStandards: 'AES-256, TLS 1.3',
            accessControls: 'RBAC, audit logging, minimum necessary',
          },
        };

        await testContext.client.withClient(async client => {
          const result = await client.generateRequirementsWithClaude(
            hipaaFeature.name,
            hipaaFeature.description,
            hipaaFeature.context
          );

          if (!result.success) {
            console.error('Claude API Error:', result.error);
          }

          expect(result.success).toBe(true);
          expect(result.data).toBeDefined();

          // Check for HIPAA-specific content
          const content = result.data!.toLowerCase();
          expect(content).toMatch(/(?:hipaa|encryption|access.*control|audit)/);
        });
      },
      TEST_CONFIG.claude.timeout
    );
  });

  describe('Error Handling and Edge Cases', () => {
    test('should handle invalid document IDs gracefully', async () => {
      await testContext.client.withClient(async client => {
        const result = await client.getFeatureRequirements('invalid-id-12345');
        expect(result.success).toBe(false);
        expect(result.error).toBeDefined();
      });
    });

    test(
      'should handle Claude API errors gracefully',
      async () => {
        if (!TEST_CONFIG.claude.requireApiKey) {
          console.log('⏭️  Skipping Claude error test - no API key');
          return;
        }

        await testContext.client.withClient(async client => {
          // Test with empty input that might cause Claude to fail
          const result = await client.generateRequirementsWithClaude(
            '',
            '',
            {}
          );

          // Should either succeed with minimal content or fail gracefully
          if (!result.success) {
            expect(result.error).toBeDefined();
            expect(typeof result.error).toBe('string');
          }
        });
      },
      TEST_CONFIG.claude.timeout
    );
  });
});
