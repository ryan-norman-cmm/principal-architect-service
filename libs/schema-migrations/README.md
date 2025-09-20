# Schema Migrations Library

A comprehensive MongoDB schema migration library built with TypeScript, TDD, and dynamic schema generation for the Principal Architect Service.

## Features

- **Dynamic Schema Generation**: Uses Zod and Mongoose generators for type-safe migrations
- **TDD Approach**: Fully tested with Vitest and MongoDB Memory Server
- **Backup & Rollback**: Automatic backup creation and rollback capabilities
- **Dry Run Mode**: Preview changes without applying them
- **Batch Processing**: Efficient handling of large document collections
- **CLI Interface**: Easy-to-use command line tools
- **Progress Tracking**: Real-time migration progress monitoring

## Architecture

The library is built with a modular architecture:

- **`MigrationUtils`**: Core utilities for backup, validation, and batch processing
- **`SchemaMigrator`**: Main migration orchestrator with dynamic schema support
- **`migrate-schema` CLI**: Command-line interface for running migrations

## Usage

### CLI Commands

#### Database Migrations

```bash
# Preview migration changes (dry run)
npm run migrate:dry-run

# Apply migration with backup
npm run migrate:apply

# List available backups
npm run migrate:list

# Rollback to a specific backup
npm run migrate:rollback <backup-id>

# Clean up old backups (older than 30 days)
npm run migrate:cleanup
```

#### DTO Generation

```bash
# Generate DTOs from JSON schema
npm run migrate:generate-dtos

# Preview DTO generation (dry run)
npx tsx libs/schema-migrations/src/bin/migrate-schema.ts --generate-dtos --dry-run --verbose

# Generate DTOs to custom directory
npx tsx libs/schema-migrations/src/bin/migrate-schema.ts --generate-dtos --output-dir ./custom-output
```

### Programmatic Usage

```typescript
import { SchemaMigrator } from '@principal-architect-service/schema-migrations';

const migrator = new SchemaMigrator();

// Connect to database
await migrator.connect('mongodb://localhost:27017', 'your-database');

// Run migration
const result = await migrator.runMigration({
  dryRun: false,
  backup: true,
  verbose: true,
  environment: 'development',
  batchSize: 100,
});

console.log(`Processed ${result.documentsProcessed} documents`);

// Disconnect
await migrator.disconnect();
```

## Configuration

The migration script uses the following environment variables:

- `MONGODB_URI`: MongoDB connection string (default: `mongodb://localhost:27017?directConnection=true`)
- Database name can be specified via the `--db-name` flag

## Testing

Run the test suite with:

```bash
nx test schema-migrations
```

The tests use MongoDB Memory Server for isolated testing and cover:

- Backup and restore operations
- Document validation and transformation
- Batch processing
- Error handling
- CLI functionality

## Integration with Schema Registry

This library integrates seamlessly with the technical requirements models:

- Uses `SchemaRegistry` for dynamic schema generation
- Applies `ZodGenerator` schemas for validation
- Automatically handles schema transformations

## Migration Process

1. **Pre-flight checks**: Validates existing documents and schema compatibility
2. **Backup creation**: Creates timestamped backup collections (optional)
3. **Schema application**: Updates MongoDB collection schema validation
4. **Document migration**: Transforms existing documents to match new schema
5. **Post-migration validation**: Verifies successful migration
6. **Cleanup**: Provides rollback options if needed

## Best Practices

- Always run in dry-run mode first to preview changes
- Create backups before applying migrations in production
- Use appropriate batch sizes for large collections
- Monitor migration progress for long-running operations
- Test migrations thoroughly in development environments

## Development

This library follows TDD principles:

1. Write tests first describing the expected behavior
2. Implement functionality to make tests pass
3. Refactor while keeping tests green

The codebase maintains high test coverage and uses TypeScript for type safety.

## Building

Run `nx build schema-migrations` to build the library.
