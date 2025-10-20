import { Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import type { CreateInitiativeReleaseDto } from '../dto/create-initiative-release.dto';

export interface StoredInitiativeRelease extends CreateInitiativeReleaseDto {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class InitiativeReleasesStorageService {
  private readonly storageDir = '/tmp/initiative-releases';

  constructor() {
    this.ensureStorageDirectory();
  }

  private async ensureStorageDirectory(): Promise<void> {
    try {
      await fs.access(this.storageDir);
    } catch {
      await fs.mkdir(this.storageDir, { recursive: true });
    }
  }

  async create(
    dto: CreateInitiativeReleaseDto
  ): Promise<StoredInitiativeRelease> {
    const now = new Date();
    const release: StoredInitiativeRelease = {
      ...dto,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
    };

    const filePath = path.join(this.storageDir, `${release.id}.json`);
    await fs.writeFile(filePath, JSON.stringify(release, null, 2));
    return release;
  }

  async findAll(): Promise<StoredInitiativeRelease[]> {
    try {
      const files = await fs.readdir(this.storageDir);
      const jsonFiles = files.filter(file => file.endsWith('.json'));

      const releases = await Promise.all(
        jsonFiles.map(async file => {
          const filePath = path.join(this.storageDir, file);
          const content = await fs.readFile(filePath, 'utf-8');
          return JSON.parse(content) as StoredInitiativeRelease;
        })
      );

      return releases.sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  async findById(id: string): Promise<StoredInitiativeRelease | null> {
    try {
      const filePath = path.join(this.storageDir, `${id}.json`);
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content) as StoredInitiativeRelease;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null;
      }
      throw error;
    }
  }

  async update(
    id: string,
    updateDto: Partial<CreateInitiativeReleaseDto>
  ): Promise<StoredInitiativeRelease | null> {
    const existing = await this.findById(id);
    if (!existing) {
      return null;
    }

    const updated = {
      ...existing,
      ...updateDto,
      id: existing.id, // Ensure ID doesn't change
      updatedAt: new Date(),
    };

    const filePath = path.join(this.storageDir, `${id}.json`);
    await fs.writeFile(filePath, JSON.stringify(updated, null, 2));
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    try {
      const filePath = path.join(this.storageDir, `${id}.json`);
      await fs.unlink(filePath);
      return true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return false;
      }
      throw error;
    }
  }
}
