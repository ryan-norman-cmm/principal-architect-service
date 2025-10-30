/**
 * ADF Builder - Fluent API for Constructing ADF Documents
 *
 * Provides a type-safe, chainable interface for building Atlassian Document Format content.
 * Inspired by the existing WikiMarkupBuilder pattern.
 *
 * @example
 * const doc = new ADFBuilder()
 *   .heading(1, 'My Document')
 *   .paragraph('Introduction text')
 *   .panel('info', b => b.paragraph('Important note'))
 *   .build();
 */

import type {
  ADFDoc,
  ADFCodeBlock,
  ADFTableRow,
  ADFTableCell,
  ADFTableHeader,
  ADFListItem,
  InlineNode,
  BlockNode,
  TextMark} from './types';
import {
  ADFParagraph,
  ADFHeading,
  ADFPanel,
  ADFTable,
  ADFBulletList,
  ADFOrderedList,
  ADFBlockquote,
  ADFRule,
  ADFExpand,
  ADFText,
  ADFStatus,
  ADFHardBreak,
  isValidHeadingLevel,
} from './types';

/**
 * Callback type for building inline content within a paragraph
 */
type InlineContentBuilder = (builder: InlineBuilder) => void;

/**
 * Callback type for building block content (e.g., within panels, list items)
 */
type BlockContentBuilder = (builder: ADFBuilder) => void;

/**
 * Callback type for building table structure
 */
type TableBuilder = (builder: TableStructureBuilder) => void;

/**
 * Callback type for building table rows
 */
type RowBuilder = (builder: TableRowBuilder) => void;

/**
 * Callback type for building list structure
 */
type ListBuilder = (builder: ListStructureBuilder) => void;

/**
 * Options for table configuration
 */
interface TableOptions {
  numbered?: boolean;
  layout?: 'default' | 'wide' | 'full-width';
}

/**
 * Helper for building inline content (text, formatting, links, status)
 */
export class InlineBuilder {
  private nodes: InlineNode[] = [];
  private statusCounter = 0;

  /**
   * Add plain text or text with marks
   */
  text(content: string, marks?: TextMark[]): this {
    this.nodes.push({
      type: 'text',
      text: content,
      ...(marks && marks.length > 0 && { marks }),
    });
    return this;
  }

  /**
   * Add bold text
   */
  bold(content: string): this {
    return this.text(content, [{ type: 'strong' }]);
  }

  /**
   * Add italic text
   */
  italic(content: string): this {
    return this.text(content, [{ type: 'em' }]);
  }

  /**
   * Add inline code
   */
  code(content: string): this {
    return this.text(content, [{ type: 'code' }]);
  }

  /**
   * Add strikethrough text
   */
  strike(content: string): this {
    return this.text(content, [{ type: 'strike' }]);
  }

  /**
   * Add underlined text
   */
  underline(content: string): this {
    return this.text(content, [{ type: 'underline' }]);
  }

  /**
   * Add link
   */
  link(content: string, href: string): this {
    return this.text(content, [{ type: 'link', attrs: { href } }]);
  }

  /**
   * Add colored text
   */
  color(content: string, color: string): this {
    return this.text(content, [{ type: 'textColor', attrs: { color } }]);
  }

  /**
   * Add status label
   */
  status(
    text: string,
    color: 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral'
  ): this {
    const localId = `status-${Date.now()}-${this.statusCounter++}`;
    this.nodes.push({
      type: 'status',
      attrs: {
        text,
        color,
        localId,
      },
    });
    return this;
  }

  /**
   * Add hard line break
   */
  hardBreak(): this {
    this.nodes.push({
      type: 'hardBreak',
    });
    return this;
  }

  /**
   * Get built inline nodes
   */
  getNodes(): InlineNode[] {
    return this.nodes;
  }
}

/**
 * Helper for building table structures
 */
export class TableStructureBuilder {
  private rows: ADFTableRow[] = [];

  /**
   * Add a table row
   */
  row(builder: RowBuilder): this {
    const rowBuilder = new TableRowBuilder();
    builder(rowBuilder);
    this.rows.push(rowBuilder.build());
    return this;
  }

  /**
   * Get built rows
   */
  getRows(): ADFTableRow[] {
    return this.rows;
  }
}

/**
 * Helper for building table rows
 */
export class TableRowBuilder {
  private cells: (ADFTableHeader | ADFTableCell)[] = [];

  /**
   * Add header cell
   */
  header(content: string, background?: string): this {
    const cell: ADFTableHeader = {
      type: 'tableHeader',
      ...(background && { attrs: { background } }),
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: content }],
        },
      ],
    };
    this.cells.push(cell);
    return this;
  }

  /**
   * Add data cell
   */
  cell(content: string, background?: string): this {
    const cell: ADFTableCell = {
      type: 'tableCell',
      ...(background && { attrs: { background } }),
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: content }],
        },
      ],
    };
    this.cells.push(cell);
    return this;
  }

  /**
   * Build the row
   */
  build(): ADFTableRow {
    return {
      type: 'tableRow',
      content: this.cells,
    };
  }
}

/**
 * Helper for building list structures
 */
export class ListStructureBuilder {
  private items: ADFListItem[] = [];

  /**
   * Add list item with simple text or complex block content
   */
  item(content: string | BlockContentBuilder): this {
    if (typeof content === 'string') {
      this.items.push({
        type: 'listItem',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: content }],
          },
        ],
      });
    } else {
      const itemBuilder = new ADFBuilder();
      content(itemBuilder);
      this.items.push({
        type: 'listItem',
        content: itemBuilder.getContent(),
      });
    }
    return this;
  }

  /**
   * Get built list items
   */
  getItems(): ADFListItem[] {
    return this.items;
  }
}

/**
 * Main ADF Builder class
 */
export class ADFBuilder {
  private content: BlockNode[] = [];

  /**
   * Add a paragraph with simple text or formatted inline content
   */
  paragraph(content?: string | InlineContentBuilder): this {
    if (content === undefined) {
      // Empty paragraph
      this.content.push({
        type: 'paragraph',
        content: [],
      });
    } else if (typeof content === 'string') {
      // Simple text paragraph
      this.content.push({
        type: 'paragraph',
        content: [{ type: 'text', text: content }],
      });
    } else {
      // Formatted inline content
      const inlineBuilder = new InlineBuilder();
      content(inlineBuilder);
      this.content.push({
        type: 'paragraph',
        content: inlineBuilder.getNodes(),
      });
    }
    return this;
  }

  /**
   * Add a heading with specified level (1-6)
   */
  heading(level: 1 | 2 | 3 | 4 | 5 | 6, text: string): this {
    if (!isValidHeadingLevel(level)) {
      throw new Error(
        `Invalid heading level: ${level}. Must be between 1 and 6.`
      );
    }

    this.content.push({
      type: 'heading',
      attrs: { level },
      content: [{ type: 'text', text }],
    });
    return this;
  }

  /**
   * Add a code block with optional language
   */
  codeBlock(languageOrCode: string, code?: string): this {
    const language = code !== undefined ? languageOrCode : undefined;
    const codeContent = code !== undefined ? code : languageOrCode;

    const codeBlock: ADFCodeBlock = {
      type: 'codeBlock',
      attrs: language ? { language } : {},
      content: [{ type: 'text', text: codeContent }],
    };

    this.content.push(codeBlock);
    return this;
  }

  /**
   * Add a colored panel
   */
  panel(
    type: 'info' | 'note' | 'warning' | 'success' | 'error',
    builder: BlockContentBuilder
  ): this {
    const panelBuilder = new ADFBuilder();
    builder(panelBuilder);

    this.content.push({
      type: 'panel',
      attrs: { panelType: type },
      content: panelBuilder.getContent(),
    });
    return this;
  }

  /**
   * Add a blockquote
   */
  blockquote(builder: BlockContentBuilder): this {
    const quoteBuilder = new ADFBuilder();
    builder(quoteBuilder);

    this.content.push({
      type: 'blockquote',
      content: quoteBuilder.getContent(),
    });
    return this;
  }

  /**
   * Add a horizontal rule
   */
  rule(): this {
    this.content.push({
      type: 'rule',
    });
    return this;
  }

  /**
   * Add an expandable section
   */
  expand(title: string, builder: BlockContentBuilder): this {
    const expandBuilder = new ADFBuilder();
    builder(expandBuilder);

    this.content.push({
      type: 'expand',
      attrs: { title },
      content: expandBuilder.getContent(),
    });
    return this;
  }

  /**
   * Add a table
   */
  table(builder: TableBuilder, options: TableOptions = {}): this {
    const tableBuilder = new TableStructureBuilder();
    builder(tableBuilder);

    this.content.push({
      type: 'table',
      attrs: {
        isNumberColumnEnabled: options.numbered ?? false,
        layout: options.layout ?? 'default',
      },
      content: tableBuilder.getRows(),
    });
    return this;
  }

  /**
   * Add a bullet list
   */
  bulletList(builder: ListBuilder): this {
    const listBuilder = new ListStructureBuilder();
    builder(listBuilder);

    this.content.push({
      type: 'bulletList',
      content: listBuilder.getItems(),
    });
    return this;
  }

  /**
   * Add an ordered list
   */
  orderedList(builder: ListBuilder): this {
    const listBuilder = new ListStructureBuilder();
    builder(listBuilder);

    this.content.push({
      type: 'orderedList',
      content: listBuilder.getItems(),
    });
    return this;
  }

  /**
   * Get current block content (for internal use)
   */
  getContent(): BlockNode[] {
    return this.content;
  }

  /**
   * Build the final ADF document
   */
  build(): ADFDoc {
    return {
      version: 1,
      type: 'doc',
      content: this.content,
    };
  }
}
