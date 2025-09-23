import { Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { ProductRequirement } from '../interfaces/product-requirement.interface';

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
    productRequirement: ProductRequirement
  ): Promise<ProductRequirement> {
    const filePath = path.join(
      this.storageDir,
      `${productRequirement.id}.json`
    );
    await fs.writeFile(filePath, JSON.stringify(productRequirement, null, 2));
    return productRequirement;
  }

  async findById(id: string): Promise<ProductRequirement | null> {
    try {
      const filePath = path.join(this.storageDir, `${id}.json`);
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content) as ProductRequirement;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null;
      }
      throw error;
    }
  }

  async findAll(): Promise<ProductRequirement[]> {
    try {
      const files = await fs.readdir(this.storageDir);
      const jsonFiles = files.filter(file => file.endsWith('.json'));

      const productRequirements = await Promise.all(
        jsonFiles.map(async file => {
          const filePath = path.join(this.storageDir, file);
          const content = await fs.readFile(filePath, 'utf-8');
          return JSON.parse(content) as ProductRequirement;
        })
      );

      return productRequirements.sort(
        (a, b) =>
          new Date(
            b.metadata.lastModified || b.metadata.created || ''
          ).getTime() -
          new Date(
            a.metadata.lastModified || a.metadata.created || ''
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
    updates: Partial<ProductRequirement>
  ): Promise<ProductRequirement | null> {
    const existing = await this.findById(id);
    if (!existing) {
      return null;
    }

    const updated = {
      ...existing,
      ...updates,
      id: existing.id, // Ensure ID doesn't change
      metadata: {
        ...existing.metadata,
        ...updates.metadata,
        lastModified: new Date().toISOString().split('T')[0],
      },
    };

    return this.save(updated);
  }
}
