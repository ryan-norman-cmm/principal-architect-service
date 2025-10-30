/**
 * Confluence Wiki Markup Builder
 *
 * Fluent API for building Confluence wiki markup syntax
 */

import {
  type CodeBlockConfig,
  type DateConfig,
  type HeadingLevel,
  type LinkConfig,
  type PanelConfig,
  type StatusConfig,
  type TableRow,
  TextFormat,
} from './types';
import { PanelBuilder } from './elements/panel.builder';
import { StatusBuilder } from './elements/status.builder';
import { TableBuilder } from './elements/table.builder';

/**
 * Builder class for generating Confluence wiki markup
 *
 * @example
 * ```typescript
 * const markup = new WikiMarkupBuilder()
 *   .heading('My Document', HeadingLevel.H1)
 *   .paragraph('Introduction text')
 *   .build();
 * ```
 */
export class WikiMarkupBuilder {
  private content: string[] = [];

  /**
   * Add a heading at the specified level
   *
   * @param text - Heading text
   * @param level - Heading level (H1-H6)
   * @returns This builder instance for chaining
   */
  heading(text: string, level: HeadingLevel): this {
    const escapedText = this.escape(text);
    this.content.push(`h${level}. ${escapedText}\n`);
    return this;
  }

  /**
   * Add formatted or plain text
   *
   * @param text - Text content
   * @param format - Optional text format (bold, italic, etc.)
   * @returns This builder instance for chaining
   */
  text(text: string, format?: TextFormat): this {
    const escapedText = this.escape(text);
    let formattedText = escapedText;

    if (format) {
      switch (format) {
        case TextFormat.BOLD:
          formattedText = `*${escapedText}*`;
          break;
        case TextFormat.ITALIC:
          formattedText = `_${escapedText}_`;
          break;
        case TextFormat.STRIKETHROUGH:
          formattedText = `+${escapedText}+`;
          break;
        case TextFormat.MONOSPACE:
          formattedText = `{{${escapedText}}}`;
          break;
      }
    }

    this.content.push(formattedText);
    return this;
  }

  /**
   * Add a paragraph (text followed by blank line)
   *
   * @param text - Paragraph text
   * @returns This builder instance for chaining
   */
  paragraph(text: string): this {
    const escapedText = this.escape(text);
    this.content.push(`${escapedText}\n\n`);
    return this;
  }

  /**
   * Add raw wiki markup without escaping
   *
   * @param markup - Raw wiki markup content
   * @returns This builder instance for chaining
   */
  raw(markup: string): this {
    this.content.push(markup);
    return this;
  }

  /**
   * Add a line break
   *
   * @returns This builder instance for chaining
   */
  lineBreak(): this {
    this.content.push('\n');
    return this;
  }

  /**
   * Add a blank line (double newline)
   *
   * @returns This builder instance for chaining
   */
  blankLine(): this {
    this.content.push('\n\n');
    return this;
  }

  /**
   * Add a link (external URL or internal page)
   *
   * @param config - Link configuration
   * @returns This builder instance for chaining
   */
  link(config: LinkConfig): this {
    const escapedText = this.escape(config.text);
    let target = '';

    if (config.url) {
      target = config.url;
    } else if (config.pageTitle) {
      target = config.pageTitle;
      if (config.anchor) {
        target += `#${config.anchor}`;
      }
    }

    this.content.push(`[${escapedText}|${target}]`);
    return this;
  }

  /**
   * Add a code block
   *
   * @param code - Code content (not escaped)
   * @param config - Optional code block configuration
   * @returns This builder instance for chaining
   */
  codeBlock(code: string, config?: CodeBlockConfig): this {
    const params: string[] = [];

    if (config?.language) {
      params.push(`language=${config.language}`);
    }
    if (config?.title) {
      params.push(`title=${config.title}`);
    }
    if (config?.linenumbers) {
      params.push('linenumbers=true');
    }
    if (config?.collapse) {
      params.push('collapse=true');
    }

    const paramString = params.length > 0 ? `:${params.join('|')}` : '';
    this.content.push(`{code${paramString}}\n${code}\n{code}\n`);
    return this;
  }

  /**
   * Add a table of contents macro
   *
   * @returns This builder instance for chaining
   */
  tableOfContents(): this {
    this.content.push('{toc}\n');
    return this;
  }

  /**
   * Add a date macro
   *
   * @param config - Optional date configuration
   * @returns This builder instance for chaining
   */
  date(config?: DateConfig): this {
    if (config?.format) {
      this.content.push(`{date:format=${config.format}}\n`);
    } else {
      this.content.push('{date}\n');
    }
    return this;
  }

  /**
   * Add a table using TableBuilder
   *
   * @param builder - Function that configures the table
   * @returns This builder instance for chaining
   */
  table(builder: (tb: TableBuilder) => void): this {
    const tableBuilder = new TableBuilder();
    builder(tableBuilder);
    this.content.push(tableBuilder.build());
    return this;
  }

  /**
   * Add a table from headers and rows directly
   *
   * @param headers - Table headers
   * @param rows - Table rows
   * @returns This builder instance for chaining
   */
  simpleTable(headers: string[], rows: TableRow[]): this {
    const tableBuilder = new TableBuilder();
    tableBuilder.headers(headers).rows(rows);
    this.content.push(tableBuilder.build());
    return this;
  }

  /**
   * Add a panel using PanelBuilder
   *
   * @param config - Panel configuration
   * @returns This builder instance for chaining
   */
  panel(config: PanelConfig): this {
    const panelBuilder = new PanelBuilder();
    panelBuilder.type(config.type).content(config.content);
    if (config.title) {
      panelBuilder.title(config.title);
    }
    this.content.push(panelBuilder.build());
    return this;
  }

  /**
   * Add a status label
   *
   * @param config - Status configuration
   * @returns This builder instance for chaining
   */
  status(config: StatusConfig): this {
    const statusBuilder = new StatusBuilder();
    statusBuilder.color(config.color).title(config.title);
    if (config.subtle !== undefined) {
      statusBuilder.subtle(config.subtle);
    }
    this.content.push(statusBuilder.build());
    return this;
  }

  /**
   * Add an expand (collapsible) section
   *
   * @param title - Expand section title
   * @param content - Content inside the expand section
   * @returns This builder instance for chaining
   */
  expand(title: string, content: string): this {
    const escapedTitle = this.escape(title);
    const escapedContent = this.escape(content);
    this.content.push(
      `{expand:title=${escapedTitle}}\n${escapedContent}\n{expand}\n`
    );
    return this;
  }

  /**
   * Add a decision macro
   *
   * @param title - Decision title (optional)
   * @param content - Decision content
   * @returns This builder instance for chaining
   */
  decision(content: string, title?: string): this {
    const escapedContent = this.escape(content);
    if (title) {
      const escapedTitle = this.escape(title);
      this.content.push(
        `{decision|title=${escapedTitle}}\n${escapedContent}\n{decision}\n`
      );
    } else {
      this.content.push(`{decision}\n${escapedContent}\n{decision}\n`);
    }
    return this;
  }

  /**
   * Build and return the final wiki markup string
   *
   * @returns Complete wiki markup string
   */
  build(): string {
    return this.content.join('');
  }

  /**
   * Reset the builder to empty state for reuse
   *
   * @returns This builder instance for chaining
   */
  reset(): this {
    this.content = [];
    return this;
  }

  /**
   * Escape special characters for wiki markup
   *
   * @param text - Text to escape
   * @returns Escaped text
   */
  private escape(text: string): string {
    return text
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/\|/g, '\\|');
  }
}
