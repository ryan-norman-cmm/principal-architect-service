import 'reflect-metadata';
import { getMetadataStorage } from 'class-validator';

export interface DTOJSONSchemaProperty {
  type: string;
  description?: string;
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  enum?: string[] | number[];
  items?: DTOJSONSchemaProperty;
}

export interface DTOJSONSchema {
  type: 'object';
  properties: Record<string, DTOJSONSchemaProperty>;
  required: string[];
}

export interface GenerationOptions {
  simplified?: boolean;
  mappings?: Record<string, string>;
}

/**
 * Generate JSON Schema from class-validator decorated DTO class
 */
export function generateJSONSchemaFromDTO(
  dtoClass: new () => unknown,
  options: GenerationOptions = {}
): DTOJSONSchema {
  const metadataStorage = getMetadataStorage();
  const validationMetadatas = metadataStorage.getTargetValidationMetadatas(
    dtoClass,
    dtoClass.name,
    true,
    false
  );

  if (validationMetadatas.length === 0) {
    throw new Error('No validation metadata found for DTO class');
  }

  const properties: Record<string, DTOJSONSchemaProperty> = {};
  const required: string[] = [];

  // Group metadata by property
  const propertyMetadata: Record<string, unknown[]> = {};
  validationMetadatas.forEach(metadata => {
    if (!propertyMetadata[metadata.propertyName]) {
      propertyMetadata[metadata.propertyName] = [];
    }
    propertyMetadata[metadata.propertyName].push(metadata);
  });

  // Process each property
  for (const [propertyName, metadatas] of Object.entries(propertyMetadata)) {
    const property: DTOJSONSchemaProperty = {
      type: 'string', // default
      description: generateDescription(propertyName, options.mappings),
    };

    let isRequired = false;
    let isOptional = false;

    // Process validation metadata
    metadatas.forEach(metadata => {
      // Use the constraint name to determine the type
      const metadataObj = metadata as {
        name?: string;
        type?: string;
        constraints?: unknown[];
      };
      const constraintName = metadataObj.name || metadataObj.type;

      switch (constraintName) {
        case 'isNotEmpty':
          isRequired = true;
          break;
        case 'isOptional':
          isOptional = true;
          break;
        case 'isString':
          property.type = 'string';
          break;
        case 'isArray':
          property.type = 'array';
          property.items = { type: 'string' };
          break;
        case 'minLength':
          property.minLength = metadataObj.constraints?.[0] as number;
          break;
        case 'maxLength':
          property.maxLength = metadataObj.constraints?.[0] as number;
          break;
        case 'isIn':
          property.enum = metadataObj.constraints?.[0] as string[];
          break;
      }
    });

    // Handle simplified mapping
    const outputPropertyName =
      options.simplified && options.mappings?.[propertyName]
        ? propertyName
        : propertyName;

    properties[outputPropertyName] = property;

    // Add to required if not optional
    if (isRequired && !isOptional) {
      required.push(outputPropertyName);
    }
  }

  // Apply simplified mappings if provided
  if (options.simplified && options.mappings) {
    const simplifiedProperties: Record<string, DTOJSONSchemaProperty> = {};
    const simplifiedRequired: string[] = [];

    for (const [simpleKey, dtoKey] of Object.entries(options.mappings)) {
      if (properties[dtoKey]) {
        const prop = { ...properties[dtoKey] };
        prop.description = `${getSimpleDescription(
          simpleKey
        )} (maps to ${dtoKey})`;
        simplifiedProperties[simpleKey] = prop;

        if (required.includes(dtoKey)) {
          simplifiedRequired.push(simpleKey);
        }
      }
    }

    return {
      type: 'object',
      properties: simplifiedProperties,
      required: simplifiedRequired,
    };
  }

  return {
    type: 'object',
    properties,
    required,
  };
}

function generateDescription(
  propertyName: string,
  _mappings?: Record<string, string>
): string {
  const descriptions: Record<string, string> = {
    feature: 'Feature name',
    purpose: 'Purpose description',
    status: 'Current status',
    created: 'Creation date',
    description: 'Feature description',
    priority: 'Priority level',
    tags: 'Tags array',
  };

  return descriptions[propertyName] || `${propertyName} field`;
}

function getSimpleDescription(simpleKey: string): string {
  const descriptions: Record<string, string> = {
    title: 'Feature title',
    description: 'Feature description',
    status: 'Current status',
  };

  return descriptions[simpleKey] || simpleKey;
}
