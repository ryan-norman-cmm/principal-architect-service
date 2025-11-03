// Public API for the Confluence Integration Library
export * from './lib/confluence.service';
export * from './lib/confluence-client';
export * from './lib/types/confluence.types';
export * from './lib/templates/technical-requirements.template';
export * from './lib/mappers/requirements-to-confluence.mapper';
export * from './lib/mappers/adr-to-wiki-markup.mapper';
export * from './lib/mappers/adr-to-adf.mapper';
// export * from './lib/mappers/product-requirements-to-adf.mapper'; // TODO: Fix type issues
export * from './config/confluence.config';

// Wiki Markup Builder
export * from './lib/wiki-markup/wiki-markup.builder';
export * from './lib/wiki-markup/types';
export * from './lib/wiki-markup/elements/table.builder';
export * from './lib/wiki-markup/elements/panel.builder';
export * from './lib/wiki-markup/elements/status.builder';

// ADF (Atlassian Document Format)
export * from './lib/adf';
