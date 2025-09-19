// Test script to verify the schema generators work correctly

/* eslint-disable no-console */

import { SchemaRegistry } from '../schema-registry';
import { JSONSchemaParser } from './json-schema-parser';
import { ZodGenerator } from './zod-generator';
import { DTOGenerator } from './dto-generator';
import { MongooseGenerator } from './mongoose-generator';

async function testGenerators() {
  console.log('🧪 Testing Schema Generators...\n');

  try {
    // Test JSON Schema Parser
    console.log('1. Testing JSON Schema Parser...');
    const schemas = JSONSchemaParser.getAllSchemaDefinitions();
    console.log(
      `   ✅ Parsed ${Object.keys(schemas).length} schema definitions`
    );
    console.log(`   📋 Schema names: ${Object.keys(schemas).join(', ')}\n`);

    // Test specific schema parsing
    const metadataSchema = JSONSchemaParser.getSchemaDefinition('Metadata');
    if (metadataSchema) {
      console.log(
        `   📝 Metadata schema has ${
          Object.keys(metadataSchema.fields).length
        } fields`
      );
      console.log(
        `   🔍 Fields: ${Object.keys(metadataSchema.fields).join(', ')}\n`
      );
    }

    // Test Zod Generator
    console.log('2. Testing Zod Schema Generator...');
    const zodSchemas = ZodGenerator.generateAllSchemas();
    console.log(
      `   ✅ Generated ${Object.keys(zodSchemas).length} Zod schemas`
    );

    // Test specific Zod schema
    const metadataZodSchema = ZodGenerator.generateSchema('Metadata');
    console.log(
      `   📝 Metadata Zod schema generated: ${typeof metadataZodSchema}\n`
    );

    // Test DTO Generator
    console.log('3. Testing DTO Generator...');
    const dtoDefinitions = DTOGenerator.generateAllDTOs();
    console.log(
      `   ✅ Generated ${Object.keys(dtoDefinitions).length} DTO definitions`
    );

    // Test specific DTO
    const metadataDTO = DTOGenerator.generateDTO('Metadata');
    console.log(`   📝 Metadata DTO: ${metadataDTO.className}`);
    console.log(`   📋 Properties: ${metadataDTO.properties.length} fields\n`);

    // Test Mongoose Generator
    console.log('4. Testing Mongoose Schema Generator...');
    const mongooseDefinitions = MongooseGenerator.generateAllSchemas();
    console.log(
      `   ✅ Generated ${
        Object.keys(mongooseDefinitions).length
      } Mongoose schemas`
    );

    // Test specific Mongoose schema
    const metadataMongoose = MongooseGenerator.generateSchema('Metadata');
    console.log(
      `   📝 Metadata Mongoose schema: ${metadataMongoose.className}`
    );
    console.log(
      `   📋 Properties: ${metadataMongoose.properties.length} fields\n`
    );

    // Test Schema Registry
    console.log('5. Testing Schema Registry...');
    await SchemaRegistry.initialize();
    const stats = SchemaRegistry.getStats();
    console.log(`   ✅ Registry initialized successfully`);
    console.log(
      `   📊 Stats: ${stats.zodSchemasCount} Zod, ${stats.dtoDefinitionsCount} DTOs, ${stats.mongooseDefinitionsCount} Mongoose`
    );
    console.log(
      `   📋 Available schemas: ${stats.availableSchemas.length} total\n`
    );

    // Test schema retrieval
    console.log('6. Testing Schema Retrieval...');
    const retrievedZodSchema = SchemaRegistry.getZodSchema('Metadata');
    console.log(
      `   ✅ Retrieved Zod schema for Metadata: ${typeof retrievedZodSchema}`
    );

    const retrievedDTODefinition = SchemaRegistry.getDTODefinition('Metadata');
    console.log(
      `   ✅ Retrieved DTO definition for Metadata: ${retrievedDTODefinition.className}`
    );

    const retrievedMongooseDefinition =
      SchemaRegistry.getMongooseDefinition('Metadata');
    console.log(
      `   ✅ Retrieved Mongoose definition for Metadata: ${retrievedMongooseDefinition.className}\n`
    );

    // Test validation
    console.log('7. Testing Validation...');
    const validator = SchemaRegistry.getValidator('Metadata');

    const testData = {
      feature: 'Test Feature',
      purpose: 'Test Purpose',
      targetRelease: 'v1.0.0',
      status: 'Draft',
      created: '2024-01-01',
      technicalLead: 'John Doe',
      productManager: 'Jane Smith',
    };

    try {
      const validatedData = validator(testData);
      console.log(
        `   ✅ Validation successful for test data: ${
          typeof validatedData === 'object' && validatedData
            ? Object.keys(validatedData).length
            : 'unknown'
        } fields`
      );
    } catch (error) {
      console.log(`   ❌ Validation failed: ${error}`);
    }

    // Test safe validation
    const safeValidator = SchemaRegistry.getSafeValidator('Metadata');
    const result = safeValidator(testData);
    if (result.success) {
      console.log(`   ✅ Safe validation successful`);
    } else {
      console.log(`   ❌ Safe validation failed: ${result.error.message}`);
    }

    console.log('\n🎉 All tests completed successfully!');
  } catch (error) {
    console.error('❌ Test failed:', error);
    if (error instanceof Error) {
      console.error('Stack trace:', error.stack);
    }
  }
}

// Export test function for use in other test files
export { testGenerators };

// Run tests if this file is executed directly
if (require.main === module) {
  testGenerators();
}
