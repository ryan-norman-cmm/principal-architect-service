// Public API for the Confluence Integration Library
export * from './lib/confluence.service';
export * from './lib/confluence-client';
export * from './lib/types/confluence.types';
export * from './lib/templates/technical-requirements.template';
export * from './lib/mappers/requirements-to-confluence.mapper';
export * from './lib/mappers/adr-to-adf.mapper';
export * from './config/confluence.config';

// User Resolution (User Mention Linking)
export * from './lib/services/user-resolution.service';
export * from './lib/parsers/text-with-mentions.parser';
export * from './lib/types/user-resolution.types';

// ADF (Atlassian Document Format)
export * from './lib/adf';
