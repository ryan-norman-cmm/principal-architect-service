import { Injectable } from '@nestjs/common';
import {
  ConfluenceService,
  ADRToADFMapper,
  UserResolutionService,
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
  private readonly adfMapper: ADRToADFMapper;

  constructor(
    private readonly confluenceService: ConfluenceService,
    private readonly userResolution: UserResolutionService
  ) {
    this.adfMapper = new ADRToADFMapper(userResolution);
  }

  /**
   * Publish ADR to Confluence using ADF (Atlassian Document Format)
   * @param adr - The ADR entity to publish
   * @returns Publishing result with success status and any errors
   */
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

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const adrContext = adr as any;

      // Generate ADF content
      const adfDoc = await this.adfMapper.mapToADF(adrContext);
      const content = JSON.stringify(adfDoc);

      // Publish to Confluence (preserves existing page title)
      await this.confluenceService.updatePage(
        pageId,
        content,
        undefined, // Don't override the existing Confluence page title
        'atlas_doc_format'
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
