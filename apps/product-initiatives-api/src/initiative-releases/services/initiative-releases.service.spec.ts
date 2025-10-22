import { NotFoundException } from '@nestjs/common';
import { InitiativeReleasesService } from './initiative-releases.service';
import type { InitiativeReleasesStorageService } from './initiative-releases-storage.service';
import type { CreateInitiativeReleaseDto } from '../dto/create-initiative-release.dto';

describe('InitiativeReleasesService', () => {
  let service: InitiativeReleasesService;
  let storageService: InitiativeReleasesStorageService;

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

  beforeEach(() => {
    storageService = {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    } as unknown as InitiativeReleasesStorageService;

    service = new InitiativeReleasesService(storageService);
  });

  describe('create', () => {
    it('should create and return a new initiative release', async () => {
      const mockStored = {
        ...mockReleaseDto,
        id: 'uuid-123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (storageService.create as any).mockResolvedValue(mockStored);

      const result = await service.create(mockReleaseDto);

      expect(result).toEqual(mockStored);
      expect(storageService.create).toHaveBeenCalledWith(mockReleaseDto);
    });
  });

  describe('findAll', () => {
    it('should return all initiative releases', async () => {
      const mockReleases = [
        {
          ...mockReleaseDto,
          id: 'uuid-1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      (storageService.findAll as any).mockResolvedValue(mockReleases);

      const result = await service.findAll();

      expect(result).toEqual(mockReleases);
      expect(storageService.findAll).toHaveBeenCalled();
    });

    it('should return empty array when no releases exist', async () => {
      (storageService.findAll as any).mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a single initiative release by ID', async () => {
      const mockStored = {
        ...mockReleaseDto,
        id: 'uuid-123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (storageService.findById as any).mockResolvedValue(mockStored);

      const result = await service.findOne('uuid-123');

      expect(result).toEqual(mockStored);
      expect(storageService.findById).toHaveBeenCalledWith('uuid-123');
    });

    it('should throw NotFoundException when release not found', async () => {
      (storageService.findById as any).mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('update', () => {
    it('should update and return the modified release', async () => {
      const updateDto = {
        metadata: {
          ...mockReleaseDto.metadata,
          total_releases: 4,
        },
      };

      const mockStored = {
        ...mockReleaseDto,
        ...updateDto,
        id: 'uuid-123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (storageService.findById as any).mockResolvedValue(mockStored);
      (storageService.update as any).mockResolvedValue(mockStored);

      const result = await service.update('uuid-123', updateDto);

      expect(result).toEqual(mockStored);
      expect(storageService.findById).toHaveBeenCalledWith('uuid-123');
      expect(storageService.update).toHaveBeenCalledWith('uuid-123', updateDto);
    });

    it('should throw NotFoundException when release not found for update', async () => {
      (storageService.findById as any).mockResolvedValue(null);

      await expect(
        service.update('non-existent-id', { metadata: {} as any })
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete a release and return void', async () => {
      const mockStored = {
        ...mockReleaseDto,
        id: 'uuid-123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (storageService.findById as any).mockResolvedValue(mockStored);
      (storageService.delete as any).mockResolvedValue(true);

      await expect(service.remove('uuid-123')).resolves.toBeUndefined();

      expect(storageService.delete).toHaveBeenCalledWith('uuid-123');
    });

    it('should throw NotFoundException when release not found for deletion', async () => {
      (storageService.delete as any).mockResolvedValue(false);

      await expect(service.remove('non-existent-id')).rejects.toThrow(
        NotFoundException
      );
    });
  });
});
