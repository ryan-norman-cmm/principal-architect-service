import { Injectable } from '@nestjs/common';
import { ConfluenceService } from '@product-initiatives-api/confluence-client';
import { TechnicalRequirementsStorageService } from './technical-requirements-storage.service';
import { TechnicalRequirementsToADFMapper } from '../mappers/technical-requirements-to-adf.mapper';

/**
 * Result of publishing technical requirements to Confluence
 */
export interface PublishResult {
  success: boolean;
  pageUrl?: string;
  error?: string;
}

/**
 * Publishes technical requirements documents to Confluence as ADF documents
 *
 * Responsibilities:
 * 1. Load technical requirements document from storage
 * 2. Validate Confluence page URL format
 * 3. Transform document to ADF using mapper
 * 4. Update Confluence page with ADF content
 * 5. Handle errors and return result to caller
 */
@Injectable()
export class TechnicalRequirementsConfluencePublisherService {
  constructor(
    private readonly storage: TechnicalRequirementsStorageService,
    private readonly mapper: TechnicalRequirementsToADFMapper,
    private readonly confluenceService: ConfluenceService
  ) {}

  /**
   * Publish technical requirements document to Confluence
   *
   * @param id - UUID of the technical requirements document
   * @returns Result object with success flag and either pageUrl or error message
   *
   * @example
   * const result = await service.publish('550e8400-e29b-41d4-a716-446655440000');
   * if (result.success) {
   *   console.log(`Published to: ${result.pageUrl}`);
   * } else {
   *   console.error(`Error: ${result.error}`);
   * }
   */
  async publish(id: string): Promise<PublishResult> {
    try {
      // 1. Load document from storage
      const document = await this.storage.findById(id);
      if (!document) {
        return {
          success: false,
          error: `Technical requirements document with ID ${id} not found`,
        };
      }

      // 2. Validate confluencePageUrl
      if (!document.confluencePageUrl?.trim()) {
        return {
          success: false,
          error:
            'Confluence page URL is required. Please set it via update_technical_requirements first.',
        };
      }

      // 3. Extract page ID from URL
      const pageId = this.extractPageIdFromUrl(document.confluencePageUrl);
      if (!pageId) {
        return {
          success: false,
          error: `Invalid Confluence page URL format. Expected format: https://confluence.example.com/pages/{pageId}`,
        };
      }

      // 4. Transform to ADF
      const adfDoc = this.mapper.mapToADF(document);
      const content = JSON.stringify(adfDoc);

      // 5. Update Confluence page
      await this.confluenceService.updatePage(
        pageId,
        content,
        undefined,
        'atlas_doc_format'
      );

      return {
        success: true,
        pageUrl: document.confluencePageUrl,
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to publish: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
      };
    }
  }

  /**
   * Extract page ID from Confluence page URL
   *
   * Supports URL formats:
   * - https://confluence.example.com/pages/123456
   * - https://confluence.example.com/pages/123456/Page+Title
   * - https://confluence.example.com/pages/123456/
   *
   * @param url - Confluence page URL
   * @returns Page ID (numeric string) or null if URL is invalid
   *
   * @example
   * const pageId = this.extractPageIdFromUrl('https://confluence.example.com/pages/123456');
   * // Returns: '123456'
   */
  private extractPageIdFromUrl(url: string): string | null {
    try {
      // Match /pages/{pageId} pattern, capture just the numeric ID
      const match = url.match(/\/pages\/(\d+)/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  }
}
