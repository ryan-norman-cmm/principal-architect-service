/**
 * Macro Validator
 */

import type { WikiMarkupValidator } from './validator.interface';
import { ValidationResult } from './validation-result';

export class MacroValidator implements WikiMarkupValidator {
  private readonly KNOWN_MACROS = [
    'toc',
    'date',
    'code',
    'status',
    'info',
    'warning',
    'note',
    'tip',
    'success',
    'error',
    'expand',
    'decision',
  ];

  private readonly BLOCK_MACROS = [
    'code',
    'info',
    'warning',
    'note',
    'tip',
    'success',
    'error',
    'expand',
    'decision',
  ];

  validate(content: string): ValidationResult {
    const result = new ValidationResult();

    // Find all macro occurrences
    const macroPattern = /\{(\w+)(?::([^}]+))?\}/g;
    const macros: Array<{ name: string; full: string; position: number }> = [];
    let match;

    while ((match = macroPattern.exec(content)) !== null) {
      macros.push({
        name: match[1],
        full: match[0],
        position: match.index,
      });
    }

    // Validate each macro
    macros.forEach((macro) => {
      // Check if macro is known
      if (!this.KNOWN_MACROS.includes(macro.name)) {
        result.addError({
          message: `Unknown macro: ${macro.name}`,
          context: macro.full,
        });
      }
    });

    // Validate block macros (opening/closing pairs)
    this.BLOCK_MACROS.forEach((macroName) => {
      this.validateBlockMacro(macroName, content, result);
    });

    return result;
  }

  private validateBlockMacro(
    macroName: string,
    content: string,
    result: ValidationResult
  ): void {
    // Find all opening tags (with : or | for parameters)
    const openPattern = new RegExp(`\\{${macroName}[:|]`, 'g');
    // Find all closing tags
    const closePattern = new RegExp(`\\{${macroName}\\}(?![:|])`, 'g');

    const opens: number[] = [];
    const closes: number[] = [];

    let match;
    while ((match = openPattern.exec(content)) !== null) {
      opens.push(match.index);
    }

    closePattern.lastIndex = 0;
    while ((match = closePattern.exec(content)) !== null) {
      // Make sure it's a real close (not inside another macro)
      closes.push(match.index);
    }

    const openCount = opens.length;
    const closeCount = closes.length;

    // Check for mismatched count
    if (openCount !== closeCount) {
      result.addError({
        message: `Unclosed ${macroName} macro. Found ${openCount} opening tags but only ${closeCount} closing tags`,
      });
    }
  }
}
