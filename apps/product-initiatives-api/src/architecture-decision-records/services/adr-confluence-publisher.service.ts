import { Injectable } from '@nestjs/common';
import {
  ConfluenceService,
  ADRToWikiMarkupMapper,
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
  private readonly mapper: ADRToWikiMarkupMapper;

  constructor(private readonly confluenceService: ConfluenceService) {
    this.mapper = new ADRToWikiMarkupMapper();
  }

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

      // Generate title and wiki markup content
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const adrContext = adr as any;
      const title = this.mapper.generateTitle(adrContext);
      const wikiMarkup = this.mapper.mapToWikiMarkup(adrContext);

      // Publish to Confluence with wiki markup representation
      await this.confluenceService.updatePage(
        pageId,
        wikiMarkup,
        title,
        'wiki'
      );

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
