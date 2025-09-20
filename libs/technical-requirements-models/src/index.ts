// Technical Requirements Models Library
// Dynamic schema generation from JSON Schema - Single Source of Truth

import 'reflect-metadata';

export * from './schema-registry';

// Export generators for advanced use cases
export * from './generators/json-schema-parser';
export * from './generators/dto-generator';
export * from './generators/dto-json-schema-generator';
// export * from './generators/zod-generator'; // Keep commented - has dependency issues

// Export generated DTOs (temporarily using simple versions for migration testing)
// export * from './dto/metadata.dto';
// export * from './dto/basic-info.dto';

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
