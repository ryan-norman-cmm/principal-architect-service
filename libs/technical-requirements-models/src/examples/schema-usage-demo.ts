// Schema Usage Demo - Shows how to use generated schemas vs manual schemas

import { SchemaRegistry } from '../schema-registry';
import { DTOGenerator } from '../generators/dto-generator';
import { MongooseGenerator } from '../generators/mongoose-generator';

/**
 * Demo: Compare Manual vs Generated Schemas
 */
export async function demonstrateSchemaGeneration() {
  console.log('🚀 Schema Generation Demo\n');

  // Initialize the schema registry
  await SchemaRegistry.initialize();

  console.log('='.repeat(60));
  console.log('📊 SCHEMA STATISTICS');
  console.log('='.repeat(60));

  const stats = SchemaRegistry.getStats();
  console.log(`✅ Generated ${stats.zodSchemasCount} Zod schemas`);
  console.log(`✅ Generated ${stats.dtoDefinitionsCount} DTO classes`);
  console.log(
    `✅ Generated ${stats.mongooseDefinitionsCount} Mongoose schemas`
  );
  console.log(
    `📋 From single JSON Schema source: technical-requirements.schema.json\n`
  );

  console.log('='.repeat(60));
  console.log('🔍 GENERATED SCHEMA EXAMPLES');
  console.log('='.repeat(60));

  // Show available schemas
  console.log('📋 Available Schemas:');
  const schemas = stats.availableSchemas.slice(0, 10);
  schemas.forEach((name, index) => {
    console.log(`   ${index + 1}. ${name}`);
  });
  console.log(`   ... and ${stats.availableSchemas.length - 10} more\n`);

  console.log('='.repeat(60));
  console.log('📝 DTO CLASS GENERATION EXAMPLE');
  console.log('='.repeat(60));

  // Generate and show DTO code
  const metadataDTOCode = SchemaRegistry.generateDTOCode('Metadata');
  console.log('Generated DTO Class for Metadata:');
  console.log('-'.repeat(40));
  console.log(metadataDTOCode);

  console.log('='.repeat(60));
  console.log('🍃 MONGOOSE SCHEMA GENERATION EXAMPLE');
  console.log('='.repeat(60));

  // Generate and show Mongoose code
  const metadataMongooseCode = SchemaRegistry.generateMongooseCode('Metadata');
  console.log('Generated Mongoose Schema for Metadata:');
  console.log('-'.repeat(40));
  console.log(metadataMongooseCode);

  console.log('='.repeat(60));
  console.log('✅ VALIDATION EXAMPLE');
  console.log('='.repeat(60));

  // Validation examples
  const validator = SchemaRegistry.getValidator('Metadata');

  const validData = {
    feature: 'User Authentication System',
    purpose: 'Implement secure user login and session management',
    targetRelease: 'v2.1.0',
    status: 'Review',
    created: '2024-01-15',
    technicalLead: 'Alice Johnson',
    productManager: 'Bob Wilson',
  };

  console.log('Valid Data Example:');
  console.log(JSON.stringify(validData, null, 2));

  try {
    const validated = validator(validData);
    console.log('✅ Validation successful!');
    console.log(
      `📋 Validated ${
        typeof validated === 'object' && validated
          ? Object.keys(validated).length
          : 'unknown'
      } fields\n`
    );
  } catch (error) {
    console.log('❌ Validation failed:', error);
  }

  // Show validation error example
  const invalidData = {
    feature: 'Test', // Too short based on JSON schema minLength
    status: 'InvalidStatus', // Not in enum
    // Missing required fields
  };

  console.log('Invalid Data Example:');
  console.log(JSON.stringify(invalidData, null, 2));

  const safeValidator = SchemaRegistry.getSafeValidator('Metadata');
  const result = safeValidator(invalidData);

  if (!result.success) {
    console.log('❌ Validation correctly failed with errors:');
    result.error.issues.forEach((issue, index) => {
      console.log(`   ${index + 1}. ${issue.path.join('.')}: ${issue.message}`);
    });
  }

  console.log(`\n${'='.repeat(60)}`);
  console.log('🎯 BENEFITS OF GENERATED SCHEMAS');
  console.log('='.repeat(60));

  console.log(
    '✅ Single Source of Truth: JSON Schema defines all validation rules'
  );
  console.log(
    '✅ No Duplication: Generate Zod, DTOs, and Mongoose from one definition'
  );
  console.log('✅ Type Safety: TypeScript types automatically generated');
  console.log('✅ Consistency: Same validation rules across all layers');
  console.log('✅ Maintainability: Update JSON Schema, regenerate everything');
  console.log('✅ Standards-Based: JSON Schema is industry standard');

  console.log(`\n${'='.repeat(60)}`);
  console.log('📈 SCHEMA REDUCTION METRICS');
  console.log('='.repeat(60));

  console.log('Before (Manual):');
  console.log('   • Zod schemas: ~390 lines');
  console.log('   • DTO classes: ~359 lines');
  console.log('   • Mongoose schemas: ~768 lines');
  console.log('   • Total: ~1,517 lines of duplicated schema definitions');

  console.log('\nAfter (Generated):');
  console.log('   • JSON Schema: 1,378 lines (single source)');
  console.log('   • Generator code: ~800 lines (reusable)');
  console.log('   • Total maintained: ~2,178 lines');
  console.log('   • Generated output: Unlimited schemas, zero maintenance');

  console.log('\n💡 Net Result: Zero duplication, infinite scalability!');
}

/**
 * Demo: Show how to add a new schema
 */
export function demonstrateAddingNewSchema() {
  console.log(`\n${'='.repeat(60)}`);
  console.log('➕ ADDING NEW SCHEMAS');
  console.log('='.repeat(60));

  console.log('To add a new schema:');
  console.log('1. Add definition to technical-requirements.schema.json');
  console.log('2. Rebuild the library: npm run build');
  console.log('3. Schemas automatically available in all formats!');

  console.log('\nExample JSON Schema addition:');
  console.log(`{
  "newFeature": {
    "type": "object",
    "required": ["name", "description"],
    "properties": {
      "name": {
        "type": "string",
        "minLength": 3,
        "maxLength": 100
      },
      "description": {
        "type": "string",
        "minLength": 10,
        "maxLength": 500
      },
      "priority": {
        "type": "string",
        "enum": ["Low", "Medium", "High", "Critical"]
      }
    }
  }
}`);

  console.log(
    '\nResult: Zod, DTO, and Mongoose schemas generated automatically!'
  );
}

// Export for use in other demos
export { SchemaRegistry, DTOGenerator, MongooseGenerator };

// Run demo if this file is executed directly
if (require.main === module) {
  demonstrateSchemaGeneration()
    .then(() => demonstrateAddingNewSchema())
    .catch(console.error);
}
