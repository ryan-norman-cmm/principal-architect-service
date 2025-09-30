import axios from 'axios';
import { configService } from '@principal-architect-service/config';
import { handleToolCall } from '../../epic-vertical-slices-mcp/src/tools';

const API_BASE_URL = configService.get('API_URL');

describe('Epic Vertical Slices E2E Tests', () => {
  let createdEpicBreakdownId: string;

  beforeAll(async () => {
    // Set API URL for MCP tools
    process.env.API_URL = API_BASE_URL;

    // Wait for the API to be available
    let retries = 10;
    while (retries > 0) {
      try {
        await axios.get(`${API_BASE_URL}/health`);
        break;
      } catch (error) {
        retries--;
        if (retries === 0) throw error;
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  });

  afterEach(async () => {
    // Clean up created epic breakdown
    if (createdEpicBreakdownId) {
      try {
        await axios.delete(
          `${API_BASE_URL}/epic-vertical-slices/${createdEpicBreakdownId}`
        );
        createdEpicBreakdownId = '';
      } catch {
        // Ignore errors during cleanup
      }
    }
  });

  describe('API Endpoints', () => {
    describe('POST /api/epic-vertical-slices', () => {
      it('should create a new epic vertical slices breakdown', async () => {
        const epicBreakdownData = {
          metadata: {
            initiative_name: 'E2E Test Initiative',
            initiative_id: 'INIT-001',
            total_epics: 2,
            target_release: 'MVP Phase 1',
          },
          epics: [
            {
              epic_id: 'EPIC-001',
              epic_name: 'Foundation Setup',
              epic_type: 'infrastructure',
              value_proposition: {
                user_story:
                  'As a developer, I want infrastructure setup so that development can begin',
                business_impact: 'Enables all future development work',
                user_outcome: 'Development team can start building features',
                key_personas: ['Developers', 'DevOps'],
              },
              sequence_rationale: {
                priority_score: 9.5,
                sequence_number: 1,
                sequencing_reason: 'Must come first - foundational',
                scoring_breakdown: {
                  user_value: 8,
                  learning_potential: 10,
                  technical_risk_reduction: 10,
                  build_cost_inverse: 9,
                  dependency_minimal: 10,
                },
              },
              scope: {
                included: {
                  user_capabilities: ['Infrastructure provisioning'],
                  technical_components: {
                    services: ['API Gateway', 'Database'],
                    integrations: ['CI/CD Pipeline'],
                  },
                },
                excluded: [
                  {
                    capability: 'Advanced monitoring',
                    reason: 'Not needed for MVP',
                    deferred_to: 'EPIC-003',
                  },
                ],
                tradeoffs: [
                  {
                    decision: 'Use managed services',
                    chosen_approach: 'AWS managed services',
                    alternatives_considered: 'Self-hosted infrastructure',
                    when_to_revisit: 'When scale exceeds 10k users',
                  },
                ],
              },
              success_metrics: {
                leading_indicators: [
                  {
                    metric: 'Infrastructure uptime',
                    target: '99.9%',
                    measurement_method: 'CloudWatch',
                    measurement_frequency: 'daily',
                  },
                ],
                lagging_indicators: [
                  {
                    metric: 'Deployment success rate',
                    target: '95%',
                    measurement_method: 'CI/CD logs',
                  },
                ],
                learning_objectives: [
                  {
                    assumption: 'AWS services meet our needs',
                    validation_method: 'Deploy and test',
                    success_criteria: 'All services operational',
                    impact_if_invalid: 'Switch to alternative cloud provider',
                    risk_level: 'medium',
                  },
                ],
              },
              dependencies: {
                prerequisite_epics: [],
                parallel_epics: [],
                blocking_items: [
                  {
                    item: 'AWS account setup',
                    owner: 'DevOps Team',
                    status: 'resolved',
                    impact: 'Cannot deploy without account',
                  },
                ],
              },
              release_strategy: {
                deployment_approach: 'gradual_rollout',
                rollout_plan: 'Deploy to dev, then staging, then prod',
                rollback_criteria: ['Uptime < 99%', 'Error rate > 1%'],
              },
            },
            {
              epic_id: 'EPIC-002',
              epic_name: 'User Authentication',
              epic_type: 'user_facing',
              value_proposition: {
                user_story:
                  'As a user, I want to log in securely so that I can access the system',
                business_impact: 'Enables secure user access',
                user_outcome: 'Users can authenticate and access features',
                key_personas: ['End Users'],
              },
              sequence_rationale: {
                priority_score: 8.5,
                sequence_number: 2,
                sequencing_reason: 'Core security feature needed early',
              },
              scope: {
                included: {
                  user_capabilities: ['Login', 'Logout', 'Password reset'],
                  technical_components: {
                    ui_screens: ['Login page', 'Reset password page'],
                    services: ['Auth service'],
                  },
                },
                excluded: [
                  {
                    capability: 'OAuth integration',
                    reason: 'Not required for MVP',
                    deferred_to: 'EPIC-004',
                  },
                ],
                tradeoffs: [
                  {
                    decision: 'Email-only authentication',
                    chosen_approach: 'Username/password only',
                    alternatives_considered: 'Social login, SSO',
                  },
                ],
              },
              success_metrics: {
                leading_indicators: [
                  {
                    metric: 'Login success rate',
                    target: '99%',
                    measurement_method: 'Analytics',
                  },
                ],
                lagging_indicators: [
                  {
                    metric: 'User adoption',
                    target: '80% of invited users',
                    measurement_method: 'User database',
                  },
                ],
                learning_objectives: [
                  {
                    assumption: 'Users prefer email login',
                    validation_method: 'User feedback survey',
                    success_criteria: '>70% satisfaction',
                    impact_if_invalid: 'Add social login',
                  },
                ],
              },
              dependencies: {
                prerequisite_epics: [
                  {
                    epic_id: 'EPIC-001',
                    reason: 'Needs infrastructure',
                  },
                ],
                parallel_epics: [],
                blocking_items: [],
              },
            },
          ],
          sequencing_rationale: {
            delivery_tracks: [
              {
                track_name: 'Foundation Track',
                purpose: 'Establish infrastructure and security',
                epic_ids: ['EPIC-001', 'EPIC-002'],
                owning_teams: ['Platform Team'],
              },
            ],
            key_principles: [
              'Infrastructure first',
              'Security early',
              'Iterate quickly',
            ],
          },
        };

        const response = await axios.post(
          `${API_BASE_URL}/epic-vertical-slices`,
          epicBreakdownData
        );

        expect(response.status).toBe(201);
        expect(response.data).toHaveProperty('id');
        expect(response.data.metadata.initiative_name).toBe(
          'E2E Test Initiative'
        );
        expect(response.data.epics).toHaveLength(2);
        expect(response.data.epics[0].epic_id).toBe('EPIC-001');

        createdEpicBreakdownId = response.data.id;
      });
    });

    describe('GET /api/epic-vertical-slices', () => {
      it('should list all epic breakdowns', async () => {
        const response = await axios.get(
          `${API_BASE_URL}/epic-vertical-slices`
        );

        expect(response.status).toBe(200);
        expect(Array.isArray(response.data)).toBe(true);
      });
    });

    describe('GET /api/epic-vertical-slices/:id', () => {
      it('should get an epic breakdown by ID', async () => {
        // Create first
        const createResponse = await axios.post(
          `${API_BASE_URL}/epic-vertical-slices`,
          {
            metadata: {
              initiative_name: 'Test Initiative',
              initiative_id: 'INIT-002',
              total_epics: 1,
            },
            epics: [
              {
                epic_id: 'EPIC-001',
                epic_name: 'Test Epic',
                value_proposition: {
                  user_story: 'Test story',
                  business_impact: 'Test impact',
                  user_outcome: 'Test outcome',
                },
                sequence_rationale: {
                  priority_score: 5,
                  sequencing_reason: 'Test reason',
                },
                scope: {
                  included: {},
                  excluded: [],
                  tradeoffs: [],
                },
                success_metrics: {
                  leading_indicators: [],
                  lagging_indicators: [],
                  learning_objectives: [],
                },
                dependencies: {
                  prerequisite_epics: [],
                  parallel_epics: [],
                  blocking_items: [],
                },
              },
            ],
          }
        );

        createdEpicBreakdownId = createResponse.data.id;

        // Then get
        const response = await axios.get(
          `${API_BASE_URL}/epic-vertical-slices/${createdEpicBreakdownId}`
        );

        expect(response.status).toBe(200);
        expect(response.data.id).toBe(createdEpicBreakdownId);
        expect(response.data.metadata.initiative_name).toBe('Test Initiative');
      });
    });

    describe('PATCH /api/epic-vertical-slices/:id', () => {
      it('should update an epic breakdown', async () => {
        // Create first
        const createResponse = await axios.post(
          `${API_BASE_URL}/epic-vertical-slices`,
          {
            metadata: {
              initiative_name: 'Original Name',
              initiative_id: 'INIT-003',
              total_epics: 1,
            },
            epics: [
              {
                epic_id: 'EPIC-001',
                epic_name: 'Test Epic',
                value_proposition: {
                  user_story: 'Test story',
                  business_impact: 'Test impact',
                  user_outcome: 'Test outcome',
                },
                sequence_rationale: {
                  priority_score: 5,
                  sequencing_reason: 'Test reason',
                },
                scope: {
                  included: {},
                  excluded: [],
                  tradeoffs: [],
                },
                success_metrics: {
                  leading_indicators: [],
                  lagging_indicators: [],
                  learning_objectives: [],
                },
                dependencies: {
                  prerequisite_epics: [],
                  parallel_epics: [],
                  blocking_items: [],
                },
              },
            ],
          }
        );

        createdEpicBreakdownId = createResponse.data.id;

        // Then update
        const response = await axios.patch(
          `${API_BASE_URL}/epic-vertical-slices/${createdEpicBreakdownId}`,
          {
            metadata: {
              initiative_name: 'Updated Name',
              initiative_id: 'INIT-003',
              total_epics: 1,
            },
          }
        );

        expect(response.status).toBe(200);
        expect(response.data.metadata.initiative_name).toBe('Updated Name');
      });
    });

    describe('DELETE /api/epic-vertical-slices/:id', () => {
      it('should delete an epic breakdown', async () => {
        // Create first
        const createResponse = await axios.post(
          `${API_BASE_URL}/epic-vertical-slices`,
          {
            metadata: {
              initiative_name: 'To Delete',
              initiative_id: 'INIT-004',
              total_epics: 1,
            },
            epics: [
              {
                epic_id: 'EPIC-001',
                epic_name: 'Test Epic',
                value_proposition: {
                  user_story: 'Test story',
                  business_impact: 'Test impact',
                  user_outcome: 'Test outcome',
                },
                sequence_rationale: {
                  priority_score: 5,
                  sequencing_reason: 'Test reason',
                },
                scope: {
                  included: {},
                  excluded: [],
                  tradeoffs: [],
                },
                success_metrics: {
                  leading_indicators: [],
                  lagging_indicators: [],
                  learning_objectives: [],
                },
                dependencies: {
                  prerequisite_epics: [],
                  parallel_epics: [],
                  blocking_items: [],
                },
              },
            ],
          }
        );

        const { id } = createResponse.data;

        // Then delete
        const response = await axios.delete(
          `${API_BASE_URL}/epic-vertical-slices/${id}`
        );

        expect(response.status).toBe(204);

        // Verify it's gone
        try {
          await axios.get(`${API_BASE_URL}/epic-vertical-slices/${id}`);
          fail('Should have thrown 404');
        } catch (error: any) {
          expect(error.response.status).toBe(404);
        }
      });
    });
  });

  describe('MCP Tools', () => {
    describe('create_epic_breakdown', () => {
      it('should create epic breakdown via MCP tool', async () => {
        const epicData = {
          metadata: {
            initiative_name: 'MCP Test Initiative',
            initiative_id: 'MCP-001',
            total_epics: 1,
          },
          epics: [
            {
              epic_id: 'EPIC-001',
              epic_name: 'MCP Test Epic',
              value_proposition: {
                user_story: 'Test story',
                business_impact: 'Test impact',
                user_outcome: 'Test outcome',
              },
              sequence_rationale: {
                priority_score: 7,
                sequencing_reason: 'Test via MCP',
              },
              scope: {
                included: {},
                excluded: [],
                tradeoffs: [],
              },
              success_metrics: {
                leading_indicators: [],
                lagging_indicators: [],
                learning_objectives: [],
              },
              dependencies: {
                prerequisite_epics: [],
                parallel_epics: [],
                blocking_items: [],
              },
            },
          ],
        };

        const result = await handleToolCall('create_epic_breakdown', epicData);

        expect(result.isError).toBeFalsy();
        expect(result.content).toHaveLength(1);
        expect(result.content[0].type).toBe('text');

        const responseData = JSON.parse(result.content[0].text);
        expect(responseData).toHaveProperty('id');
        expect(responseData.metadata.initiative_name).toBe(
          'MCP Test Initiative'
        );

        createdEpicBreakdownId = responseData.id;
      });
    });

    describe('list_epic_breakdowns', () => {
      it('should list epic breakdowns via MCP tool', async () => {
        const result = await handleToolCall('list_epic_breakdowns', {});

        expect(result.isError).toBeFalsy();
        expect(result.content).toHaveLength(1);
        expect(result.content[0].type).toBe('text');

        const responseData = JSON.parse(result.content[0].text);
        expect(Array.isArray(responseData)).toBe(true);
      });
    });

    describe('get_epic_breakdown', () => {
      it('should get epic breakdown via MCP tool', async () => {
        // Create first via API
        const createResponse = await axios.post(
          `${API_BASE_URL}/epic-vertical-slices`,
          {
            metadata: {
              initiative_name: 'Get Test',
              initiative_id: 'GET-001',
              total_epics: 1,
            },
            epics: [
              {
                epic_id: 'EPIC-001',
                epic_name: 'Test',
                value_proposition: {
                  user_story: 'Test',
                  business_impact: 'Test',
                  user_outcome: 'Test',
                },
                sequence_rationale: {
                  priority_score: 5,
                  sequencing_reason: 'Test',
                },
                scope: {
                  included: {},
                  excluded: [],
                  tradeoffs: [],
                },
                success_metrics: {
                  leading_indicators: [],
                  lagging_indicators: [],
                  learning_objectives: [],
                },
                dependencies: {
                  prerequisite_epics: [],
                  parallel_epics: [],
                  blocking_items: [],
                },
              },
            ],
          }
        );

        createdEpicBreakdownId = createResponse.data.id;

        // Get via MCP
        const result = await handleToolCall('get_epic_breakdown', {
          id: createdEpicBreakdownId,
        });

        expect(result.isError).toBeFalsy();
        expect(result.content).toHaveLength(1);

        const responseData = JSON.parse(result.content[0].text);
        expect(responseData.id).toBe(createdEpicBreakdownId);
      });
    });
  });
});
