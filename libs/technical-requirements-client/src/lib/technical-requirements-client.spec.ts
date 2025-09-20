import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  TechnicalRequirementsClient,
  createTechnicalRequirementsClient,
} from './technical-requirements-client';
import { MCPConnection } from './connection';
import type {
  TechnicalRequirement,
  CreateFeatureRequirementsInput,
  UpdateFeatureRequirementsInput,
} from './types';

// Mock the MCPConnection class
vi.mock('./connection');

describe('TechnicalRequirementsClient', () => {
  let client: TechnicalRequirementsClient;
  let mockConnection: any;

  beforeEach(() => {
    // Clear all mocks
    vi.clearAllMocks();

    // Create mock connection
    mockConnection = {
      connect: vi.fn().mockResolvedValue(undefined),
      disconnect: vi.fn().mockResolvedValue(undefined),
      isConnected: false,
      withConnection: vi.fn(),
    };

    // Mock the MCPConnection constructor
    (MCPConnection as any).mockImplementation(() => mockConnection);

    client = new TechnicalRequirementsClient();
  });

  describe('constructor', () => {
    it('should create a client with default config', () => {
      expect(MCPConnection).toHaveBeenCalledWith({});
    });

    it('should create a client with custom config', () => {
      const config = { timeout: 5000 };
      new TechnicalRequirementsClient(config);
      expect(MCPConnection).toHaveBeenCalledWith(config);
    });
  });

  describe('connect', () => {
    it('should call connection.connect()', async () => {
      await client.connect();
      expect(mockConnection.connect).toHaveBeenCalled();
    });
  });

  describe('disconnect', () => {
    it('should call connection.disconnect()', async () => {
      await client.disconnect();
      expect(mockConnection.disconnect).toHaveBeenCalled();
    });
  });

  describe('isConnected', () => {
    it('should return connection.isConnected', () => {
      mockConnection.isConnected = true;
      expect(client.isConnected).toBe(true);

      mockConnection.isConnected = false;
      expect(client.isConnected).toBe(false);
    });
  });

  describe('createFeatureRequirements', () => {
    const mockInput: CreateFeatureRequirementsInput = {
      title: 'Test Feature',
      description: 'Test description',
      status: 'Draft',
    };

    const mockTechnicalRequirement: TechnicalRequirement = {
      _id: 'test-id',
      metadata: {
        feature: 'Test Feature',
        purpose: 'Test purpose',
        targetRelease: '1.0.0',
        status: 'Draft',
        created: '2024-01-01',
        technicalLead: 'Tech Lead',
        productManager: 'PM',
      },
      assumptions: [],
      problemSolutionContext: {
        businessProblem: 'Problem',
        proposedSolution: 'Solution',
        highLevelTechnicalApproach: 'Approach',
        keyTechnicalChallenges: 'Challenges',
        solutionArchitecture: 'Architecture',
        successCriteria: [],
        businessRules: [],
      },
      securityAuthentication: {
        authenticationMethods: [],
        tokenManagement: 'JWT',
        oauthScopes: [],
      },
      serviceDependencies: {
        internalServices: [],
        externalIntegrations: {
          outgoingEndpoints: [],
          incomingEndpoints: [],
        },
        graphqlOperations: {
          queries: [],
          mutations: [],
        },
      },
      healthcareStandards: {
        fhirCompliance: 'R4',
        dataPrivacyRequirements: 'HIPAA',
        auditLoggingRequirements: 'Required',
      },
      workflowOrchestration: {
        workflowDefinitions: [],
      },
      eventsNotifications: {
        eventDefinitions: [],
      },
      uiTechnicalRequirements: {
        screenDefinitions: [],
        componentRequirements: [],
      },
      performanceScale: {
        expectedVolume: '1000/day',
        growthProjections: [],
      },
      testingQuality: {
        testScenarios: [],
        validationChecks: 'Required',
      },
      risksMitigations: {
        identifiedRisks: [],
      },
      openQuestions: [],
    };

    it('should successfully create feature requirements', async () => {
      const mockResponse = {
        content: [
          { type: 'text', text: JSON.stringify(mockTechnicalRequirement) },
        ],
        isError: false,
      };

      mockConnection.withConnection.mockImplementation(async operation => {
        const mockClient = {
          request: vi.fn().mockResolvedValue(mockResponse),
          callTool: vi.fn().mockResolvedValue(mockResponse),
        };
        return operation(mockClient as any);
      });

      const result = await client.createFeatureRequirements(mockInput);

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockTechnicalRequirement);
      expect(mockConnection.withConnection).toHaveBeenCalled();
    });

    it('should handle success message format', async () => {
      const mockResponse = {
        content: [
          {
            type: 'text',
            text: `Successfully created feature requirements: ${JSON.stringify(
              mockTechnicalRequirement
            )}`,
          },
        ],
        isError: false,
      };

      mockConnection.withConnection.mockImplementation(async operation => {
        const mockClient = {
          request: vi.fn().mockResolvedValue(mockResponse),
          callTool: vi.fn().mockResolvedValue(mockResponse),
        };
        return operation(mockClient as any);
      });

      const result = await client.createFeatureRequirements(mockInput);

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockTechnicalRequirement);
    });

    it('should handle MCP errors', async () => {
      const mockResponse = {
        content: [{ type: 'text', text: 'Validation error' }],
        isError: true,
      };

      mockConnection.withConnection.mockImplementation(async operation => {
        const mockClient = {
          request: vi.fn().mockResolvedValue(mockResponse),
          callTool: vi.fn().mockResolvedValue(mockResponse),
        };
        return operation(mockClient as any);
      });

      const result = await client.createFeatureRequirements(mockInput);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Validation error');
    });

    it('should handle connection errors', async () => {
      mockConnection.withConnection.mockRejectedValue(
        new Error('Connection failed')
      );

      const result = await client.createFeatureRequirements(mockInput);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Connection failed');
    });

    it('should handle JSON parse errors', async () => {
      const mockResponse = {
        content: [{ type: 'text', text: 'invalid json' }],
        isError: false,
      };

      mockConnection.withConnection.mockImplementation(async operation => {
        const mockClient = {
          request: vi.fn().mockResolvedValue(mockResponse),
          callTool: vi.fn().mockResolvedValue(mockResponse),
        };
        return operation(mockClient as any);
      });

      const result = await client.createFeatureRequirements(mockInput);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Failed to parse response');
    });
  });

  describe('getFeatureRequirements', () => {
    const testId = 'test-id';

    it('should successfully get feature requirements', async () => {
      const mockTechnicalRequirement: TechnicalRequirement = {
        _id: testId,
        metadata: {
          feature: 'Test Feature',
          purpose: 'Test purpose',
          targetRelease: '1.0.0',
          status: 'Draft',
          created: '2024-01-01',
          technicalLead: 'Tech Lead',
          productManager: 'PM',
        },
        assumptions: [],
        problemSolutionContext: {
          businessProblem: 'Problem',
          proposedSolution: 'Solution',
          highLevelTechnicalApproach: 'Approach',
          keyTechnicalChallenges: 'Challenges',
          solutionArchitecture: 'Architecture',
          successCriteria: [],
          businessRules: [],
        },
        securityAuthentication: {
          authenticationMethods: [],
          tokenManagement: 'JWT',
          oauthScopes: [],
        },
        serviceDependencies: {
          internalServices: [],
          externalIntegrations: {
            outgoingEndpoints: [],
            incomingEndpoints: [],
          },
          graphqlOperations: {
            queries: [],
            mutations: [],
          },
        },
        healthcareStandards: {
          fhirCompliance: 'R4',
          dataPrivacyRequirements: 'HIPAA',
          auditLoggingRequirements: 'Required',
        },
        workflowOrchestration: {
          workflowDefinitions: [],
        },
        eventsNotifications: {
          eventDefinitions: [],
        },
        uiTechnicalRequirements: {
          screenDefinitions: [],
          componentRequirements: [],
        },
        performanceScale: {
          expectedVolume: '1000/day',
          growthProjections: [],
        },
        testingQuality: {
          testScenarios: [],
          validationChecks: 'Required',
        },
        risksMitigations: {
          identifiedRisks: [],
        },
        openQuestions: [],
      };

      const mockResponse = {
        content: [
          { type: 'text', text: JSON.stringify(mockTechnicalRequirement) },
        ],
        isError: false,
      };

      mockConnection.withConnection.mockImplementation(async operation => {
        const mockClient = {
          request: vi.fn().mockResolvedValue(mockResponse),
          callTool: vi.fn().mockResolvedValue(mockResponse),
        };
        return operation(mockClient as any);
      });

      const result = await client.getFeatureRequirements(testId);

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockTechnicalRequirement);
    });

    it('should handle errors', async () => {
      mockConnection.withConnection.mockRejectedValue(new Error('Not found'));

      const result = await client.getFeatureRequirements(testId);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Not found');
    });
  });

  describe('updateFeatureRequirements', () => {
    const testId = 'test-id';
    const updates: UpdateFeatureRequirementsInput = {
      'metadata.status': 'Review',
    };

    it('should successfully update feature requirements', async () => {
      const mockResponse = {
        content: [{ type: 'text', text: '{"updated": true}' }],
        isError: false,
      };

      mockConnection.withConnection.mockImplementation(async operation => {
        const mockClient = {
          request: vi.fn().mockResolvedValue(mockResponse),
          callTool: vi.fn().mockResolvedValue(mockResponse),
        };
        return operation(mockClient as any);
      });

      const result = await client.updateFeatureRequirements(testId, updates);

      expect(result.success).toBe(true);
      expect(result.data).toEqual({ updated: true });
    });
  });

  describe('findRequirementsByFeature', () => {
    const featureName = 'Test Feature';

    it('should successfully find requirements by feature', async () => {
      const mockRequirements: TechnicalRequirement[] = [];
      const mockResponse = {
        content: [{ type: 'text', text: JSON.stringify(mockRequirements) }],
        isError: false,
      };

      mockConnection.withConnection.mockImplementation(async operation => {
        const mockClient = {
          request: vi.fn().mockResolvedValue(mockResponse),
          callTool: vi.fn().mockResolvedValue(mockResponse),
        };
        return operation(mockClient as any);
      });

      const result = await client.findRequirementsByFeature(featureName);

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockRequirements);
    });
  });

  describe('withClient', () => {
    it('should handle operation with existing connection', async () => {
      mockConnection.isConnected = true;
      const operation = vi.fn().mockResolvedValue('result');

      const result = await client.withClient(operation);

      expect(result).toBe('result');
      expect(operation).toHaveBeenCalledWith(client);
      expect(mockConnection.connect).not.toHaveBeenCalled();
      expect(mockConnection.disconnect).not.toHaveBeenCalled();
    });

    it('should connect and disconnect for new connection', async () => {
      // Start with disconnected state
      let isConnected = false;
      Object.defineProperty(mockConnection, 'isConnected', {
        get: () => isConnected,
        configurable: true,
      });

      const operation = vi.fn().mockResolvedValue('result');

      // Mock connect to change state
      mockConnection.connect.mockImplementation(async () => {
        isConnected = true;
      });

      const result = await client.withClient(operation);

      expect(result).toBe('result');
      expect(operation).toHaveBeenCalledWith(client);
      expect(mockConnection.connect).toHaveBeenCalled();
      expect(mockConnection.disconnect).toHaveBeenCalled();
    });

    it('should handle operation errors', async () => {
      // Start with disconnected state
      let isConnected = false;
      Object.defineProperty(mockConnection, 'isConnected', {
        get: () => isConnected,
        configurable: true,
      });

      const operation = vi
        .fn()
        .mockRejectedValue(new Error('Operation failed'));

      // Mock connect to change state
      mockConnection.connect.mockImplementation(async () => {
        isConnected = true;
      });

      await expect(client.withClient(operation)).rejects.toThrow(
        'Operation failed'
      );
      expect(mockConnection.connect).toHaveBeenCalled();
      expect(mockConnection.disconnect).toHaveBeenCalled();
    });
  });
});

describe('createTechnicalRequirementsClient', () => {
  it('should create a new client instance', () => {
    const client = createTechnicalRequirementsClient();
    expect(client).toBeInstanceOf(TechnicalRequirementsClient);
  });

  it('should pass config to client constructor', () => {
    const config = { timeout: 5000 };
    createTechnicalRequirementsClient(config);
    expect(MCPConnection).toHaveBeenCalledWith(config);
  });
});
