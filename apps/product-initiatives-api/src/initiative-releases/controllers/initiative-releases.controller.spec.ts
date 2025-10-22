import { InitiativeReleasesController } from './initiative-releases.controller';
import type { InitiativeReleasesService } from '../services/initiative-releases.service';
import type { CreateInitiativeReleaseDto } from '../dto/create-initiative-release.dto';

describe('InitiativeReleasesController', () => {
  let controller: InitiativeReleasesController;
  let service: InitiativeReleasesService;

  const mockReleaseDto: CreateInitiativeReleaseDto = {
    metadata: {
      initiative_name: 'Test Initiative',
      initiative_id: 'INIT-001',
      total_releases: 3,
      target_release: 'MVP Phase 1',
    },
    release_overview: {
      summary_table: [
        {
          release_id: 'REL-001',
          name: 'Foundation Release',
          sequence_number: 1,
          priority_score: 9.5,
          user_capability: 'Users can create accounts',
          category: 'MVP',
        },
      ],
      key_insights: {
        fastest_path: 'Focus on authentication first',
      },
    },
    releases: [
      {
        release_id: 'REL-001',
        name: 'Foundation Release',
        category: 'MVP',
        priority_score: 9.5,
        value_summary: 'Establish user authentication and onboarding',
        scope: {
          user_capabilities: ['Create account', 'Login', 'View profile'],
        },
        validation: {
          hypothesis: 'Users need account functionality first',
          metrics: [
            {
              metric: 'Signup completion rate',
              target: '80%',
              frequency: 'daily',
            },
          ],
        },
      },
    ],
  };

  const mockStored = {
    ...mockReleaseDto,
    id: 'uuid-123',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    service = {
      create: vi.fn(),
      findAll: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    } as unknown as InitiativeReleasesService;

    controller = new InitiativeReleasesController(service);
  });

  describe('POST /initiative-releases', () => {
    it('should create a new initiative release', async () => {
      (service.create as any).mockResolvedValue(mockStored);

      const result = await controller.create(mockReleaseDto);

      expect(result).toEqual(mockStored);
      expect(service.create).toHaveBeenCalledWith(mockReleaseDto);
    });
  });

  describe('GET /initiative-releases', () => {
    it('should return all initiative releases', async () => {
      const releases = [mockStored];
      (service.findAll as any).mockResolvedValue(releases);

      const result = await controller.findAll();

      expect(result).toEqual(releases);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('GET /initiative-releases/:id', () => {
    it('should return a single initiative release', async () => {
      (service.findOne as any).mockResolvedValue(mockStored);

      const result = await controller.findOne('uuid-123');

      expect(result).toEqual(mockStored);
      expect(service.findOne).toHaveBeenCalledWith('uuid-123');
    });
  });

  describe('PATCH /initiative-releases/:id', () => {
    it('should update an initiative release', async () => {
      const updateDto = {
        metadata: {
          ...mockReleaseDto.metadata,
          total_releases: 4,
        },
      };

      const updated = { ...mockStored, ...updateDto };
      (service.update as any).mockResolvedValue(updated);

      const result = await controller.update('uuid-123', updateDto as any);

      expect(result).toEqual(updated);
      expect(service.update).toHaveBeenCalledWith('uuid-123', updateDto);
    });
  });

  describe('DELETE /initiative-releases/:id', () => {
    it('should delete an initiative release', async () => {
      (service.remove as any).mockResolvedValue(undefined);

      const result = await controller.remove('uuid-123');

      expect(result).toBeUndefined();
      expect(service.remove).toHaveBeenCalledWith('uuid-123');
    });
  });
});
