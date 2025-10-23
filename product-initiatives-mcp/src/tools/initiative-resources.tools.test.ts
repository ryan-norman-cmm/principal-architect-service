import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { initiativeResourcesTools } from './initiative-resources.tools.js';

// Mock the api-client and logger modules
vi.mock('../utils/api-client.js', () => ({
  apiClient: {
    post: vi.fn(),
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

vi.mock('../utils/logger.js', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
  },
}));

describe('Initiative Resources Tools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Tool definitions', () => {
    it('should have 4 tools defined', () => {
      expect(initiativeResourcesTools).toHaveLength(4);
    });

    it('should have create_initiative_resource tool', () => {
      const createTool = initiativeResourcesTools.find(
        t => t.name === 'create_initiative_resource'
      );
      expect(createTool).toBeDefined();
      expect(createTool?.description).toContain(
        'Create a new initiative resource'
      );
      expect(createTool?.inputSchema).toBeDefined();
    });

    it('should have list_initiative_resources tool', () => {
      const listTool = initiativeResourcesTools.find(
        t => t.name === 'list_initiative_resources'
      );
      expect(listTool).toBeDefined();
      expect(listTool?.description).toContain(
        'Retrieve all initiative resources'
      );
    });

    it('should have get_initiative_resource tool', () => {
      const getTool = initiativeResourcesTools.find(
        t => t.name === 'get_initiative_resource'
      );
      expect(getTool).toBeDefined();
      expect(getTool?.description).toContain(
        'Retrieve a single initiative resource'
      );
    });

    it('should have update_initiative_resource tool', () => {
      const updateTool = initiativeResourcesTools.find(
        t => t.name === 'update_initiative_resource'
      );
      expect(updateTool).toBeDefined();
      expect(updateTool?.description).toContain(
        'Update an existing initiative resource'
      );
    });
  });

  describe('Schema validation', () => {
    it('should load initiative-resources schema for create tool', () => {
      const createTool = initiativeResourcesTools.find(
        t => t.name === 'create_initiative_resource'
      );
      expect(createTool?.inputSchema).toBeDefined();
      expect((createTool?.inputSchema as any).required).toContain('name');
      expect((createTool?.inputSchema as any).properties).toHaveProperty(
        'name'
      );
      expect((createTool?.inputSchema as any).properties).toHaveProperty(
        'description'
      );
      expect((createTool?.inputSchema as any).properties).toHaveProperty(
        'confluenceUrl'
      );
      expect((createTool?.inputSchema as any).properties).toHaveProperty(
        'jiraUrl'
      );
    });

    it('should have correct get tool schema', () => {
      const getTool = initiativeResourcesTools.find(
        t => t.name === 'get_initiative_resource'
      );
      expect(getTool?.inputSchema).toBeDefined();
      expect((getTool?.inputSchema as any).required).toContain('id');
      expect((getTool?.inputSchema as any).properties).toHaveProperty('id');
    });

    it('should have correct update tool schema', () => {
      const updateTool = initiativeResourcesTools.find(
        t => t.name === 'update_initiative_resource'
      );
      expect(updateTool?.inputSchema).toBeDefined();
      expect((updateTool?.inputSchema as any).required).toContain('id');
      expect((updateTool?.inputSchema as any).properties).toHaveProperty('id');
      expect((updateTool?.inputSchema as any).properties).toHaveProperty(
        'updates'
      );
    });
  });
});
