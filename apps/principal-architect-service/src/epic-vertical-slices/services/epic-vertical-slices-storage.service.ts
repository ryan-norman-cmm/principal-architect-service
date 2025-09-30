import { Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import type { EpicVerticalSlicesDocument } from '@principal-architect-service/epic-vertical-slices-models';

export interface StoredEpicVerticalSlices extends EpicVerticalSlicesDocument {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class EpicVerticalSlicesStorageService {
  private readonly storageDir = '/tmp/epic-vertical-slices';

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
    doc: EpicVerticalSlicesDocument
  ): Promise<StoredEpicVerticalSlices> {
    const now = new Date();
    const stored: StoredEpicVerticalSlices = {
      ...doc,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
    };

    const filePath = path.join(this.storageDir, `${stored.id}.json`);
    await fs.writeFile(filePath, JSON.stringify(stored, null, 2));
    return stored;
  }

  async findAll(): Promise<StoredEpicVerticalSlices[]> {
    try {
      const files = await fs.readdir(this.storageDir);
      const jsonFiles = files.filter(file => file.endsWith('.json'));

      const slices = await Promise.all(
        jsonFiles.map(async file => {
          const filePath = path.join(this.storageDir, file);
          const content = await fs.readFile(filePath, 'utf-8');
          return JSON.parse(content) as StoredEpicVerticalSlices;
        })
      );

      return slices.sort(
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

  async findById(id: string): Promise<StoredEpicVerticalSlices | null> {
    try {
      const filePath = path.join(this.storageDir, `${id}.json`);
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content) as StoredEpicVerticalSlices;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null;
      }
      throw error;
    }
  }

  async update(
    id: string,
    updateDoc: Partial<EpicVerticalSlicesDocument>
  ): Promise<StoredEpicVerticalSlices | null> {
    const existing = await this.findById(id);
    if (!existing) {
      return null;
    }

    const updated = {
      ...existing,
      ...updateDoc,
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
