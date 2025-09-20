// Technical Requirements Models Library
// Dynamic schema generation from JSON Schema - Single Source of Truth

export * from './schema-registry';

// Export generators for advanced use cases
export * from './generators/json-schema-parser';
export * from './generators/zod-generator';
export * from './generators/dto-generator';
export * from './generators/mongoose-generator';

// Export generated DTOs
export * from './dto/technical-requirement.dto';
export * from './dto/metadata.dto';
export * from './dto/basic-info.dto';
