#!/usr/bin/env node

/**
 * CLI tool for MongoDB schema migrations using dynamic schema generation
 */

/* eslint-disable no-console */

import { Command } from 'commander';
import chalk from 'chalk';
import { SchemaMigrator, type MigrationOptions } from '../lib/schema-migrator';

interface CLIOptions {
  dryRun: boolean;
  backup: boolean;
  rollback?: string;
  verbose: boolean;
  environment: 'development' | 'production' | 'test';
  batchSize: string;
  mongoUri?: string;
  dbName: string;
  list: boolean;
  cleanup?: string;
}

class MigrationCLI {
  private migrator = new SchemaMigrator();

  async run(): Promise<void> {
    const program = new Command();

    program
      .name('migrate-schema')
      .description(
        'MongoDB schema migration tool with dynamic schema generation'
      )
      .version('1.0.0');

    program
      .option('-d, --dry-run', 'Preview changes without applying them', false)
      .option('-b, --backup', 'Create backup before migration', true)
      .option('-r, --rollback <backupId>', 'Rollback to specific backup')
      .option('-v, --verbose', 'Enable verbose logging', false)
      .option(
        '-e, --environment <env>',
        'Environment (development|production|test)',
        'development'
      )
      .option(
        '--batch-size <size>',
        'Batch size for document processing',
        '100'
      )
      .option('--mongo-uri <uri>', 'MongoDB connection URI')
      .option(
        '--db-name <name>',
        'Database name',
        'principal-architect-service'
      )
      .option('-l, --list', 'List available backups', false)
      .option('--cleanup <days>', 'Clean up backups older than specified days');

    program.action(async (options: CLIOptions) => {
      try {
        await this.executeCommand(options);
      } catch (error) {
        console.error(chalk.red(`❌ Command failed: ${error}`));
        process.exit(1);
      }
    });

    program.parse();
  }

  private async executeCommand(options: CLIOptions): Promise<void> {
    // Determine MongoDB URI
    const mongoUri =
      options.mongoUri ||
      process.env.MONGODB_URI ||
      'mongodb://localhost:27017?directConnection=true';

    // Connect to database
    console.log(chalk.blue('🔗 Connecting to MongoDB...'));
    await this.migrator.connect(mongoUri, options.dbName);
    console.log(chalk.green(`✅ Connected to database: ${options.dbName}`));

    try {
      if (options.list) {
        await this.listBackups();
      } else if (options.cleanup) {
        await this.cleanupBackups(parseInt(options.cleanup));
      } else if (options.rollback) {
        await this.executeRollback(options.rollback);
      } else {
        await this.executeMigration(options);
      }
    } finally {
      await this.migrator.disconnect();
      console.log(chalk.green('🔌 Disconnected from database'));
    }
  }

  private async listBackups(): Promise<void> {
    console.log(chalk.blue('📋 Listing available backups...'));

    const backups = await this.migrator.listBackups();

    if (backups.length === 0) {
      console.log(chalk.yellow('⚠️  No backups found'));
      return;
    }

    console.log(chalk.green(`📦 Found ${backups.length} backup(s):`));
    console.log();

    backups.forEach((backup, index) => {
      const age = this.getTimeAgo(backup.createdAt);
      console.log(chalk.white(`${index + 1}. ${backup.id}`));
      console.log(
        chalk.gray(`   Created: ${backup.createdAt.toISOString()} (${age})`)
      );
      console.log(chalk.gray(`   Documents: ${backup.documentCount}`));
      console.log(chalk.gray(`   Collection: ${backup.originalCollection}`));
      console.log();
    });
  }

  private async cleanupBackups(olderThanDays: number): Promise<void> {
    console.log(
      chalk.blue(`🧹 Cleaning up backups older than ${olderThanDays} days...`)
    );

    const deletedBackups = await this.migrator.cleanupBackups(olderThanDays);

    if (deletedBackups.length === 0) {
      console.log(chalk.yellow('⚠️  No old backups found to clean up'));
      return;
    }

    console.log(
      chalk.green(`🗑️  Deleted ${deletedBackups.length} old backup(s):`)
    );
    deletedBackups.forEach(backupId => {
      console.log(chalk.gray(`   - ${backupId}`));
    });
  }

  private async executeRollback(backupId: string): Promise<void> {
    console.log(chalk.blue(`⏪ Rolling back to backup: ${backupId}`));

    const result = await this.migrator.rollback(backupId);

    if (result.success) {
      console.log(chalk.green(`✅ Rollback completed successfully!`));
      console.log(
        chalk.blue(`📊 Restored ${result.documentsRestored} documents`)
      );
    } else {
      console.error(chalk.red('❌ Rollback failed:'));
      result.errors.forEach(error => {
        console.error(chalk.red(`   - ${error}`));
      });
      throw new Error('Rollback failed');
    }
  }

  private async executeMigration(options: CLIOptions): Promise<void> {
    const migrationOptions: MigrationOptions = {
      dryRun: options.dryRun,
      backup: options.backup,
      verbose: options.verbose,
      environment: options.environment,
      batchSize: parseInt(options.batchSize),
    };

    if (options.dryRun) {
      console.log(chalk.yellow('🏃 DRY RUN MODE - No changes will be applied'));
    }

    console.log(chalk.blue('🚀 Starting schema migration...'));

    const startTime = Date.now();
    const result = await this.migrator.runMigration(migrationOptions);
    const duration = Date.now() - startTime;

    if (result.success) {
      console.log(chalk.green('🎉 Migration completed successfully!'));

      if (result.backupId) {
        console.log(chalk.blue(`💾 Backup created: ${result.backupId}`));
      }

      console.log(
        chalk.blue(`📊 Documents processed: ${result.documentsProcessed}`)
      );

      if (result.validationResult) {
        const validation = result.validationResult;
        console.log(
          chalk.blue(
            `🔍 Validation: ${validation.validDocuments}/${validation.totalDocuments} valid`
          )
        );
      }

      console.log(chalk.blue(`⏱️  Duration: ${duration}ms`));
    } else {
      console.error(chalk.red('❌ Migration failed:'));
      result.errors.forEach(error => {
        console.error(chalk.red(`   - ${error}`));
      });
      throw new Error('Migration failed');
    }
  }

  private getTimeAgo(date: Date): string {
    // Handle invalid dates
    if (isNaN(date.getTime())) {
      return 'unknown';
    }

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffMs / (1000 * 60));

    if (diffDays > 0) {
      return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
    } else if (diffHours > 0) {
      return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
    } else if (diffMinutes > 0) {
      return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`;
    } else {
      return 'just now';
    }
  }
}

// Run CLI if this file is executed directly
if (require.main === module) {
  const cli = new MigrationCLI();
  cli.run().catch(error => {
    console.error(chalk.red(`💥 CLI Error: ${error}`));
    process.exit(1);
  });
}

export { MigrationCLI };
