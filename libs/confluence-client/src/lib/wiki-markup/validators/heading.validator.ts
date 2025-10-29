/**
 * Heading Validator
 */

import type { WikiMarkupValidator } from './validator.interface';
import { ValidationResult } from './validation-result';

export class HeadingValidator implements WikiMarkupValidator {
  private readonly HEADING_PATTERN = /^h([1-6])\.\s+(.+)$/;
  private readonly UNESCAPED_BRACE_PATTERN = /(?<!\\)\{|(?<!\\)\}/;
  private readonly UNESCAPED_PIPE_PATTERN = /(?<!\\)\|/;

  validate(content: string): ValidationResult {
    const result = new ValidationResult();

    // Check for invalid heading level first (h7, h8, etc.)
    const levelCheck = /^h(\d+)/.exec(content);
    if (levelCheck) {
      const level = parseInt(levelCheck[1], 10);
      if (level < 1 || level > 6) {
        result.addError({
          message: `Invalid heading level: h${level}. Must be between h1 and h6`,
          context: content,
        });
        return result; // Early return - no point checking further
      }
    }

    // Check if it's a heading
    const match = content.match(this.HEADING_PATTERN);
    if (!match) {
      if (content.startsWith('h') && /^h\d/.test(content)) {
        result.addError({
          message: 'Heading missing dot separator after level',
          context: content,
        });
      }
      return result;
    }

    const text = match[2];

    // Check for unescaped special characters
    if (this.UNESCAPED_BRACE_PATTERN.test(text)) {
      result.addError({
        message: 'Heading contains unescaped braces. Use \\{ and \\}',
        context: content,
      });
    }

    if (this.UNESCAPED_PIPE_PATTERN.test(text)) {
      result.addError({
        message: 'Heading contains unescaped pipes. Use \\|',
        context: content,
      });
    }

    return result;
  }
}
