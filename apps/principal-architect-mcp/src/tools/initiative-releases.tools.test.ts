import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { initiativeReleasesTools } from './initiative-releases.tools.js';

// Mock the api-client and logger modules
vi.mock('../utils/api-client.js', () => ({
  apiClient: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

vi.mock('../utils/logger.js', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Initiative Releases Tools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Tool definitions', () => {
    it('should have 3 tools defined', () => {
      expect(initiativeReleasesTools).toHaveLength(3);
    });

    it('should have create_initiative_release tool', () => {
      const createTool = initiativeReleasesTools.find(
        t => t.name === 'create_initiative_release'
      );
      expect(createTool).toBeDefined();
      expect(createTool?.description).toContain('initiative release plan');
      expect(createTool?.inputSchema).toBeDefined();
    });

    it('should have list_initiative_releases tool', () => {
      const listTool = initiativeReleasesTools.find(
        t => t.name === 'list_initiative_releases'
      );
      expect(listTool).toBeDefined();
      expect(listTool?.description).toContain('List all');
    });

    it('should have get_initiative_release tool', () => {
      const getTool = initiativeReleasesTools.find(
        t => t.name === 'get_initiative_release'
      );
      expect(getTool).toBeDefined();
      expect(getTool?.description).toContain('Get complete');
    });
  });

  describe('Schema validation', () => {
    it('should load initiative-releases schema', () => {
      const createTool = initiativeReleasesTools.find(
        t => t.name === 'create_initiative_release'
      );
      expect(createTool?.inputSchema).toBeDefined();
      expect((createTool?.inputSchema as any).required).toContain('metadata');
      expect((createTool?.inputSchema as any).required).toContain(
        'release_overview'
      );
      expect((createTool?.inputSchema as any).required).toContain('releases');
    });
  });
});
