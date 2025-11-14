import {
  IsOptional,
  IsString,
  IsArray,
  MinLength,
  MaxLength,
  ValidateNested,
  ArrayMinSize,
  ArrayMaxSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import type {
  ADROptionDiagram,
  CodeExampleContent,
} from '@product-initiatives-api/architecture-decision-records-models';

/**
 * UpdateADROptionDto
 *
 * Data Transfer Object for partial updates to a single ADR option.
 * All fields are optional - provide only the fields you want to update.
 *
 * Validation rules match those enforced during ADR creation to ensure
 * data consistency.
 */
export class UpdateADROptionDto {
  /**
   * Option name/title (3-100 characters)
   *
   * @example "Microservices Architecture"
   * @example "Monolithic Application"
   */
  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'Option name must be at least 3 characters' })
  @MaxLength(100, { message: 'Option name must not exceed 100 characters' })
  name?: string;

  /**
   * High-level overview of this option (20-2000 characters)
   *
   * Should explain what this option entails and how it addresses the problem.
   *
   * @example "Adopt a microservices architecture where each business domain is a separate deployable service..."
   */
  @IsOptional()
  @IsString()
  @MinLength(20, {
    message: 'Option overview must be at least 20 characters',
  })
  @MaxLength(2000, {
    message: 'Option overview must not exceed 2000 characters',
  })
  overview?: string;

  /**
   * Legacy architecture diagram URL (deprecated - use diagrams array instead)
   *
   * @deprecated Use diagrams array for better structured diagram support
   */
  @IsOptional()
  @IsString()
  architectureDiagram?: string;

  /**
   * Array of structured diagrams (0-4 diagrams)
   *
   * Each diagram includes title, description, type, Mermaid syntax, and optional Miro link.
   * See ADROptionDiagram interface for full specification.
   */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(4, {
    message:
      'Maximum of 4 diagrams allowed. Focus on high-value insights, not every detail.',
  })
  @ValidateNested({ each: true })
  @Type(() => Object)
  diagrams?: ADROptionDiagram[];

  /**
   * Array of code examples with text and code blocks
   *
   * Can include individual text/code items or grouped examples.
   * See CodeExampleContent type for full specification.
   */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Object)
  codeExamples?: CodeExampleContent[];

  /**
   * Advantages of this option (1-3 items)
   *
   * Short bullet points highlighting the main benefits.
   *
   * @example ["Fast implementation", "Low cost", "Uses existing skills"]
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1, { message: 'At least 1 pro is required' })
  @ArrayMaxSize(3, { message: 'Maximum of 3 pros allowed' })
  pros?: string[];

  /**
   * Disadvantages of this option (1-3 items)
   *
   * Short bullet points highlighting the main drawbacks or risks.
   *
   * @example ["Technical debt", "Limited scalability", "Vendor lock-in"]
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1, { message: 'At least 1 con is required' })
  @ArrayMaxSize(3, { message: 'Maximum of 3 cons allowed' })
  cons?: string[];

  /**
   * Key benefits of this option (1+ items)
   *
   * Detailed benefits - more comprehensive than pros.
   *
   * @example ["Enables independent team scaling and deployment", "Reduces blast radius of failures"]
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1, { message: 'At least 1 key benefit is required' })
  keyBenefits?: string[];

  /**
   * Key risks of this option (1+ items)
   *
   * Detailed risks - more comprehensive than cons.
   *
   * @example ["Increased operational complexity", "Data consistency challenges across services"]
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1, { message: 'At least 1 key risk is required' })
  keyRisks?: string[];
}
