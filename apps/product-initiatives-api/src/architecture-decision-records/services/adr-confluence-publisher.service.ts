import { Injectable } from '@nestjs/common';
import {
  ConfluenceService,
  ADRTemplate,
  ADRToConfluenceMapper,
} from '@product-initiatives-api/confluence-client';
import { PublishADRResult } from '../interfaces/publish-adr-result.interface';

export interface ADREntity {
  id: string;
  adrId: string;
  title: string;
  status: string;
  overview: unknown;
  problemStatement: unknown;
  options: unknown[];
  evaluationCriteria: unknown;
  decisionOutcome: unknown;
  arbReview: unknown;
  implementationPlan: unknown;
  relatedInformation: unknown;
  decisionDate: Date | null;
  supersededBy: string | null;
  tags: string[];
  confluencePageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class ADRConfluencePublisherService {
  constructor(private readonly confluenceService: ConfluenceService) {}

  async publishToConfluence(adr: ADREntity): Promise<PublishADRResult> {
    try {
      // Validate confluencePageUrl
      if (!adr.confluencePageUrl || adr.confluencePageUrl.trim() === '') {
        return {
          success: false,
          error: 'Confluence page URL is required',
        };
      }

      // Extract page ID from URL
      const pageId = this.extractPageIdFromUrl(adr.confluencePageUrl);
      if (!pageId) {
        return {
          success: false,
          error: 'Invalid Confluence page URL',
        };
      }

      // Validate ADR before publishing
      const validationErrors = ADRToConfluenceMapper.validateADR(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        adr as any
      );
      if (validationErrors.length > 0) {
        return {
          success: false,
          error: `ADR validation failed: ${validationErrors.join(', ')}`,
        };
      }

      // Map ADR to template context
      const context = ADRToConfluenceMapper.mapToTemplateContext(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        adr as any
      );

      // Generate Confluence content
      const title = ADRTemplate.generateTitle(context);
      const content = ADRTemplate.generate(context);

      // Publish to Confluence
      await this.confluenceService.updatePage(pageId, content, title);

      return {
        success: true,
        pageUrl: adr.confluencePageUrl,
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to publish to Confluence: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
      };
    }
  }

  private extractPageIdFromUrl(url: string): string | null {
    try {
      // Confluence URL format: https://company.atlassian.net/wiki/spaces/SPACE/pages/123456789/Page+Title
      // or: https://company.atlassian.net/wiki/spaces/SPACE/pages/123456789
      const match = url.match(/\/pages\/(\d+)/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  }
}
