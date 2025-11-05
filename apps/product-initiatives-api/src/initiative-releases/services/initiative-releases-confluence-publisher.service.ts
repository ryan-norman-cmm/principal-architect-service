import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InitiativeReleasesStorageService } from './initiative-releases-storage.service';
import { ConfluenceService } from '@product-initiatives-api/confluence-client';
import { InitiativeReleasesToADFMapper } from '../mappers/initiative-releases-to-adf.mapper';

export interface PublishResult {
  success: boolean;
  pageUrl?: string;
  error?: string;
}

@Injectable()
export class InitiativeReleasesConfluencePublisherService {
  private mapper = new InitiativeReleasesToADFMapper();

  constructor(
    private readonly fileStorage: InitiativeReleasesStorageService,
    private readonly confluenceService: ConfluenceService
  ) {}

  async publish(id: string): Promise<PublishResult> {
    try {
      // 1. Load initiative release from file storage
      const release = await this.fileStorage.findById(id);
      if (!release) {
        throw new NotFoundException(
          `Initiative release with ID ${id} not found`
        );
      }

      // 2. Validate confluencePageUrl exists
      if (
        !release.confluencePageUrl ||
        release.confluencePageUrl.trim() === ''
      ) {
        throw new BadRequestException(
          'Confluence page URL is required. Please set it via update_initiative_releases first.'
        );
      }

      // 3. Extract page ID from URL
      const pageId = this.extractPageIdFromUrl(release.confluencePageUrl);
      if (!pageId) {
        throw new BadRequestException('Invalid Confluence page URL format');
      }

      // 4. Transform to ADF using mapper
      const adfDoc = this.mapper.mapToADF(release);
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
        pageUrl: release.confluencePageUrl,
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

  private extractPageIdFromUrl(url: string): string | null {
    try {
      const match = url.match(/\/pages\/(\d+)/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  }
}
