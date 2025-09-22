import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import type { CreateTechnicalRequirementDto } from '../dto/create-technical-requirement.dto';

export interface StoredTechnicalRequirement
  extends CreateTechnicalRequirementDto {
  _id: string;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class FileStorageService {
  private readonly logger = new Logger(FileStorageService.name);
  private readonly storagePath = path.join(
    process.cwd(),
    'tmp',
    'technical-requirements.json'
  );

  constructor() {
    this.initializeStorage();
  }

  private async initializeStorage(): Promise<void> {
    await this.ensureStorageDirectory();
    await this.ensureValidStorageFile();
  }

  private async ensureValidStorageFile(): Promise<void> {
    try {
      // Check if file exists and is valid
      const data = await fs.readFile(this.storagePath, 'utf8');

      if (!data.trim()) {
        // File is empty, initialize with empty array
        await this.writeData([]);
        this.logger.log('Initialized empty storage file');
        return;
      }

      // Try to parse to validate JSON
      JSON.parse(data);
      this.logger.log('Storage file is valid');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        // File doesn't exist, create it
        await this.writeData([]);
        this.logger.log('Created new storage file');
      } else {
        // File exists but is corrupted
        this.logger.warn('Storage file is corrupted, resetting');
        await this.resetStorageFile();
      }
    }
  }

  private async ensureStorageDirectory(): Promise<void> {
    try {
      const dir = path.dirname(this.storagePath);
      await fs.mkdir(dir, { recursive: true });
    } catch (error) {
      this.logger.error('Failed to create storage directory', error);
    }
  }

  private async readData(): Promise<StoredTechnicalRequirement[]> {
    try {
      const data = await fs.readFile(this.storagePath, 'utf8');

      // Handle empty file or whitespace-only content
      if (!data.trim()) {
        this.logger.warn(
          'Storage file is empty, initializing with empty array'
        );
        return [];
      }

      return JSON.parse(data);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        // File doesn't exist, return empty array
        return [];
      }

      // Handle JSON parse errors or other read errors
      if (error instanceof SyntaxError) {
        this.logger.error(
          'Storage file contains invalid JSON, resetting to empty array',
          error
        );
        // Backup the corrupted file and reset
        await this.resetStorageFile();
        return [];
      }

      this.logger.error('Failed to read storage file', error);
      return [];
    }
  }

  private async resetStorageFile(): Promise<void> {
    try {
      // Create backup of corrupted file
      const backupPath = `${this.storagePath}.backup.${Date.now()}`;
      try {
        await fs.copyFile(this.storagePath, backupPath);
        this.logger.warn(`Corrupted storage file backed up to: ${backupPath}`);
      } catch (copyError) {
        this.logger.warn('Could not backup corrupted file', copyError);
      }

      // Reset to empty array
      await this.writeData([]);
      this.logger.log('Storage file reset to empty array');
    } catch (error) {
      this.logger.error('Failed to reset storage file', error);
    }
  }

  private async writeData(data: StoredTechnicalRequirement[]): Promise<void> {
    try {
      await fs.writeFile(this.storagePath, JSON.stringify(data, null, 2));
    } catch (error) {
      this.logger.error('Failed to write storage file', error);
      throw error;
    }
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  async create(
    dto: CreateTechnicalRequirementDto
  ): Promise<StoredTechnicalRequirement> {
    const data = await this.readData();
    const now = new Date();

    const requirement: StoredTechnicalRequirement = {
      ...dto,
      _id: this.generateId(),
      createdAt: now,
      updatedAt: now,
    };

    data.push(requirement);
    await this.writeData(data);

    this.logger.log(
      `Created technical requirement with ID: ${requirement._id}`
    );
    return requirement;
  }

  async findOne(id: string): Promise<StoredTechnicalRequirement | null> {
    const data = await this.readData();
    return data.find(item => item._id === id) || null;
  }

  async update(
    id: string,
    updateDto: Partial<CreateTechnicalRequirementDto>
  ): Promise<StoredTechnicalRequirement | null> {
    const data = await this.readData();
    const index = data.findIndex(item => item._id === id);

    if (index === -1) {
      return null;
    }

    const updated = {
      ...data[index],
      ...updateDto,
      updatedAt: new Date(),
    };

    data[index] = updated;
    await this.writeData(data);

    this.logger.log(`Updated technical requirement with ID: ${id}`);
    return updated;
  }

  async deleteAll(): Promise<void> {
    await this.writeData([]);
    this.logger.log('Cleared all technical requirements');
  }
}
