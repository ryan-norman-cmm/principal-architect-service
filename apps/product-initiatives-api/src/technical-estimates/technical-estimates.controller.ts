import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { TechnicalEstimatesService } from './technical-estimates.service';
import { CreateTechnicalEstimateDto, UpdateTechnicalEstimateDto } from './dto';
import type { TechnicalEstimatesDocument } from '@product-initiatives-api/technical-estimates-models';
import { EstimatesSummaryToADFMapper } from './mappers/estimates-summary-to-adf.mapper';
import { ConfluenceService } from '@product-initiatives-api/confluence-client';

@Controller('technical-estimates')
export class TechnicalEstimatesController {
  constructor(
    private readonly technicalEstimatesService: TechnicalEstimatesService,
    private readonly confluenceService: ConfluenceService,
    private readonly summaryMapper: EstimatesSummaryToADFMapper
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() createTechnicalEstimateDto: CreateTechnicalEstimateDto
  ): Promise<TechnicalEstimatesDocument> {
    return this.technicalEstimatesService.create(createTechnicalEstimateDto);
  }

  @Get()
  findAll(): Promise<TechnicalEstimatesDocument[]> {
    return this.technicalEstimatesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<TechnicalEstimatesDocument> {
    return this.technicalEstimatesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateTechnicalEstimateDto: UpdateTechnicalEstimateDto
  ): Promise<TechnicalEstimatesDocument> {
    return this.technicalEstimatesService.update(
      id,
      updateTechnicalEstimateDto
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string): Promise<void> {
    return this.technicalEstimatesService.remove(id);
  }

  /**
   * Publish technical estimates summary to Confluence
   *
   * @param id - UUID of the technical estimates document
   * @returns Publishing result with success flag, pageUrl, and optional detailedEstimatesUrl
   *
   * @example
   * POST /api/technical-estimates/550e8400-e29b-41d4-a716-446655440000/publish-summary
   * Response: {
   *   "success": true,
   *   "pageUrl": "https://confluence.example.com/pages/789012",
   *   "detailedEstimatesUrl": "https://confluence.example.com/pages/111222",
   *   "summary": {
   *     "componentCount": 15,
   *     "categories": 3,
   *     "grandTotal": { "precise": "4.6 months", "rounded": "5 months" }
   *   }
   * }
   */
  @Post(':id/publish-summary')
  @HttpCode(HttpStatus.OK)
  async publishSummary(@Param('id') id: string) {
    try {
      // 1. Load technical estimates document
      const document = await this.technicalEstimatesService.findOne(id);
      if (!document) {
        throw new NotFoundException(
          `Technical estimates document with ID ${id} not found`
        );
      }

      // 2. Validate confluenceSummaryPageUrl exists
      if (!document.metadata.confluenceSummaryPageUrl?.trim()) {
        throw new BadRequestException(
          'Confluence summary page URL is required. Please configure it first via update.'
        );
      }

      // 3. Extract page ID from URL
      const pageId = this.extractPageIdFromUrl(
        document.metadata.confluenceSummaryPageUrl
      );
      if (!pageId) {
        throw new BadRequestException(
          `Invalid Confluence page URL format. Expected format: https://confluence.example.com/pages/{pageId}`
        );
      }

      // 4. Transform summary to ADF
      const adfDoc = this.summaryMapper.mapToADF(document);
      const content = JSON.stringify(adfDoc);

      // 5. Publish to Confluence
      await this.confluenceService.updatePage(
        pageId,
        content,
        undefined,
        'atlas_doc_format'
      );

      // 6. Return success response with summary statistics
      return {
        success: true,
        pageUrl: document.metadata.confluenceSummaryPageUrl,
        detailedEstimatesUrl: document.metadata.confluencePageUrl || null,
        summary: {
          componentCount: document.summary.totalsByCategory.length,
          categories: document.summary.totalsByCategory.filter(c => c.weeks > 0)
            .length,
          grandTotal: {
            precise: `${document.summary.grandTotalWeeks} weeks`,
            rounded: `${document.summary.grandTotalWeeks} weeks (rounded)`,
          },
        },
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      throw new BadRequestException(
        `Failed to publish summary: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    }
  }

  /**
   * Extract page ID from Confluence URL
   * Supports formats:
   * - https://confluence.example.com/pages/123456
   * - https://confluence.example.com/pages/123456/page-title
   */
  private extractPageIdFromUrl(url: string): string | null {
    const patterns = [
      /\/pages\/(\d+)/, // /pages/123456
      /pageId=(\d+)/, // ?pageId=123456
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1];
      }
    }

    return null;
  }
}
