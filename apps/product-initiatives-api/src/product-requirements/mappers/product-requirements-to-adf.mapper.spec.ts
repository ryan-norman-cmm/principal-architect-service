import { describe, it, expect, beforeEach } from 'vitest';
import { ProductRequirementsToADFMapper } from './product-requirements-to-adf.mapper';
import type { ProductRequirementsDocument } from '@product-initiatives-api/product-requirements-models';

describe('ProductRequirementsToADFMapper', () => {
  let mapper: ProductRequirementsToADFMapper;

  beforeEach(() => {
    mapper = new ProductRequirementsToADFMapper();
  });

  describe('mapToADF', () => {
    it('should generate valid ADF for complete product requirements document', () => {
      const resource: ProductRequirementsDocument = {
        _id: 'test-1',
        project_metadata: {
          project_status: 'In Progress',
          author: 'Test Author',
          created_date: '2025-11-04',
          last_modified: '2025-11-04',
        },
        users_and_stakeholders: {
          roles: [
            {
              user_type: 'Admin',
              needs_to_do: 'Manage users',
              current_user_count: 10,
              usage_frequency: 'Daily',
              network_category: 'Internal',
              pain_points: ['Slow performance'],
              goals: ['Improve efficiency'],
              primary_use_cases: ['User management'],
            },
          ],
        },
        ui_requirements: {
          pages_screens: [
            {
              page_name: 'Dashboard',
              purpose: 'Overview',
              user_roles: ['Admin'],
              data_elements: [
                {
                  element: 'User count',
                  description: 'Total users',
                  source: 'Database',
                },
              ],
              user_actions: [
                {
                  action: 'View users',
                  description: 'Display user list',
                },
              ],
            },
          ],
        },
        workflows: [
          {
            name: 'User Registration',
            frequency: 'High',
            volume: 100,
            starting_point: 'Registration form',
            success_endpoint: 'Confirmation email',
            steps: [
              {
                action: 'Fill form',
                actor: 'User',
              },
            ],
            decision_points: [
              {
                decision: 'Validate email',
                information_needed: 'Email format',
                outcomes: 'Success or error',
                decision_maker: 'System',
              },
            ],
          },
        ],
        services_integrations: {
          internal_services: [
            {
              service_name: 'Auth Service',
              purpose: 'Authentication',
            },
          ],
          external_services: [
            {
              service_name: 'Email Provider',
              integration_method: 'REST API',
            },
          ],
        },
        problem_and_solution: {
          problem_statement: 'Users need a better dashboard',
          primary_sufferer: {
            role: 'Admin',
            impact: 'High',
          },
          secondary_impact: {
            stakeholders: ['Users'],
            impact: 'Medium',
          },
          proposed_solution: 'Build new dashboard',
          user_facing_capabilities: ['View metrics'],
          core_services: ['Analytics'],
          expected_benefits: ['Better insights'],
        },
        feature_summary: {
          assumptions: ['Users have internet'],
          success_metrics: [
            {
              success_indicator: 'User satisfaction',
              leading_indicators: ['Faster load time'],
              lagging_indicators: ['Survey results'],
            },
          ],
        },
        access_permissions: {
          roles: [
            {
              role_name: 'Admin',
              permissions: [
                {
                  resource: 'Users',
                  actions: ['read', 'write'],
                },
              ],
              restrictions: ['Cannot delete system users'],
            },
          ],
        },
        requirements_priority: {
          must_have: [
            {
              requirement: 'User authentication',
              justification: 'Security requirement',
            },
          ],
          wont_have: [
            {
              requirement: 'Social login',
              reason_excluded: 'Out of scope',
              future_release: true,
            },
          ],
        },
        open_questions_risks: {
          risks: [
            {
              risk_description: 'Performance issues',
              probability: 'Medium',
              impact: 'High',
              mitigation_strategy: 'Load testing',
              owner: 'Tech Lead',
              status: 'Open',
            },
          ],
          dependencies: [
            {
              dependency: 'Auth service ready',
              type: 'Internal',
              owner: 'Platform team',
              target_date: '2025-12-01',
              risk_if_delayed: 'Cannot launch',
            },
          ],
        },
        appendix: {
          glossary: [
            {
              term: 'Dashboard',
              definition: 'Overview screen',
              context: 'Main UI',
            },
          ],
        },
        requirement_open_items: [
          {
            open_item: 'What is the maximum user count?',
            answer: '1000 users',
            answered_by: 'Product Manager',
            answered_on: '2025-11-01',
          },
        ],
      };

      const adf = mapper.mapToADF(resource);

      expect(adf).toBeDefined();
      expect(adf.type).toBe('doc');
      expect(adf.content).toBeDefined();
      expect(adf.content.length).toBeGreaterThan(0);
    });

    it('should handle minimal product requirements with only required fields', () => {
      const resource: ProductRequirementsDocument = {
        _id: 'test-minimal',
        project_metadata: {
          project_status: 'Draft',
          author: 'Test',
          created_date: '2025-11-04',
          last_modified: '2025-11-04',
        },
      };

      const adf = mapper.mapToADF(resource);

      expect(adf).toBeDefined();
      expect(adf.type).toBe('doc');
    });

    it('should handle null/undefined optional fields gracefully', () => {
      const resource: ProductRequirementsDocument = {
        _id: 'test-null',
        project_metadata: {
          project_status: 'Draft',
          author: 'Test',
          created_date: '2025-11-04',
          last_modified: '2025-11-04',
        },
        users_and_stakeholders: undefined,
        ui_requirements: undefined,
        workflows: undefined,
        services_integrations: undefined,
        problem_and_solution: undefined,
        feature_summary: undefined,
        access_permissions: undefined,
        requirements_priority: undefined,
        open_questions_risks: undefined,
        appendix: undefined,
        requirement_open_items: undefined,
      };

      expect(() => mapper.mapToADF(resource)).not.toThrow();
    });

    it('should handle empty arrays', () => {
      const resource: ProductRequirementsDocument = {
        _id: 'test-empty',
        project_metadata: {
          project_status: 'Draft',
          author: 'Test',
          created_date: '2025-11-04',
          last_modified: '2025-11-04',
        },
        users_and_stakeholders: {
          roles: [],
        },
        ui_requirements: {
          pages_screens: [],
        },
        workflows: [],
        services_integrations: {
          internal_services: [],
          external_services: [],
        },
        requirement_open_items: [],
      };

      const adf = mapper.mapToADF(resource);

      expect(adf).toBeDefined();
    });
  });

  describe('section builders', () => {
    it('should build document metadata section', () => {
      const resource: ProductRequirementsDocument = {
        _id: 'test-meta',
        project_metadata: {
          project_status: 'In Progress',
          author: 'Test Author',
          created_date: '2025-11-04',
          last_modified: '2025-11-04',
        },
      };

      const adf = mapper.mapToADF(resource);

      expect(adf.content).toBeDefined();
      // Metadata should be in first few nodes
      expect(adf.content.length).toBeGreaterThan(0);
    });

    it('should build summary section with counts', () => {
      const resource: ProductRequirementsDocument = {
        _id: 'test-summary',
        project_metadata: {
          project_status: 'Draft',
          author: 'Test',
          created_date: '2025-11-04',
          last_modified: '2025-11-04',
        },
        users_and_stakeholders: {
          roles: [
            {
              user_type: 'User',
              needs_to_do: 'Test',
              current_user_count: 5,
              usage_frequency: 'Daily',
              network_category: 'Internal',
            },
          ],
        },
        ui_requirements: {
          pages_screens: [
            {
              page_name: 'Page 1',
              purpose: 'Test',
              user_roles: ['User'],
            },
          ],
        },
      };

      const adf = mapper.mapToADF(resource);

      expect(adf.content).toBeDefined();
    });

    it('should handle workflows with decision points', () => {
      const resource: ProductRequirementsDocument = {
        _id: 'test-workflows',
        project_metadata: {
          project_status: 'Draft',
          author: 'Test',
          created_date: '2025-11-04',
          last_modified: '2025-11-04',
        },
        workflows: [
          {
            name: 'Test Workflow',
            frequency: 'High',
            volume: 10,
            starting_point: 'Start',
            success_endpoint: 'End',
            steps: [
              {
                action: 'Step 1',
                actor: 'User',
              },
            ],
            decision_points: [
              {
                decision: 'Approve?',
                information_needed: 'Criteria',
                outcomes: 'Yes/No',
                decision_maker: 'Manager',
              },
            ],
          },
        ],
      };

      const adf = mapper.mapToADF(resource);

      expect(adf.content).toBeDefined();
    });

    it('should handle problem and solution section with all subsections', () => {
      const resource: ProductRequirementsDocument = {
        _id: 'test-problem-solution',
        project_metadata: {
          project_status: 'Draft',
          author: 'Test',
          created_date: '2025-11-04',
          last_modified: '2025-11-04',
        },
        problem_and_solution: {
          problem_statement: 'Test problem',
          primary_sufferer: {
            role: 'User',
            impact: 'High',
          },
          secondary_impact: {
            stakeholders: ['Admin'],
            impact: 'Low',
          },
          proposed_solution: 'Test solution',
          user_facing_capabilities: ['Feature 1'],
          core_services: ['Service 1'],
          expected_benefits: ['Benefit 1'],
        },
        feature_summary: {
          assumptions: ['Assumption 1'],
          success_metrics: [
            {
              success_indicator: 'Metric 1',
              leading_indicators: ['Leading 1'],
              lagging_indicators: ['Lagging 1'],
            },
          ],
        },
      };

      const adf = mapper.mapToADF(resource);

      expect(adf.content).toBeDefined();
    });

    it('should handle UI requirements with screen details', () => {
      const resource: ProductRequirementsDocument = {
        _id: 'test-ui',
        project_metadata: {
          project_status: 'Draft',
          author: 'Test',
          created_date: '2025-11-04',
          last_modified: '2025-11-04',
        },
        ui_requirements: {
          pages_screens: [
            {
              page_name: 'Test Screen',
              purpose: 'Testing',
              user_roles: ['User'],
              data_elements: [
                {
                  element: 'Field 1',
                  description: 'Test field',
                  source: 'DB',
                },
              ],
              user_actions: [
                {
                  action: 'Click',
                  description: 'Test action',
                },
              ],
            },
          ],
        },
      };

      const adf = mapper.mapToADF(resource);

      expect(adf.content).toBeDefined();
    });

    it('should handle access permissions matrix', () => {
      const resource: ProductRequirementsDocument = {
        _id: 'test-access',
        project_metadata: {
          project_status: 'Draft',
          author: 'Test',
          created_date: '2025-11-04',
          last_modified: '2025-11-04',
        },
        access_permissions: {
          roles: [
            {
              role_name: 'Admin',
              permissions: [
                {
                  resource: 'Users',
                  actions: ['read', 'write'],
                },
              ],
              restrictions: ['Cannot delete'],
            },
          ],
        },
      };

      const adf = mapper.mapToADF(resource);

      expect(adf.content).toBeDefined();
    });

    it('should handle requirements priority section', () => {
      const resource: ProductRequirementsDocument = {
        _id: 'test-priority',
        project_metadata: {
          project_status: 'Draft',
          author: 'Test',
          created_date: '2025-11-04',
          last_modified: '2025-11-04',
        },
        requirements_priority: {
          must_have: [
            {
              requirement: 'Auth',
              justification: 'Security',
            },
          ],
          wont_have: [
            {
              requirement: 'Feature X',
              reason_excluded: 'Out of scope',
              future_release: false,
            },
          ],
        },
      };

      const adf = mapper.mapToADF(resource);

      expect(adf.content).toBeDefined();
    });

    it('should handle risks and dependencies section', () => {
      const resource: ProductRequirementsDocument = {
        _id: 'test-risks',
        project_metadata: {
          project_status: 'Draft',
          author: 'Test',
          created_date: '2025-11-04',
          last_modified: '2025-11-04',
        },
        open_questions_risks: {
          risks: [
            {
              risk_description: 'Risk 1',
              probability: 'High',
              impact: 'Medium',
              mitigation_strategy: 'Plan',
              owner: 'Team Lead',
              status: 'Open',
            },
          ],
          dependencies: [
            {
              dependency: 'Service ready',
              type: 'Internal',
              owner: 'Team',
              target_date: '2025-12-01',
              risk_if_delayed: 'Delay launch',
            },
          ],
        },
      };

      const adf = mapper.mapToADF(resource);

      expect(adf.content).toBeDefined();
    });

    it('should handle appendix with glossary', () => {
      const resource: ProductRequirementsDocument = {
        _id: 'test-appendix',
        project_metadata: {
          project_status: 'Draft',
          author: 'Test',
          created_date: '2025-11-04',
          last_modified: '2025-11-04',
        },
        appendix: {
          glossary: [
            {
              term: 'API',
              definition: 'Application Programming Interface',
              context: 'Backend',
            },
          ],
        },
      };

      const adf = mapper.mapToADF(resource);

      expect(adf.content).toBeDefined();
    });

    it('should handle missing requirements section', () => {
      const resource: ProductRequirementsDocument = {
        _id: 'test-missing',
        project_metadata: {
          project_status: 'Draft',
          author: 'Test',
          created_date: '2025-11-04',
          last_modified: '2025-11-04',
        },
        requirement_open_items: [
          {
            open_item: 'Question 1',
            answer: 'Answer 1',
            answered_by: 'PM',
            answered_on: '2025-11-01',
          },
        ],
      };

      const adf = mapper.mapToADF(resource);

      expect(adf.content).toBeDefined();
    });
  });
});
