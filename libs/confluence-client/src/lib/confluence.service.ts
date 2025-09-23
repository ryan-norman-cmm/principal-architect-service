import { ConfluenceClientWrapper } from './confluence-client';
import { ConfluenceConfigService } from '../config/confluence.config';
import { TechnicalRequirementsTemplate } from './templates/technical-requirements.template';
import {
  RequirementsToConfluenceMapper,
  type TechnicalRequirement,
} from './mappers/requirements-to-confluence.mapper';
import type { PublishResult } from './types/confluence.types';

export class ConfluenceService {
  private client: ConfluenceClientWrapper;
  private config: ConfluenceConfigService;

  constructor() {
    this.config = new ConfluenceConfigService();
    this.client = new ConfluenceClientWrapper(this.config.getConfig());
  }

  async isConfigured(): Promise<boolean> {
    return this.config.isConfigured() && (await this.client.testConnection());
  }

  async publishTechnicalRequirements(
    requirement: TechnicalRequirement
  ): Promise<PublishResult> {
    try {
      if (!this.config.isConfigured()) {
        throw new Error('Confluence is not properly configured');
      }

      const validationErrors =
        RequirementsToConfluenceMapper.validateRequirement(requirement);
      if (validationErrors.length > 0) {
        throw new Error(`Validation failed: ${validationErrors.join(', ')}`);
      }

      const templateContext =
        RequirementsToConfluenceMapper.mapToTemplateContext(requirement);
      const title =
        TechnicalRequirementsTemplate.generateTitle(templateContext);
      const content = TechnicalRequirementsTemplate.generate(templateContext);

      const confluenceConfig = this.config.getConfig();

      const existingPage = await this.client.findPageByTitle(
        title,
        confluenceConfig.spaceKey
      );

      let result;
      if (existingPage) {
        result = await this.client.updatePage({
          id: existingPage.id,
          title,
          content,
          version: existingPage.version.number,
        });
      } else {
        result = await this.client.createPage({
          title,
          content,
          spaceKey: confluenceConfig.spaceKey,
          parentId: confluenceConfig.parentPageId,
        });
      }

      return {
        pageId: result.id,
        pageUrl: result.webUrl,
        title: result.title,
        success: true,
      };
    } catch (error: unknown) {
      // Publishing failed
      return {
        pageId: '',
        pageUrl: '',
        title: '',
        success: false,
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      return await this.client.testConnection();
    } catch {
      // Connection test failed
      return false;
    }
  }

  async deletePage(pageId: string): Promise<boolean> {
    try {
      return await this.client.deletePage(pageId);
    } catch {
      // Page deletion failed
      return false;
    }
  }

  async findPageByTitle(
    title: string
  ): Promise<{
    id: string;
    title: string;
    webUrl: string;
    spaceKey: string;
    version: { number: number };
  } | null> {
    try {
      const confluenceConfig = this.config.getConfig();
      return await this.client.findPageByTitle(
        title,
        confluenceConfig.spaceKey
      );
    } catch {
      // Page search failed
      return null;
    }
  }

  getConfiguration() {
    if (!this.config.isConfigured()) {
      return null;
    }

    const config = this.config.getConfig();
    return {
      baseUrl: config.baseUrl,
      spaceKey: config.spaceKey,
      parentPageId: config.parentPageId,
      // Don't return sensitive information
      email: config.email ? '***' : undefined,
      apiToken: config.apiToken ? '***' : undefined,
    };
  }
}
