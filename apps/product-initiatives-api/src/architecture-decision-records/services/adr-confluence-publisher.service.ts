import { Injectable } from '@nestjs/common';
import {
  ConfluenceService,
  ADRToWikiMarkupMapper,
  ADRToADFMapper,
} from '@product-initiatives-api/confluence-client';
import { PublishADRResult } from '../interfaces/publish-adr-result.interface';

/**
 * Supported Confluence content formats
 * - atlas_doc_format: Atlassian Document Format (JSON, recommended, default)
 * - wiki: Wiki Markup (legacy format, maintained for backward compatibility)
 */
export type ConfluenceFormat = 'atlas_doc_format' | 'wiki';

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
  private readonly wikiMapper: ADRToWikiMarkupMapper;
  private readonly adfMapper: ADRToADFMapper;

  constructor(private readonly confluenceService: ConfluenceService) {
    this.wikiMapper = new ADRToWikiMarkupMapper();
    this.adfMapper = new ADRToADFMapper();
  }

  /**
   * Publish ADR to Confluence
   * @param adr - The ADR entity to publish
   * @param format - Content format ('adf' | 'wiki'). Defaults to 'adf'.
   * @returns Publishing result with success status and any errors
   */
  async publishToConfluence(
    adr: ADREntity,
    format: ConfluenceFormat = 'atlas_doc_format'
  ): Promise<PublishADRResult> {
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

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const adrContext = adr as any;

      // Generate content based on format
      let content: string;
      let representation: 'storage' | 'wiki' | 'atlas_doc_format';
      const title =
        format === 'wiki'
          ? this.wikiMapper.generateTitle(adrContext)
          : `${adr.adrId}: ${adr.title}`;

      if (format === 'wiki') {
        // Legacy Wiki Markup format
        content = this.wikiMapper.mapToWikiMarkup(adrContext);
        representation = 'wiki';
      } else {
        // Modern ADF format (default)
        const adfDoc = this.adfMapper.mapToADF(adrContext);

        // For atlas_doc_format, the value must be a JSON-encoded string
        content = JSON.stringify(adfDoc);
        representation = 'atlas_doc_format';
      }

      // Publish to Confluence
      await this.confluenceService.updatePage(
        pageId,
        content,
        title,
        representation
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
