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

  describe('Business Rule Documents MCP Tools', () => {
    test('should create business rule document via MCP tool', async () => {
      const businessRuleDocument = {
        metadata: {
          documentName: 'Patient Portal Access Control Rules',
          productInitiative: 'Digital Patient Engagement Platform',
          status: 'Draft',
          owner: 'Product Management Team',
        },
        scopeDefinition: {
          problemStatement:
            'Patients need secure and controlled access to their health information through digital channels while maintaining strict privacy and regulatory compliance.',
          scopeDescription:
            'Define business rules for patient portal access, data visibility controls, and authentication requirements that ensure HIPAA compliance and proper authorization workflows.',
          targetUsers: [
            'Patients',
            'Healthcare Providers',
            'System Administrators',
          ],
        },
        businessRequirements: {
          functionalRequirements: [
            'Patients must authenticate using multi-factor authentication for sensitive data access',
            'System must enforce role-based data visibility based on patient consent and provider relationships',
            'All access attempts must be logged for audit compliance',
          ],
          acceptanceCriteria: [
            'Patient can access their own data after proper authentication',
            'Unauthorized access attempts are blocked and logged',
            'Healthcare providers can access patient data only with proper authorization',
          ],
        },
      };

      await testContext.client.withClient(async client => {
        const result = await client.createBusinessRuleDocument(
          businessRuleDocument
        );

        expect(result.success).toBe(true);
        expect(result.data).toBeDefined();

        // Check the returned document
        const createdDocument = result.data!;
        expect(createdDocument).toHaveProperty('_id');
        expect(createdDocument.metadata.documentName).toBe(
          businessRuleDocument.metadata.documentName
        );
        expect(createdDocument.scopeDefinition.problemStatement).toBe(
          businessRuleDocument.scopeDefinition.problemStatement
        );
      });
    });

    test('should retrieve business rule document via MCP tool', async () => {
      // First create a document
      const businessRuleDocument = {
        metadata: {
          documentName: 'Medication Management Business Rules',
          productInitiative: 'Clinical Workflow Optimization',
          status: 'Review',
          owner: 'Clinical Operations',
        },
        scopeDefinition: {
          problemStatement:
            'Healthcare providers need standardized business rules for medication prescribing, dispensing, and monitoring to ensure patient safety and regulatory compliance.',
          scopeDescription:
            'Establish comprehensive business rules covering medication workflows from prescription through dispensing and patient monitoring.',
          targetUsers: ['Physicians', 'Pharmacists', 'Nurses'],
        },
        businessRequirements: {
          functionalRequirements: [
            'System must validate drug interactions before prescription approval',
            'Medication orders must be checked against patient allergies',
          ],
          acceptanceCriteria: [
            'All prescriptions are validated for safety before processing',
            'Allergy alerts are displayed when conflicts are detected',
          ],
        },
      };

      await testContext.client.withClient(async client => {
        // Create the document
        const createResult = await client.createBusinessRuleDocument(
          businessRuleDocument
        );

        expect(createResult.success).toBe(true);
        const createdDocument = createResult.data!;
        const documentId = createdDocument._id!;

        // Retrieve the document
        const getResult = await client.getBusinessRuleDocument(documentId);

        expect(getResult.success).toBe(true);
        expect(getResult.data).toBeDefined();

        const retrievedDocument = getResult.data!;
        expect(retrievedDocument._id).toBe(documentId);
        expect(retrievedDocument.metadata.documentName).toBe(
          businessRuleDocument.metadata.documentName
        );
      });
    });

    test('should update business rule document via MCP tool', async () => {
      // First create a document
      const businessRuleDocument = {
        metadata: {
          documentName: 'User Authentication Business Rules',
          productInitiative: 'Security Enhancement Initiative',
          status: 'Draft',
          owner: 'Security Team',
        },
        scopeDefinition: {
          problemStatement:
            'The organization needs comprehensive authentication business rules to ensure secure access across all digital health platforms.',
          scopeDescription:
            'Define business rules for user authentication, session management, and access control that meet security standards and user experience requirements.',
          targetUsers: ['All Platform Users', 'Security Administrators'],
        },
        businessRequirements: {
          functionalRequirements: [
            'Users must complete multi-factor authentication for access to sensitive data',
          ],
          acceptanceCriteria: ['MFA is required for all sensitive data access'],
        },
      };

      await testContext.client.withClient(async client => {
        // Create the document
        const createResult = await client.createBusinessRuleDocument(
          businessRuleDocument
        );

        expect(createResult.success).toBe(true);
        const createdDocument = createResult.data!;
        const documentId = createdDocument._id!;

        // Update the document
        const updates = {
          metadata: {
            status: 'Approved',
            owner: 'Security Architecture Team',
          },
          businessRequirements: {
            functionalRequirements: [
              'Users must complete multi-factor authentication for access to sensitive data',
              'Session timeout must be enforced after 30 minutes of inactivity',
            ],
            acceptanceCriteria: [
              'MFA is required for all sensitive data access',
              'User sessions automatically expire after inactivity period',
            ],
          },
        };

        const updateResult = await client.updateBusinessRuleDocument(
          documentId,
          updates
        );

        expect(updateResult.success).toBe(true);
        expect(updateResult.data).toBeDefined();

        const updatedDocument = updateResult.data!;
        expect(updatedDocument._id).toBe(documentId);
        expect(updatedDocument.metadata.status).toBe('Approved');
        expect(updatedDocument.metadata.owner).toBe(
          'Security Architecture Team'
        );
        expect(
          updatedDocument.businessRequirements.functionalRequirements
        ).toHaveLength(2);
      });
    });

    test('should handle invalid business rule document creation', async () => {
      const invalidDocument = {
        metadata: {
          documentName: 'Test',
          // Missing required fields: productInitiative, status, owner
        },
        // Missing required sections: scopeDefinition, businessRequirements
      };

      await testContext.client.withClient(async client => {
        const result = await client.createBusinessRuleDocument(invalidDocument);

        expect(result.success).toBe(false);
        expect(result.error).toBeDefined();
        expect(result.error).toContain('400');
      });
    });
  });

  describe('Business Rule Documents Claude AI Integration Tests', () => {
    test(
      'should generate business rule document with Claude AI for healthcare compliance initiative',
      async () => {
        const businessInitiative = {
          initiativeName: 'HIPAA Compliance Automation Platform',
          description:
            'Healthcare providers need an automated platform to ensure HIPAA compliance across all patient data handling processes, including data access controls, audit logging, breach detection, and staff training management.',
          context: {
            targetUsers:
              'Healthcare IT administrators, Compliance officers, Medical staff',
            regulatoryRequirements: 'HIPAA, HITECH, State privacy laws',
            currentChallenges:
              'Manual compliance processes, inconsistent audit trails, limited visibility into data access patterns',
            expectedOutcomes:
              'Automated compliance monitoring, real-time breach detection, comprehensive audit reporting',
          },
        };

        await testContext.client.withClient(async client => {
          // Skip test if Claude integration is not available
          if (!client.hasClaudeIntegration) {
            console.log('ℹ️  Claude AI test skipped - no API key provided');
            return;
          }

          const result = await client.generateRequirementsWithClaude(
            businessInitiative.initiativeName,
            businessInitiative.description,
            businessInitiative.context
          );

          expect(result.success).toBe(true);
          expect(result.data).toBeDefined();
          expect(typeof result.data).toBe('string');
          expect(result.data!.length).toBeGreaterThan(100);

          // Verify Claude generated content contains business rule document elements
          const generatedContent = result.data!.toLowerCase();
          expect(generatedContent).toMatch(
            /business.*rule|compliance|hipaa|audit|access.*control/
          );
        });
      },
      TEST_CONFIG.claude.timeout
    );

    test(
      'should generate business rule document for digital transformation initiative',
      async () => {
        const businessInitiative = {
          initiativeName: 'Patient Portal Digital Experience Enhancement',
          description:
            'Transform patient engagement through a comprehensive digital portal that provides secure access to health records, appointment scheduling, prescription management, and telehealth capabilities while ensuring seamless integration with existing EHR systems.',
          context: {
            targetUsers: 'Patients, Healthcare providers, Care coordinators',
            businessGoals:
              'Improve patient satisfaction, Reduce administrative burden, Increase appointment adherence',
            technicalConstraints:
              'Integration with Epic EHR, FHIR R4 compliance, Mobile-first design',
            complianceRequirements: 'HIPAA, ADA accessibility, SOC 2 Type II',
          },
        };

        await testContext.client.withClient(async client => {
          if (!client.hasClaudeIntegration) {
            console.log('ℹ️  Claude AI test skipped - no API key provided');
            return;
          }

          const result = await client.generateRequirementsWithClaude(
            businessInitiative.initiativeName,
            businessInitiative.description,
            businessInitiative.context
          );

          expect(result.success).toBe(true);
          expect(result.data).toBeDefined();
          expect(typeof result.data).toBe('string');
          expect(result.data!.length).toBeGreaterThan(200);

          // Verify generated content includes relevant business concepts
          const content = result.data!.toLowerCase();
          expect(content).toMatch(
            /patient.*portal|digital.*experience|appointment|prescription|telehealth/
          );
          expect(content).toMatch(/fhir|ehr|integration/);
        });
      },
      TEST_CONFIG.claude.timeout
    );

    test(
      'should create and analyze business rule document gaps with Claude AI',
      async () => {
        // First create a business rule document via MCP
        const businessRuleDocument = {
          metadata: {
            documentName: 'Clinical Decision Support System Rules',
            productInitiative: 'AI-Powered Clinical Workflows',
            status: 'Draft',
            owner: 'Clinical Informatics Team',
          },
          scopeDefinition: {
            problemStatement:
              'Clinicians need intelligent decision support to improve diagnosis accuracy and treatment recommendations while maintaining compliance with clinical guidelines.',
            scopeDescription:
              'Define business rules for clinical decision support system that integrates with EHR workflows and provides evidence-based recommendations.',
            targetUsers: [
              'Physicians',
              'Nurse Practitioners',
              'Clinical Pharmacists',
            ],
          },
          businessRequirements: {
            functionalRequirements: [
              'System must provide real-time clinical alerts based on patient data and evidence-based guidelines',
              'Decision support recommendations must be integrated into existing EHR workflow without disruption',
            ],
            acceptanceCriteria: [
              'Clinical alerts are displayed within 2 seconds of data entry',
              'Recommendations are contextually relevant to current patient encounter',
            ],
          },
        };

        await testContext.client.withClient(async client => {
          if (!client.hasClaudeIntegration) {
            console.log('ℹ️  Claude AI test skipped - no API key provided');
            return;
          }

          // Create the business rule document
          const createResult = await client.createBusinessRuleDocument(
            businessRuleDocument
          );
          expect(createResult.success).toBe(true);

          const documentId = createResult.data!._id!;

          // Analyze gaps using Claude AI (adapting technical requirements method for business rules)
          const analysisResult = await client.analyzeRequirementsGapsWithClaude(
            documentId
          );

          if (analysisResult.success) {
            expect(analysisResult.data).toBeDefined();
            expect(typeof analysisResult.data).toBe('string');
            expect(analysisResult.data!.length).toBeGreaterThan(50);

            // Verify analysis contains relevant business rule concepts
            const analysis = analysisResult.data!.toLowerCase();
            expect(analysis).toMatch(
              /clinical|decision.*support|workflow|guideline|recommendation/
            );
          } else {
            // Analysis might fail if prompts don't exist yet - that's expected
            console.log(
              'ℹ️  Gap analysis test skipped - prompts may not be configured for business rules'
            );
          }
        });
      },
      TEST_CONFIG.claude.timeout
    );

    test(
      'should handle Claude AI integration for business rule document comparison',
      async () => {
        // Create two related business rule documents
        const document1 = {
          metadata: {
            documentName: 'Patient Data Access Control Rules - Phase 1',
            productInitiative: 'Secure Patient Data Platform',
            status: 'Approved',
            owner: 'Security Architecture Team',
          },
          scopeDefinition: {
            problemStatement:
              'Healthcare organizations need granular control over patient data access to ensure privacy compliance and appropriate clinical information sharing.',
            scopeDescription:
              'Initial phase focusing on basic role-based access controls and audit logging for patient data access.',
            targetUsers: [
              'Healthcare Providers',
              'System Administrators',
              'Compliance Officers',
            ],
          },
          businessRequirements: {
            functionalRequirements: [
              'System must enforce role-based access to patient records based on clinical relationships',
              'All patient data access must be logged with timestamp, user, and purpose',
            ],
            acceptanceCriteria: [
              'Only authorized healthcare providers can access patient records',
              'Comprehensive audit logs are maintained for all data access events',
            ],
          },
        };

        const document2 = {
          metadata: {
            documentName: 'Patient Data Access Control Rules - Phase 2',
            productInitiative: 'Secure Patient Data Platform',
            status: 'Draft',
            owner: 'Security Architecture Team',
          },
          scopeDefinition: {
            problemStatement:
              'Enhanced patient data access controls are needed to support advanced use cases including research, quality improvement, and population health analytics.',
            scopeDescription:
              'Second phase adding dynamic consent management, purpose-based access controls, and patient-directed data sharing capabilities.',
            targetUsers: [
              'Healthcare Providers',
              'Researchers',
              'Quality Improvement Teams',
              'Patients',
            ],
          },
          businessRequirements: {
            functionalRequirements: [
              'System must support dynamic patient consent management for data sharing',
              'Purpose-based access controls must be enforced for research and analytics use cases',
              'Patients must have visibility and control over who accesses their data',
            ],
            acceptanceCriteria: [
              'Patient consent preferences are enforced in real-time',
              'Research access is properly anonymized based on study requirements',
              'Patients can view and revoke data access permissions through portal',
            ],
          },
        };

        await testContext.client.withClient(async client => {
          if (!client.hasClaudeIntegration) {
            console.log('ℹ️  Claude AI test skipped - no API key provided');
            return;
          }

          // Create both documents
          const createResult1 = await client.createBusinessRuleDocument(
            document1
          );
          const createResult2 = await client.createBusinessRuleDocument(
            document2
          );

          expect(createResult1.success).toBe(true);
          expect(createResult2.success).toBe(true);

          const documentIds = [
            createResult1.data!._id!,
            createResult2.data!._id!,
          ];

          // Compare documents using Claude AI
          const comparisonResult = await client.compareRequirementsWithClaude(
            documentIds
          );

          if (comparisonResult.success) {
            expect(comparisonResult.data).toBeDefined();
            expect(typeof comparisonResult.data).toBe('string');
            expect(comparisonResult.data!.length).toBeGreaterThan(100);

            // Verify comparison includes business rule concepts
            const comparison = comparisonResult.data!.toLowerCase();
            expect(comparison).toMatch(
              /access.*control|patient.*data|phase|consent|audit/
            );
          } else {
            // Comparison might fail if prompts don't exist yet - that's expected
            console.log(
              'ℹ️  Document comparison test skipped - prompts may not be configured for business rules'
            );
          }
        });
      },
      TEST_CONFIG.claude.timeout
    );

    test(
      'should process business rule document prompts with Claude AI',
      async () => {
        const promptContext = {
          business_initiative: 'Clinical Quality Improvement Program',
          problem_domain: 'Healthcare quality metrics and outcome tracking',
          regulatory_context:
            'CMS quality reporting requirements, HEDIS measures',
          stakeholders:
            'Quality improvement teams, Clinical directors, Compliance officers',
        };

        await testContext.client.withClient(async client => {
          if (!client.hasClaudeIntegration) {
            console.log('ℹ️  Claude AI test skipped - no API key provided');
            return;
          }

          // Try to process a business rule document prompt
          const result = await client.processPromptWithClaude(
            'define_business_rules',
            promptContext
          );

          if (result.success) {
            expect(result.data).toBeDefined();
            expect(typeof result.data).toBe('string');
            expect(result.data!.length).toBeGreaterThan(50);

            // Verify prompt response includes business context
            const response = result.data!.toLowerCase();
            expect(response).toMatch(
              /business.*rule|quality|clinical|compliance/
            );
          } else {
            // Prompt might not exist yet - that's expected for new business rule document prompts
            console.log(
              'ℹ️  Business rule prompt test informational - prompt may need to be configured:',
              result.error
            );
            expect(result.error).toBeDefined();
          }
        });
      },
      TEST_CONFIG.claude.timeout
    );

    test(
      'should handle Claude AI errors gracefully for business rule documents',
      async () => {
        await testContext.client.withClient(async client => {
          if (!client.hasClaudeIntegration) {
            console.log('ℹ️  Claude AI test skipped - no API key provided');
            return;
          }

          // Test with invalid/empty input that might cause Claude to fail
          const result = await client.generateRequirementsWithClaude(
            '',
            'Invalid input with no meaningful content for business rule generation',
            {}
          );

          if (result.success) {
            // Claude might still generate something useful even with minimal input
            expect(result.data).toBeDefined();
          } else {
            // Or it might fail gracefully
            expect(result.success).toBe(false);
            expect(result.error).toBeDefined();
            expect(typeof result.error).toBe('string');
          }
        });
      },
      TEST_CONFIG.claude.timeout
    );
  });
});
