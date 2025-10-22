import { Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import type { CreateBusinessRuleDocumentDto } from '../dto/create-business-rule-document.dto';

export interface StoredBusinessRuleDocument
  extends CreateBusinessRuleDocumentDto {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class BusinessRuleDocumentsStorageService {
  private readonly storageDir = '/tmp/business-rule-documents';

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
    dto: CreateBusinessRuleDocumentDto
  ): Promise<StoredBusinessRuleDocument> {
    const now = new Date();
    const document: StoredBusinessRuleDocument = {
      ...dto,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
    };

    const filePath = path.join(this.storageDir, `${document.id}.json`);
    await fs.writeFile(filePath, JSON.stringify(document, null, 2));
    return document;
  }

  async findAll(): Promise<StoredBusinessRuleDocument[]> {
    try {
      const files = await fs.readdir(this.storageDir);
      const jsonFiles = files.filter(file => file.endsWith('.json'));

      const documents = await Promise.all(
        jsonFiles.map(async file => {
          const filePath = path.join(this.storageDir, file);
          const content = await fs.readFile(filePath, 'utf-8');
          return JSON.parse(content) as StoredBusinessRuleDocument;
        })
      );

      return documents.sort(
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

  async findById(id: string): Promise<StoredBusinessRuleDocument | null> {
    try {
      const filePath = path.join(this.storageDir, `${id}.json`);
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content) as StoredBusinessRuleDocument;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null;
      }
      throw error;
    }
  }

  async update(
    id: string,
    updateDto: Partial<CreateBusinessRuleDocumentDto>
  ): Promise<StoredBusinessRuleDocument | null> {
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
