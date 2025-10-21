# Database Setup Guide

## Overview

This project uses **SQLite** with TypeORM for database persistence. SQLite provides a zero-configuration, file-based database solution that's perfect for development and testing.

## Database Architecture

### Development Database

- **Location**: `data/initiative_resources_dev.db`
- **Type**: File-based SQLite database
- **Persistence**: Data persists across application restarts
- **Purpose**: Local development environment

### Test Database

- **Location**: `:memory:` (in-memory)
- **Type**: In-memory SQLite database
- **Persistence**: Clean slate for each test run
- **Purpose**: Fast, isolated test execution

## Setup Instructions

### 1. Environment Configuration

The database URLs are configured via environment variables in `.env`:

```env
# Development database (file-based)
DATABASE_URL=sqlite:data/initiative_resources_dev.db

# Test database (in-memory)
DATABASE_TEST_URL=sqlite::memory:
```

### 2. Directory Structure

The `data/` directory stores the SQLite database files:

```
principal-architect-service/
├── data/
│   ├── .gitignore              # Ignores *.db files
│   └── initiative_resources_dev.db  # Created automatically by TypeORM
```

### 3. Installation

Install the required packages:

```bash
npm install typeorm @nestjs/typeorm sqlite3
```

### 4. Database Initialization

The database file and tables are created automatically by TypeORM on first run:

```bash
# Start the application
npx nx serve principal-architect-service

# TypeORM will:
# 1. Create data/initiative_resources_dev.db if it doesn't exist
# 2. Synchronize the schema (create tables)
# 3. Ready to accept connections
```

## Database Management

### Viewing Database Contents

Use SQLite CLI to inspect the database:

```bash
# Install sqlite3 (if not already installed)
brew install sqlite3  # macOS
# or
apt-get install sqlite3  # Linux

# Open database
sqlite3 data/initiative_resources_dev.db

# Common SQLite commands
.tables                    # List all tables
.schema initiative_resources  # Show table schema
SELECT * FROM initiative_resources;  # Query data
.exit                      # Exit SQLite CLI
```

### Resetting Development Database

To start fresh, simply delete the database file:

```bash
rm data/initiative_resources_dev.db

# TypeORM will recreate it on next application start
```

### Backup and Restore

SQLite databases are single files, making backups simple:

```bash
# Backup
cp data/initiative_resources_dev.db data/backup_$(date +%Y%m%d).db

# Restore
cp data/backup_20251020.db data/initiative_resources_dev.db
```

## TypeORM Configuration

### Schema Synchronization

**Development**: `synchronize: true`

- TypeORM automatically creates/updates tables based on entities
- Changes to entity definitions are reflected immediately
- ⚠️ **Warning**: This can cause data loss if schema changes incompatibly

**Production**: `synchronize: false`

- Use migrations instead of auto-synchronization
- Provides controlled, versioned schema changes
- Prevents accidental data loss

### Test Database Behavior

Test database configuration includes:

- `dropSchema: true` - Drops all tables before each test run
- `:memory:` - Uses in-memory database for fastest execution
- Clean slate ensures test isolation

## Migration to PostgreSQL/MySQL

If you need to migrate to a client-server database in the future:

### Why Migrate?

- High-concurrency write requirements
- Need for database replication
- Deploying across multiple servers
- Advanced features (full-text search, GIS, etc.)

### Migration Steps

1. **Install database driver**:

```bash
npm install pg  # PostgreSQL
# or
npm install mysql2  # MySQL
```

2. **Update database.config.ts**:

```typescript
export const getDatabaseConfig = (): TypeOrmModuleOptions => {
  return {
    type: 'postgres', // or 'mysql'
    url: process.env.DATABASE_URL,
    // ... rest of configuration remains the same
  };
};
```

3. **Update environment variables**:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
```

4. **Export data from SQLite**:

```bash
# Use TypeORM migrations or custom export script
npm run migration:run
```

The TypeORM entity definitions remain unchanged, making migration straightforward.

## Troubleshooting

### Database Locked Error

**Symptom**: `database is locked` error

**Cause**: SQLite allows only one write operation at a time

**Solution**:

```bash
# Check for processes with database open
lsof data/initiative_resources_dev.db

# Close any processes
# Restart application
```

### File Permission Issues

**Symptom**: Cannot create/write to database file

**Solution**:

```bash
# Ensure data directory has correct permissions
chmod 755 data/
chmod 644 data/*.db
```

### Database File Not Created

**Symptom**: Database file doesn't exist after starting app

**Causes**:

1. `DATABASE_URL` environment variable not set
2. Invalid path in `DATABASE_URL`
3. TypeORM configuration error

**Solution**:

```bash
# Verify environment variable
echo $DATABASE_URL

# Check application logs for TypeORM errors
# Ensure data/ directory exists
mkdir -p data
```

## Best Practices

1. **Never commit database files** - `.gitignore` prevents this
2. **Use test database for tests** - Ensures clean test state
3. **Backup before schema changes** - SQLite synchronize can cause data loss
4. **Monitor database size** - SQLite works best under 1GB
5. **Use transactions** - For multi-step operations requiring atomicity

## Additional Resources

- [SQLite Official Documentation](https://www.sqlite.org/docs.html)
- [TypeORM SQLite Guide](https://typeorm.io/#/connection-options/sqlite-connection-options)
- [NestJS TypeORM Integration](https://docs.nestjs.com/techniques/database)
