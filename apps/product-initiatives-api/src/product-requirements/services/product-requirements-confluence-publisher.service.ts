import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfluenceService } from '@product-initiatives-api/confluence-client';
import { ProductRequirement } from '../entities/product-requirement.entity';
import { ProductRequirementsFileStorage } from '../storage/product-requirements-file.storage';
import { ProductRequirementsToADFMapper } from '../mappers/product-requirements-to-adf.mapper';

export interface PublishResult {
  success: boolean;
  pageUrl?: string;
  error?: string;
}

@Injectable()
export class ProductRequirementsConfluencePublisherService {
  private mapper = new ProductRequirementsToADFMapper();

  constructor(
    @InjectRepository(ProductRequirement)
    private readonly requirementsRepository: Repository<ProductRequirement>,
    private readonly fileStorage: ProductRequirementsFileStorage,
    private readonly confluenceService: ConfluenceService
  ) {}

  /**
   * Publish product requirements to Confluence (updates existing page)
   * @param requirementId - The ID of the product requirement to publish
   * @returns Publication result with success status
   */
  async publish(requirementId: string): Promise<PublishResult> {
    try {
      // 1. Fetch the product requirement entity
      const requirement = await this.requirementsRepository.findOne({
        where: { id: requirementId },
      });

      if (!requirement) {
        throw new BadRequestException(
          `Product requirement with ID ${requirementId} not found`
        );
      }

      // 2. Validate Confluence URL exists
      if (
        !requirement.confluencePageUrl ||
        requirement.confluencePageUrl.trim() === ''
      ) {
        throw new BadRequestException(
          'Confluence page URL is required. Please set it first.'
        );
      }

      // 3. Extract page ID from URL
      const pageId = this.extractPageIdFromUrl(requirement.confluencePageUrl);
      if (!pageId) {
        throw new BadRequestException('Invalid Confluence page URL format');
      }

      // 4. Load requirements document from file storage
      const requirementsDoc = await this.fileStorage.findById(
        requirement.fileId
      );

      if (!requirementsDoc) {
        throw new BadRequestException(
          `Requirements file not found for ID ${requirement.fileId}`
        );
      }

      // 5. Transform to ADF format using mapper
      const adfDoc = this.mapper.mapToADF(requirementsDoc);
      const content = JSON.stringify(adfDoc);

      // 6. Update the Confluence page (without changing the title)
      await this.confluenceService.updatePage(
        pageId,
        content,
        undefined,
        'atlas_doc_format'
      );

      return {
        success: true,
        pageUrl: requirement.confluencePageUrl,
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

  /**
   * Extract page ID from Confluence URL
   * @private
   */
  private extractPageIdFromUrl(url: string): string | null {
    try {
      const match = url.match(/\/pages\/(\d+)/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  }
}
