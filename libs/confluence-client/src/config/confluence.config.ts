import type { ConfluenceConfig } from '../lib/types/confluence.types';

export class ConfluenceConfigService {
  private config: ConfluenceConfig;

  constructor() {
    this.config = this.loadConfig();
    this.validateConfig();
  }

  private loadConfig(): ConfluenceConfig {
    return {
      baseUrl: process.env['CONFLUENCE_BASE_URL'] || '',
      email: process.env['CONFLUENCE_EMAIL'] || '',
      apiToken: process.env['CONFLUENCE_API_TOKEN'] || '',
      spaceKey: process.env['CONFLUENCE_SPACE_KEY'] || '',
      parentPageId: process.env['CONFLUENCE_PARENT_PAGE_ID'],
    };
  }

  private validateConfig(): void {
    const required = ['baseUrl', 'email', 'apiToken', 'spaceKey'];
    const missing = required.filter(
      key => !this.config[key as keyof ConfluenceConfig]
    );

    if (missing.length > 0) {
      throw new Error(
        `Missing required Confluence configuration: ${missing.join(', ')}`
      );
    }

    if (!this.config.baseUrl.startsWith('https://')) {
      throw new Error('CONFLUENCE_BASE_URL must be a valid HTTPS URL');
    }
  }

  getConfig(): ConfluenceConfig {
    return { ...this.config };
  }

  isConfigured(): boolean {
    try {
      this.validateConfig();
      return true;
    } catch {
      return false;
    }
  }
}
