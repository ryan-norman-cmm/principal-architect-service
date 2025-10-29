import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { InitiativeResource } from '../initiative-resources/entities/initiative-resource.entity';
import { ProductRequirement } from '../product-requirements/entities/product-requirement.entity';
import { TechnicalRequirement } from '../technical-requirements/entities/technical-requirement.entity';
import { BusinessRuleDocument } from '../business-rule-documents/entities/business-rule-document.entity';
import { TechnologySelection } from '../technology-selections/entities/technology-selection.entity';
import { ArchitectureDecisionRecord } from '../architecture-decision-records/entities/adr.entity';

export const getDatabaseConfig = (): TypeOrmModuleOptions => {
  const isTest = process.env.NODE_ENV === 'test';
  const databaseUrl = isTest
    ? process.env.DATABASE_TEST_URL
    : process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error(
      `Missing database configuration: ${
        isTest ? 'DATABASE_TEST_URL' : 'DATABASE_URL'
      }`
    );
  }

  // Parse SQLite URL format: sqlite:path/to/db.db or sqlite::memory:
  const dbPath = databaseUrl.replace('sqlite:', '');

  return {
    type: 'sqlite',
    database: dbPath,
    entities: [
      InitiativeResource,
      ProductRequirement,
      TechnicalRequirement,
      BusinessRuleDocument,
      TechnologySelection,
      ArchitectureDecisionRecord,
    ],
    synchronize: true, // Auto-create tables (dev/test only)
    logging: process.env.NODE_ENV === 'development',
    dropSchema: isTest, // Clean test database on each run
  };
};
