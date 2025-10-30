/**
 * Panel Builder for Confluence Wiki Markup
 */

import type { PanelType } from '../types';

/**
 * Builder for creating Confluence wiki markup panels
 *
 * @example
 * ```typescript
 * const panel = new PanelBuilder()
 *   .type(PanelType.INFO)
 *   .title('Important')
 *   .content('This is important information')
 *   .build();
 * ```
 */
export class PanelBuilder {
  private panelType?: PanelType;
  private panelTitle?: string;
  private panelContent = '';

  /**
   * Set panel type
   *
   * @param type - Panel type (info, warning, note, tip, success, error)
   * @returns This builder instance for chaining
   */
  type(type: PanelType): this {
    this.panelType = type;
    return this;
  }

  /**
   * Set panel title (optional)
   *
   * @param title - Panel title
   * @returns This builder instance for chaining
   */
  title(title: string): this {
    this.panelTitle = title;
    return this;
  }

  /**
   * Set panel content
   *
   * @param content - Panel content
   * @returns This builder instance for chaining
   */
  content(content: string): this {
    this.panelContent = content;
    return this;
  }

  /**
   * Build and return the final panel markup
   *
   * @returns Complete panel markup string
   */
  build(): string {
    if (!this.panelType) {
      throw new Error('Panel type is required');
    }

    const escapedContent = this.escape(this.panelContent);
    let opening = `{${this.panelType}`;

    if (this.panelTitle) {
      const escapedTitle = this.escape(this.panelTitle);
      opening += `:title=${escapedTitle}`;
    }

    opening += '}';
    const closing = `{${this.panelType}}`;

    return `${opening}\n${escapedContent}\n${closing}\n`;
  }

  /**
   * Reset the builder to empty state for reuse
   *
   * @returns This builder instance for chaining
   */
  reset(): this {
    this.panelType = undefined;
    this.panelTitle = undefined;
    this.panelContent = '';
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
