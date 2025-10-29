/**
 * Wiki Markup Validator Interface
 */

import type { ValidationResult } from './validation-result';

/**
 * Interface for wiki markup validators
 */
export interface WikiMarkupValidator {
  /**
   * Validate wiki markup content
   *
   * @param content - Wiki markup content to validate
   * @returns Validation result with any errors found
   */
  validate(content: string): ValidationResult;
}
