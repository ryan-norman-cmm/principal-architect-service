// Technical Requirements Models Library
// Simple DTOs for technical requirements

import 'reflect-metadata';

// Temporary simple DTOs for migration validation
export class MetadataDto {
  name!: string;
  description!: string;
}

export class BasicInfoDto {
  description!: string;
  priority!: 'Low' | 'Medium' | 'High' | 'Critical';
  tags?: string[];
}
