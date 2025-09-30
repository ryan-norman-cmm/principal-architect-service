import { Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import type { TechnicalEstimatesDocument } from '@principal-architect-service/technical-estimates-models';

@Injectable()
export class TechnicalEstimatesFileStorage {
  private readonly storageDir = '/tmp/technical-estimates';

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

  async save(
    technicalEstimate: TechnicalEstimatesDocument & { _id: string }
  ): Promise<TechnicalEstimatesDocument> {
    const filePath = path.join(
      this.storageDir,
      `${technicalEstimate._id}.json`
    );
    await fs.writeFile(filePath, JSON.stringify(technicalEstimate, null, 2));
    return technicalEstimate;
  }

  async findById(id: string): Promise<TechnicalEstimatesDocument | null> {
    try {
      const filePath = path.join(this.storageDir, `${id}.json`);
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content) as TechnicalEstimatesDocument;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null;
      }
      throw error;
    }
  }

  async findAll(): Promise<TechnicalEstimatesDocument[]> {
    try {
      const files = await fs.readdir(this.storageDir);
      const jsonFiles = files.filter(file => file.endsWith('.json'));

      const technicalEstimates = await Promise.all(
        jsonFiles.map(async file => {
          const filePath = path.join(this.storageDir, file);
          const content = await fs.readFile(filePath, 'utf-8');
          return JSON.parse(content) as TechnicalEstimatesDocument;
        })
      );

      return technicalEstimates.sort(
        (a, b) =>
          new Date(b.metadata.created).getTime() -
          new Date(a.metadata.created).getTime()
      );
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      throw error;
    }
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

  async update(
    id: string,
    updates: Partial<TechnicalEstimatesDocument>
  ): Promise<TechnicalEstimatesDocument | null> {
    const existing = await this.findById(id);
    if (!existing) {
      return null;
    }

    const existingWithId = existing as TechnicalEstimatesDocument & {
      _id: string;
    };
    const updated = {
      ...existing,
      ...updates,
      _id: existingWithId._id, // Ensure ID doesn't change
    };

    return this.save(updated as TechnicalEstimatesDocument & { _id: string });
  }
}
