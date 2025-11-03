import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ConfluenceService,
  ADFBuilder,
} from '@product-initiatives-api/confluence-client';
import { ProductRequirement } from '../entities/product-requirement.entity';
import { ProductRequirementsFileStorage } from '../storage/product-requirements-file.storage';
import type { ProductRequirementsDocument } from '@product-initiatives-api/product-requirements-models';

export interface PublishResult {
  success: boolean;
  pageUrl?: string;
  error?: string;
}

@Injectable()
export class ProductRequirementsConfluencePublisherService {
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

      // 5. Transform to ADF format
      const adfDoc = this.buildADF(requirementsDoc);
      const content = JSON.stringify(adfDoc);
      const title = `Product Requirements: ${requirementsDoc.project_metadata.project_name}`;

      // 6. Update the Confluence page
      await this.confluenceService.updatePage(
        pageId,
        content,
        title,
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
   * Build ADF document from requirements (simplified)
   * @private
   */
  private buildADF(requirements: ProductRequirementsDocument) {
    const builder = new ADFBuilder();

    // Title
    builder.heading(1, requirements.project_metadata.project_name);

    // Feature Summary section
    if (requirements.feature_summary?.description) {
      builder.heading(2, 'Feature Summary');
      builder.paragraph(requirements.feature_summary.description);
    }

    // Problem & Solution section
    if (requirements.problem_and_solution?.problem_statement) {
      builder.heading(2, 'Problem Statement');
      builder.paragraph(requirements.problem_and_solution.problem_statement);
    }

    return builder.build();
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
