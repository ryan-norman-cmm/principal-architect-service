/**
 * Validation Result
 *
 * Result structure for wiki markup validation
 */

export interface ValidationError {
  message: string;
  line?: number;
  column?: number;
  context?: string;
}

export class ValidationResult {
  private errors: ValidationError[] = [];

  /**
   * Check if validation passed (no errors)
   */
  get isValid(): boolean {
    return this.errors.length === 0;
  }

  /**
   * Get all validation errors
   */
  getErrors(): ValidationError[] {
    return [...this.errors];
  }

  /**
   * Add a validation error
   */
  addError(error: ValidationError): void {
    this.errors.push(error);
  }

  /**
   * Merge another validation result
   */
  merge(other: ValidationResult): void {
    this.errors.push(...other.getErrors());
  }

  /**
   * Get error messages as strings
   */
  getErrorMessages(): string[] {
    return this.errors.map((e) => e.message);
  }
}
