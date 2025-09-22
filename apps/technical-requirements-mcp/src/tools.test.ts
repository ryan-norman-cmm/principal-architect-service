import { describe, it, expect, vi, beforeEach } from 'vitest';
import { tools, handleToolCall } from './tools';
import axios from 'axios';

// Mock axios
vi.mock('axios', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    patch: vi.fn(),
    isAxiosError: vi.fn(() => true),
  },
}));

const mockedAxios = vi.mocked(axios);

describe('MCP Tools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('tools export', () => {
    it('should export an array of tools', () => {
      expect(Array.isArray(tools)).toBe(true);
      expect(tools.length).toBeGreaterThan(0);
    });

    it('should have create_feature_requirements tool', () => {
      const createTool = tools.find(
        tool => tool.name === 'create_feature_requirements'
      );
      expect(createTool).toBeDefined();
      expect(createTool?.description).toBeTruthy();
      expect(createTool?.inputSchema).toBeDefined();
    });

    it('should have get_feature_requirements tool', () => {
      const getTool = tools.find(
        tool => tool.name === 'get_feature_requirements'
      );
      expect(getTool).toBeDefined();
      expect(getTool?.inputSchema.properties.id).toBeDefined();
    });
  });

  describe('handleToolCall', () => {
    it('should handle unknown tool gracefully', async () => {
      const result = await handleToolCall('unknown_tool', {});
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Unknown tool');
    });

    it('should validate input before processing', async () => {
      // Mock axios to return a validation error
      mockedAxios.post.mockRejectedValue({
        response: {
          status: 400,
          data: { message: 'Validation error: Missing required fields' },
        },
      });

      const result = await handleToolCall('create_feature_requirements', {
        // Missing required fields
      });
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Validation error');
    });
  });
});
