/**
 * Link Validator
 */

import type { WikiMarkupValidator } from './validator.interface';
import { ValidationResult } from './validation-result';

export class LinkValidator implements WikiMarkupValidator {
  private readonly LINK_PATTERN = /\[([^\]]+)\]/g;
  private readonly UNESCAPED_BRACE_PATTERN = /(?<!\\)\{|(?<!\\)\}/;

  validate(content: string): ValidationResult {
    const result = new ValidationResult();

    // Check for unclosed links (opening bracket without closing)
    const openBrackets = (content.match(/\[/g) || []).length;
    const closeBrackets = (content.match(/\]/g) || []).length;

    if (openBrackets > closeBrackets) {
      result.addError({
        message: 'Link is not properly closed with ]',
        context: content,
      });
    }

    const links = content.match(this.LINK_PATTERN);

    if (!links) {
      return result;
    }

    links.forEach((link) => {
      this.validateLink(link, result);
    });

    return result;
  }

  private validateLink(link: string, result: ValidationResult): void {
    // Check if link is properly closed
    if (!link.endsWith(']')) {
      result.addError({
        message: 'Link is not properly closed with ]',
        context: link,
      });
      return;
    }

    // Extract link content
    const content = link.slice(1, -1); // Remove [ and ]

    // Check for pipe separator
    if (!content.includes('|')) {
      result.addError({
        message: 'Link missing pipe separator between text and target',
        context: link,
      });
      return;
    }

    // Split by unescaped pipe
    const parts = content.split(/(?<!\\)\|/);
    if (parts.length !== 2) {
      result.addError({
        message: 'Link should have exactly one pipe separator',
        context: link,
      });
      return;
    }

    const [text, target] = parts;

    // Check for unescaped braces in link text
    if (this.UNESCAPED_BRACE_PATTERN.test(text)) {
      result.addError({
        message: 'Link text contains unescaped braces. Use \\{ and \\}',
        context: link,
      });
    }

    // Validate that text and target are not empty
    if (!text.trim()) {
      result.addError({
        message: 'Link text cannot be empty',
        context: link,
      });
    }

    if (!target.trim()) {
      result.addError({
        message: 'Link target cannot be empty',
        context: link,
      });
    }
  }
}
