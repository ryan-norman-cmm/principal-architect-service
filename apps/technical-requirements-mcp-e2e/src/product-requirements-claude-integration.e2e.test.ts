import { TechnicalRequirementsClient } from '@principal-architect-service/technical-requirements-client';
import { configService } from '@principal-architect-service/config';

describe('Product Requirements MCP Claude AI Integration E2E Tests', () => {
  let client: TechnicalRequirementsClient;
  let createdProductRequirementIds: string[] = [];

  beforeAll(async () => {
    const claudeConfig = {
      apiKey: configService.get('ANTHROPIC_API_KEY'),
      model: 'claude-3-5-sonnet-20241022',
      maxTokens: 4000,
    };

    client = new TechnicalRequirementsClient({
      command: 'npx',
      args: ['tsx', 'apps/technical-requirements-mcp/src/index.ts'],
      timeout: 30000,
      claudeConfig,
    });

    await client.connect();
  });

  afterAll(async () => {
    // Clean up any created product requirements
    for (const id of createdProductRequirementIds) {
      try {
        await client.deleteProductRequirement?.(id);
      } catch {
        // Ignore cleanup errors
      }
    }

    await client.disconnect();
  });

  afterEach(async () => {
    // Clean up after each test
    for (const id of createdProductRequirementIds) {
      try {
        await client.deleteProductRequirement?.(id);
      } catch {
        // Ignore cleanup errors
      }
    }
    createdProductRequirementIds = [];
  });

  describe('Product Requirements MCP Tools', () => {
    it('should create a comprehensive product requirement for e-commerce platform', async () => {
      const productRequirementInput = {
        metadata: {
          productName: 'E-Commerce Mobile App',
          purpose:
            'Develop a comprehensive mobile application for online shopping with enhanced user experience and seamless payment integration',
          status: 'Draft' as const,
          owner: 'Product Manager - Mobile Team',
        },
        productDefinition: {
          problemStatement:
            'Current customers struggle with a fragmented shopping experience across different channels, leading to cart abandonment and reduced customer satisfaction',
          solutionOverview:
            'Create a unified mobile application that provides personalized shopping experience, streamlined checkout process, and integrated customer support',
          targetUsers: [
            'Mobile shoppers',
            'Existing web customers',
            'New customer segments',
          ],
          valueProposition:
            'Increase mobile conversion rates by 40% and improve customer retention through personalized experiences',
        },
        userStories: {
          epics: [
            {
              title: 'Product Discovery and Search',
              description:
                'Enable customers to easily find and discover products through intuitive search and browsing capabilities',
              userStories: [
                'As a customer, I can search for products using text, voice, or image',
                'As a customer, I can filter and sort search results based on my preferences',
                'As a customer, I can save products to wishlist for later purchase',
              ],
            },
            {
              title: 'Seamless Checkout Experience',
              description:
                'Provide a frictionless checkout process with multiple payment options',
              userStories: [
                'As a customer, I can complete checkout in under 3 steps',
                'As a customer, I can use multiple payment methods including digital wallets',
                'As a customer, I can save my payment and shipping information securely',
              ],
            },
          ],
          acceptanceCriteria: [
            'App loads within 2 seconds on 4G networks',
            'Search results display within 1 second',
            'Checkout completion rate exceeds 85%',
            'App maintains 4.5+ star rating in app stores',
          ],
        },
        businessRequirements: {
          businessGoals: [
            'Increase mobile revenue by 50% within 12 months',
            'Achieve 1 million active monthly users within 18 months',
            'Reduce customer acquisition cost by 25%',
          ],
          successMetrics: [
            {
              metric: 'Mobile conversion rate',
              target: '8.5%',
              timeframe: '6 months',
            },
            {
              metric: 'Average order value',
              target: '$85',
              timeframe: '12 months',
            },
            {
              metric: 'Customer lifetime value',
              target: '$450',
              timeframe: '24 months',
            },
          ],
          constraints: [
            'Must comply with PCI DSS standards for payment processing',
            'Must support iOS 14+ and Android 8+',
            'Must integrate with existing inventory management system',
          ],
        },
        technicalConsiderations: {
          platformRequirements: [
            'Native iOS and Android applications',
            'Responsive web app as fallback',
            'Offline capability for browsing',
          ],
          performanceRequirements: [
            'App startup time under 3 seconds',
            'Image loading optimization with progressive enhancement',
            'Support for 10,000 concurrent users',
          ],
          securityRequirements: [
            'End-to-end encryption for sensitive data',
            'Biometric authentication support',
            'GDPR compliance for data handling',
          ],
        },
      };

      const result = await client.createProductRequirements(
        productRequirementInput
      );

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data!.id).toBeDefined();
      expect(result.data!.metadata.productName).toBe('E-Commerce Mobile App');
      expect(result.data!.productDefinition.problemStatement).toContain(
        'fragmented shopping experience'
      );
      expect(result.data!.userStories?.epics).toHaveLength(2);
      expect(result.data!.businessRequirements?.successMetrics).toHaveLength(3);

      createdProductRequirementIds.push(result.data!.id);
    });

    it('should retrieve a product requirement and validate complete structure', async () => {
      // First create a product requirement
      const createInput = {
        metadata: {
          productName: 'Healthcare Patient Portal',
          purpose:
            'Develop a secure patient portal for accessing medical records and scheduling appointments',
          status: 'Review' as const,
          owner: 'Healthcare Product Team',
        },
        productDefinition: {
          problemStatement:
            'Patients currently face difficulties accessing their medical information and scheduling appointments, leading to inefficient healthcare delivery',
          solutionOverview:
            'Create a comprehensive patient portal that enables secure access to medical records, appointment scheduling, and communication with healthcare providers',
          targetUsers: [
            'Patients',
            'Healthcare providers',
            'Administrative staff',
          ],
        },
      };

      const createResult = await client.createProductRequirements(createInput);
      expect(createResult.success).toBe(true);

      const productRequirementId = createResult.data!.id;
      createdProductRequirementIds.push(productRequirementId);

      // Now retrieve the product requirement
      const getResult = await client.getProductRequirements(
        productRequirementId
      );

      expect(getResult.success).toBe(true);
      expect(getResult.data).toBeDefined();
      expect(getResult.data!.id).toBe(productRequirementId);
      expect(getResult.data!.metadata.productName).toBe(
        'Healthcare Patient Portal'
      );
      expect(getResult.data!.metadata.status).toBe('Review');
      expect(getResult.data!.productDefinition.targetUsers).toContain(
        'Patients'
      );
    });

    it('should update a product requirement with additional requirements', async () => {
      // First create a basic product requirement
      const createInput = {
        metadata: {
          productName: 'Financial Analytics Dashboard',
          purpose:
            'Create an analytics dashboard for financial data visualization and reporting',
          status: 'Draft' as const,
          owner: 'FinTech Product Manager',
        },
        productDefinition: {
          problemStatement:
            'Financial analysts need better tools for data visualization and trend analysis to make informed investment decisions',
          solutionOverview:
            'Develop an interactive dashboard that provides real-time financial analytics, customizable charts, and automated reporting capabilities',
          targetUsers: [
            'Financial analysts',
            'Investment managers',
            'Executive leadership',
          ],
        },
      };

      const createResult = await client.createProductRequirements(createInput);
      expect(createResult.success).toBe(true);

      const productRequirementId = createResult.data!.id;
      createdProductRequirementIds.push(productRequirementId);

      // Now update with additional requirements
      const updateInput = {
        metadata: {
          status: 'Review' as const,
        },
        businessRequirements: {
          businessGoals: [
            'Reduce report generation time by 75%',
            'Increase analyst productivity by 50%',
            'Improve decision-making speed by 40%',
          ],
          successMetrics: [
            {
              metric: 'Report generation time',
              target: '< 30 seconds',
              timeframe: '3 months',
            },
            {
              metric: 'User adoption rate',
              target: '90%',
              timeframe: '6 months',
            },
          ],
        },
        technicalConsiderations: {
          performanceRequirements: [
            'Dashboard loads within 5 seconds',
            'Real-time data updates every 15 seconds',
            'Support for 500 concurrent users',
          ],
          securityRequirements: [
            'Role-based access control',
            'Data encryption at rest and in transit',
            'Audit logging for all user actions',
          ],
        },
      };

      const updateResult = await client.updateProductRequirements(
        productRequirementId,
        updateInput
      );

      expect(updateResult.success).toBe(true);
      expect(updateResult.data).toBeDefined();
      expect(updateResult.data!.metadata.status).toBe('Review');
      expect(
        updateResult.data!.businessRequirements?.businessGoals
      ).toHaveLength(3);
      expect(
        updateResult.data!.technicalConsiderations?.performanceRequirements
      ).toHaveLength(3);
      expect(updateResult.data!.metadata.lastModified).toBeDefined();
    });

    it('should handle validation errors for invalid product requirement data', async () => {
      const invalidInput = {
        metadata: {
          productName: '', // Too short
          purpose: 'Short', // Too short
          status: 'InvalidStatus' as any, // Invalid enum
          owner: 'O', // Too short
        },
        productDefinition: {
          problemStatement: 'Short', // Too short
          solutionOverview: 'Short', // Too short
          targetUsers: [], // Empty array
        },
      };

      const result = await client.createProductRequirements(invalidInput);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.error).toContain('validation');
    });

    it('should handle non-existent product requirement retrieval', async () => {
      const result = await client.getProductRequirements('non-existent-id');

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.error).toContain('not found');
    });

    it('should handle non-existent product requirement update', async () => {
      const updateInput = {
        metadata: {
          productName: 'Updated Product Name',
        },
      };

      const result = await client.updateProductRequirements(
        'non-existent-id',
        updateInput
      );

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.error).toContain('not found');
    });
  });

  describe('Product Requirements Claude AI Integration Tests', () => {
    it('should generate product requirements with Claude AI for digital transformation initiative', async () => {
      if (!client.hasClaudeIntegration) {
        console.log('Skipping Claude AI test - API key not configured');
        return;
      }

      const featureName = 'Enterprise Digital Transformation Platform';
      const businessContext = `
        We need to develop a comprehensive digital transformation platform that enables large enterprises
        to modernize their legacy systems, adopt cloud technologies, and implement data-driven decision making.

        Key challenges:
        - Legacy system integration complexities
        - Data silos across departments
        - Resistance to change from stakeholders
        - Security and compliance requirements

        Success criteria:
        - Reduce operational costs by 30%
        - Improve process efficiency by 50%
        - Enable real-time analytics and reporting
        - Ensure enterprise-grade security and compliance
      `;

      const additionalContext = {
        industry: 'Enterprise Software',
        timeline: '18 months',
        budget: '$5M',
        teamSize: '25 developers',
        compliance: ['SOC 2', 'GDPR', 'HIPAA'],
      };

      const result = await client.generateRequirementsWithClaude(
        featureName,
        businessContext,
        additionalContext
      );

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data!.length).toBeGreaterThan(100); // Should generate substantial content

      // Verify the generated content contains relevant information
      const generatedContent = result.data!.toLowerCase();
      expect(generatedContent).toContain('digital transformation');
      expect(generatedContent).toContain('legacy system');
      expect(generatedContent).toContain('enterprise');
      expect(generatedContent).toContain('security');
    });

    it('should process MCP prompt for product requirements analysis with Claude AI', async () => {
      if (!client.hasClaudeIntegration) {
        console.log('Skipping Claude AI test - API key not configured');
        return;
      }

      // First create a product requirement to analyze
      const productRequirementInput = {
        metadata: {
          productName: 'IoT Smart Home Platform',
          purpose:
            'Develop an integrated IoT platform for smart home automation and energy management',
          status: 'Draft' as const,
          owner: 'IoT Product Team',
        },
        productDefinition: {
          problemStatement:
            'Homeowners struggle with managing multiple smart devices from different manufacturers, leading to fragmented user experience and inefficient energy usage',
          solutionOverview:
            'Create a unified IoT platform that integrates various smart home devices, provides intelligent automation, and optimizes energy consumption',
          targetUsers: [
            'Homeowners',
            'Property managers',
            'Energy-conscious consumers',
          ],
        },
        technicalConsiderations: {
          platformRequirements: [
            'Support for Zigbee, Z-Wave, and Wi-Fi protocols',
            'Cloud-based device management',
            'Mobile and web applications',
          ],
          securityRequirements: [
            'End-to-end encryption for device communication',
            'Regular security updates for connected devices',
            'Network segmentation for IoT devices',
          ],
        },
      };

      const createResult = await client.createProductRequirements(
        productRequirementInput
      );
      expect(createResult.success).toBe(true);

      const productRequirementId = createResult.data!.id;
      createdProductRequirementIds.push(productRequirementId);

      // Use Claude to analyze the product requirements gaps
      const analysisResult = await client.analyzeRequirementsGapsWithClaude(
        productRequirementId
      );

      expect(analysisResult.success).toBe(true);
      expect(analysisResult.data).toBeDefined();
      expect(analysisResult.data!.length).toBeGreaterThan(50);

      // Verify the analysis contains relevant insights
      const analysisContent = analysisResult.data!.toLowerCase();
      expect(analysisContent).toMatch(
        /(gap|missing|recommendation|improvement|consider)/
      );
    });

    it('should compare multiple product requirements using Claude AI', async () => {
      if (!client.hasClaudeIntegration) {
        console.log('Skipping Claude AI test - API key not configured');
        return;
      }

      // Create two product requirements to compare
      const productRequirement1 = {
        metadata: {
          productName: 'Video Streaming Platform',
          purpose:
            'Develop a scalable video streaming platform for educational content',
          status: 'Draft' as const,
          owner: 'EdTech Team',
        },
        productDefinition: {
          problemStatement:
            'Educational institutions need a reliable platform for delivering video content to students with varying internet connectivity',
          solutionOverview:
            'Build a streaming platform with adaptive bitrate, offline viewing capabilities, and comprehensive analytics',
          targetUsers: ['Students', 'Educators', 'Institution administrators'],
        },
      };

      const productRequirement2 = {
        metadata: {
          productName: 'Corporate Training Platform',
          purpose:
            'Create a comprehensive platform for employee training and skill development',
          status: 'Draft' as const,
          owner: 'HR Technology Team',
        },
        productDefinition: {
          problemStatement:
            'Companies struggle to provide consistent, engaging training experiences across distributed teams',
          solutionOverview:
            'Develop an integrated platform that combines video content, interactive assessments, and progress tracking',
          targetUsers: ['Employees', 'HR managers', 'Training coordinators'],
        },
      };

      // Create both product requirements
      const createResult1 = await client.createProductRequirements(
        productRequirement1
      );
      const createResult2 = await client.createProductRequirements(
        productRequirement2
      );

      expect(createResult1.success).toBe(true);
      expect(createResult2.success).toBe(true);

      const id1 = createResult1.data!.id;
      const id2 = createResult2.data!.id;
      createdProductRequirementIds.push(id1, id2);

      // Compare the product requirements using Claude
      const comparisonResult = await client.compareRequirementsWithClaude([
        id1,
        id2,
      ]);

      expect(comparisonResult.success).toBe(true);
      expect(comparisonResult.data).toBeDefined();
      expect(comparisonResult.data!.length).toBeGreaterThan(100);

      // Verify the comparison contains relevant analysis
      const comparisonContent = comparisonResult.data!.toLowerCase();
      expect(comparisonContent).toMatch(
        /(similar|different|comparison|contrast|both)/
      );
      expect(
        comparisonContent.includes('streaming') ||
          comparisonContent.includes('training')
      ).toBe(true);
    });

    it('should handle Claude AI integration errors gracefully', async () => {
      if (!client.hasClaudeIntegration) {
        console.log('Skipping Claude AI test - API key not configured');
        return;
      }

      // Test with invalid feature name
      const result = await client.generateRequirementsWithClaude('', '', {});

      // Should handle the error gracefully
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });
});
