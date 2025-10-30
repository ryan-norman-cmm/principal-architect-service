/**
 * Status Builder for Confluence Wiki Markup
 */

import type { StatusColor } from '../types';

/**
 * Builder for creating Confluence wiki markup status labels
 *
 * @example
 * ```typescript
 * const status = new StatusBuilder()
 *   .color(StatusColor.GREEN)
 *   .title('Approved')
 *   .build();
 * ```
 */
export class StatusBuilder {
  private statusColor?: StatusColor;
  private statusTitle = '';
  private isSubtle?: boolean;

  /**
   * Set status color
   *
   * @param color - Status color (blue, green, red, yellow, purple, grey)
   * @returns This builder instance for chaining
   */
  color(color: StatusColor): this {
    this.statusColor = color;
    return this;
  }

  /**
   * Set status title
   *
   * @param title - Status text
   * @returns This builder instance for chaining
   */
  title(title: string): this {
    this.statusTitle = title;
    return this;
  }

  /**
   * Set subtle flag (optional)
   *
   * @param value - Whether status should be subtle
   * @returns This builder instance for chaining
   */
  subtle(value: boolean): this {
    this.isSubtle = value;
    return this;
  }

  /**
   * Build and return the final status markup
   *
   * @returns Complete status markup string
   */
  build(): string {
    if (!this.statusColor) {
      throw new Error('Status color is required');
    }
    if (!this.statusTitle) {
      throw new Error('Status title is required');
    }

    const escapedTitle = this.escape(this.statusTitle);
    const params = [`colour=${this.statusColor}`, `title=${escapedTitle}`];

    if (this.isSubtle === true) {
      params.push('subtle=true');
    }

    return `{status:${params.join('|')}}`;
  }

  /**
   * Reset the builder to empty state for reuse
   *
   * @returns This builder instance for chaining
   */
  reset(): this {
    this.statusColor = undefined;
    this.statusTitle = '';
    this.isSubtle = undefined;
    return this;
  }

  /**
   * Escape special characters for wiki markup
   */
  private escape(text: string): string {
    return text
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/\|/g, '\\|');
  }
}
