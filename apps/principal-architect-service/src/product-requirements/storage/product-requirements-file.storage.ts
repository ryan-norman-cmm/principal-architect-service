import { Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import type { ProductRequirementsDocument } from '@principal-architect-service/product-requirements-models';

@Injectable()
export class ProductRequirementsFileStorage {
  private readonly storageDir = '/tmp/product-requirements';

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
    productRequirement: ProductRequirementsDocument & { _id: string }
  ): Promise<ProductRequirementsDocument> {
    const filePath = path.join(
      this.storageDir,
      `${productRequirement._id}.json`
    );
    await fs.writeFile(filePath, JSON.stringify(productRequirement, null, 2));
    return productRequirement;
  }

  async findById(id: string): Promise<ProductRequirementsDocument | null> {
    try {
      const filePath = path.join(this.storageDir, `${id}.json`);
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content) as ProductRequirementsDocument;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null;
      }
      throw error;
    }
  }

  async findAll(): Promise<ProductRequirementsDocument[]> {
    try {
      const files = await fs.readdir(this.storageDir);
      const jsonFiles = files.filter(file => file.endsWith('.json'));

      const productRequirements = await Promise.all(
        jsonFiles.map(async file => {
          const filePath = path.join(this.storageDir, file);
          const content = await fs.readFile(filePath, 'utf-8');
          return JSON.parse(content) as ProductRequirementsDocument;
        })
      );

      return productRequirements.sort(
        (a, b) =>
          new Date(
            b.project_metadata.last_modified ||
              b.project_metadata.created_date ||
              ''
          ).getTime() -
          new Date(
            a.project_metadata.last_modified ||
              a.project_metadata.created_date ||
              ''
          ).getTime()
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
    updates: Partial<ProductRequirementsDocument>
  ): Promise<ProductRequirementsDocument | null> {
    const existing = await this.findById(id);
    if (!existing) {
      return null;
    }

    const existingWithId = existing as ProductRequirementsDocument & {
      _id: string;
    };
    const updated = {
      ...existing,
      ...updates,
      _id: existingWithId._id, // Ensure ID doesn't change
      project_metadata: {
        ...existing.project_metadata,
        ...updates.project_metadata,
        last_modified: new Date().toISOString().split('T')[0],
      },
    };

    return this.save(updated as ProductRequirementsDocument & { _id: string });
  }
}
