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

import {
  isValidHeadingLevel,
  type ADFDoc,
  type ADFCodeBlock,
  type ADFTableRow,
  type ADFTableCell,
  type ADFTableHeader,
  type ADFListItem,
  type ADFLayoutSection,
  type ADFLayoutColumn,
  type ADFTableOfContents,
  type ADFPageProperties,
  type PagePropertiesConfig,
  type ADFDecisionList,
  type ADFDecisionItem,
  type ADFDate,
  type ADFMention,
  type ADFParagraph,
  type ADFTable,
  type InlineNode,
  type BlockNode,
  type TextMark,
  type CodeBlockLanguage,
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
 * Callback type for building layout sections
 */
type LayoutSectionBuilder = (builder: LayoutSectionStructureBuilder) => void;

/**
 * Options for table configuration
 */
interface TableOptions {
  numbered?: boolean;
  layout?: 'default' | 'wide' | 'full-width';
  width?: number; // Width in pixels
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
    const localId = `status-${Date.now()}-${this.statusCounter++}-${Math.floor(
      Math.random() * 1000000
    )}`;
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
   * Add a date node with ISO 8601 timestamp
   * @param date - Date object or ISO 8601 string
   */
  date(date: Date | string): this {
    const timestamp = typeof date === 'string' ? date : date.toISOString();
    const dateNode: ADFDate = {
      type: 'date',
      attrs: {
        timestamp,
      },
    };
    this.nodes.push(dateNode);
    return this;
  }

  /**
   * Add a user mention/tag
   * @param userId - Confluence user account ID
   * @param displayName - Optional display name
   */
  mention(userId: string, displayName?: string): this {
    const mentionNode: ADFMention = {
      type: 'mention',
      attrs: {
        id: userId,
        ...(displayName && { text: displayName }),
      },
    };
    this.nodes.push(mentionNode);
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
 * Helper for building paragraph content
 * Wraps InlineBuilder to produce a complete paragraph node
 */
export class ParagraphBuilder {
  private inlineBuilder: InlineBuilder;

  constructor() {
    this.inlineBuilder = new InlineBuilder();
  }

  /**
   * Add plain text or text with marks
   */
  text(content: string, marks?: TextMark[]): this {
    this.inlineBuilder.text(content, marks);
    return this;
  }

  /**
   * Add bold text
   */
  bold(content: string): this {
    this.inlineBuilder.bold(content);
    return this;
  }

  /**
   * Add italic text
   */
  italic(content: string): this {
    this.inlineBuilder.italic(content);
    return this;
  }

  /**
   * Add inline code
   */
  code(content: string): this {
    this.inlineBuilder.code(content);
    return this;
  }

  /**
   * Add strikethrough text
   */
  strike(content: string): this {
    this.inlineBuilder.strike(content);
    return this;
  }

  /**
   * Add underlined text
   */
  underline(content: string): this {
    this.inlineBuilder.underline(content);
    return this;
  }

  /**
   * Add link
   */
  link(content: string, href: string): this {
    this.inlineBuilder.link(content, href);
    return this;
  }

  /**
   * Add colored text
   */
  color(content: string, color: string): this {
    this.inlineBuilder.color(content, color);
    return this;
  }

  /**
   * Add status label
   */
  status(
    text: string,
    color: 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral'
  ): this {
    this.inlineBuilder.status(text, color);
    return this;
  }

  /**
   * Add hard line break
   */
  hardBreak(): this {
    this.inlineBuilder.hardBreak();
    return this;
  }

  /**
   * Add a date node with ISO 8601 timestamp
   */
  date(date: Date | string): this {
    this.inlineBuilder.date(date);
    return this;
  }

  /**
   * Add a user mention/tag
   */
  mention(userId: string, displayName?: string): this {
    this.inlineBuilder.mention(userId, displayName);
    return this;
  }

  /**
   * Get inline nodes (for manual node insertion)
   */
  getNodes(): InlineNode[] {
    return this.inlineBuilder.getNodes();
  }

  /**
   * Add pre-built inline nodes (e.g., mentions, text nodes)
   */
  addNodes(nodes: InlineNode[]): this {
    const currentNodes = this.inlineBuilder.getNodes();
    currentNodes.push(...nodes);
    return this;
  }

  /**
   * Build the complete paragraph node
   */
  build(): ADFParagraph {
    return {
      type: 'paragraph',
      content: this.inlineBuilder.getNodes(),
    };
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
/**
 * Options for table cell styling
 */
interface CellOptions {
  /** Background color (e.g., '#deebff') */
  background?: string;
  /** Column widths in pixels (e.g., [320, 640]) */
  colwidth?: number[];
}

export class TableRowBuilder {
  private cells: (ADFTableHeader | ADFTableCell)[] = [];

  /**
   * Add header cell
   * @param content - Header text content
   * @param options - Optional styling: { background?: string, colwidth?: number[] }
   * @example
   * r.header('Title', { background: '#deebff', colwidth: [320] })
   * r.header('Name', { background: '#e3fcef' })
   * r.header('Status') // plain header with no styling
   */
  header(content: string, options?: CellOptions): this {
    const hasAttrs = options?.background || options?.colwidth;
    const cell: ADFTableHeader = {
      type: 'tableHeader',
      ...(hasAttrs && {
        attrs: {
          ...(options?.background && { background: options.background }),
          ...(options?.colwidth && { colwidth: options.colwidth }),
        },
      }),
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: content, marks: [{ type: 'strong' }] },
          ],
        },
      ],
    };
    this.cells.push(cell);
    return this;
  }

  /**
   * Add data cell with plain string content
   */
  cell(content: string, options?: CellOptions): this;
  /**
   * Add data cell with rich content using callback
   */
  cell(callback: (p: ParagraphBuilder) => void, options?: CellOptions): this;
  cell(
    contentOrCallback: string | ((p: ParagraphBuilder) => void),
    options?: CellOptions
  ): this {
    let cellContent: ADFParagraph[];

    if (typeof contentOrCallback === 'string') {
      // Plain string content
      cellContent = [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: contentOrCallback }],
        },
      ];
    } else {
      // Callback for rich content
      const paragraphBuilder = new ParagraphBuilder();
      contentOrCallback(paragraphBuilder);
      cellContent = [paragraphBuilder.build()];
    }

    const hasAttrs = options?.background || options?.colwidth;
    const cell: ADFTableCell = {
      type: 'tableCell',
      ...(hasAttrs && {
        attrs: {
          ...(options?.background && { background: options.background }),
          ...(options?.colwidth && { colwidth: options.colwidth }),
        },
      }),
      content: cellContent,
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
 * Helper for building layout sections (multi-column layouts)
 */
export class LayoutSectionStructureBuilder {
  private columns: ADFLayoutColumn[] = [];

  /**
   * Add a column with width percentage
   * @param builder - Builder callback for column content
   * @param width - Width percentage (0-100, required per ADF spec)
   */
  column(builder: BlockContentBuilder, width: number): this {
    const columnBuilder = new ADFBuilder();
    builder(columnBuilder);

    const column: ADFLayoutColumn = {
      type: 'layoutColumn',
      attrs: { width },
      content: columnBuilder.getContent(),
    };

    this.columns.push(column);
    return this;
  }

  /**
   * Get built columns
   */
  getColumns(): ADFLayoutColumn[] {
    return this.columns;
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
   * @param languageOrCode - Either a CodeBlockLanguage + code, or just code
   * @param code - The code content (if first param is language)
   */
  codeBlock(languageOrCode: CodeBlockLanguage | string, code?: string): this {
    const language: CodeBlockLanguage | undefined =
      code !== undefined ? (languageOrCode as CodeBlockLanguage) : undefined;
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
   * Add an extension node (e.g., for Miro embeds, custom macros)
   * @param config - Extension configuration with required attributes
   * @example
   * // Miro embed
   * builder.extension({
   *   extensionKey: 'miro-macro-resizing',
   *   extensionType: 'com.atlassian.confluence.macro.core',
   *   parameters: {
   *     macroParams: { accessLink: { value: miroLink } },
   *     macroMetadata: {
   *       schemaVersion: { value: '1' },
   *       placeholder: [{ type: 'icon', data: { url: 'https://...' } }],
   *       title: 'Miro',
   *       macroId: { value: crypto.randomUUID() }
   *     }
   *   },
   *   layout: 'default',
   *   localId: crypto.randomUUID()
   * });
   */
  extension(config: {
    extensionKey: string;
    extensionType: string;
    parameters: {
      macroParams: Record<string, { value: string }>;
      macroMetadata: {
        schemaVersion: { value: string };
        placeholder?: Array<{ type: string; data: { url: string } }>;
        title: string;
        macroId: { value: string };
      };
    };
    layout?: 'default' | 'wide' | 'full-width';
    localId?: string;
  }): this {
    // Use type assertion since our extension config is more flexible than the strict ADFExtension type
    // This allows for different extension types (Miro, TOC, etc.) with varying parameter structures
    this.content.push({
      type: 'extension',
      attrs: {
        extensionKey: config.extensionKey,
        extensionType: config.extensionType,
        parameters: config.parameters,
        layout: config.layout || 'default',
        localId: config.localId || crypto.randomUUID(),
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any);
    return this;
  }

  /**
   * Add a layout section with multiple columns
   * @param builder - Builder callback for creating columns
   * @example
   * builder.layoutSection(s => {
   *   s.column(c => c.paragraph('Left column'), 50);
   *   s.column(c => c.paragraph('Right column'), 50);
   * });
   */
  layoutSection(builder: LayoutSectionBuilder): this {
    const sectionBuilder = new LayoutSectionStructureBuilder();
    builder(sectionBuilder);

    const section: ADFLayoutSection = {
      type: 'layoutSection',
      content: sectionBuilder.getColumns(),
    };

    this.content.push(section);
    return this;
  }

  /**
   * Add a table
   */
  table(builder: TableBuilder, options: TableOptions = {}): this {
    const tableBuilder = new TableStructureBuilder();
    builder(tableBuilder);

    const attrs: {
      isNumberColumnEnabled: boolean;
      layout: 'default' | 'wide' | 'full-width';
      width?: number;
    } = {
      isNumberColumnEnabled: options.numbered ?? false,
      layout: options.layout ?? 'default',
    };

    // Add width if specified
    if (options.width !== undefined) {
      attrs.width = options.width;
    }

    this.content.push({
      type: 'table',
      attrs,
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
   * Add a table of contents using the proper ADF extension node format
   * Table of contents uses the extension type (not bodiedExtension) based on real Confluence format
   */
  tableOfContents(): this {
    // Generate a unique localId for this TOC
    const localId = crypto.randomUUID();

    const tocExtension: ADFTableOfContents = {
      type: 'extension',
      attrs: {
        extensionType: 'com.atlassian.confluence.macro.core',
        extensionKey: 'toc',
        parameters: {
          macroParams: {}, // Empty object for default TOC behavior
          macroMetadata: {
            schemaVersion: {
              value: '1',
            },
            title: 'Table of Contents',
          },
        },
        layout: 'default',
        localId,
      },
    };
    this.content.push(tocExtension);
    return this;
  }

  /**
   * Add page properties macro to the document
   *
   * Creates a bodied extension node containing a table of property rows.
   * Compatible with Confluence Page Properties Report macro for aggregation.
   *
   * Property values:
   * - null or empty string: Renders as empty cell
   * - Property names use Title Case by convention
   * - Order of properties is preserved as defined
   *
   * @param properties - Map of property names to values
   * @returns this - For method chaining
   *
   * @example
   * builder.pageProperties({
   *   'Status': 'Approved',
   *   'Owner': 'Jane Smith',
   *   'Priority': 'High',
   *   'Decision': null, // Renders as empty
   *   'Approval Date': '2025-11-08'
   * });
   */
  pageProperties(properties: PagePropertiesConfig): this {
    // 1. Generate unique ID
    const localId = crypto.randomUUID();

    // 2. Build table rows for each property
    const tableRows: ADFTableRow[] = Object.entries(properties).map(
      ([name, value]) => {
        // Determine content for value cell based on type
        let valueContent: InlineNode[];
        if (value === null) {
          // Null value: empty paragraph
          valueContent = [];
        } else if (typeof value === 'string') {
          // String value: text node
          valueContent = [{ type: 'text', text: value }];
        } else {
          // InlineNode[] array: use as-is
          valueContent = value;
        }

        return {
          type: 'tableRow',
          content: [
            // Header cell: property name with bold formatting
            {
              type: 'tableHeader',
              attrs: {},
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: name,
                      marks: [{ type: 'strong' }],
                    },
                  ],
                },
              ],
            },
            // Data cell: property value (supports strings, null, or inline nodes)
            {
              type: 'tableCell',
              attrs: {},
              content: [
                {
                  type: 'paragraph',
                  content: valueContent,
                },
              ],
            },
          ],
        };
      }
    );

    // 3. Create table node
    const table: ADFTable = {
      type: 'table',
      attrs: {
        isNumberColumnEnabled: false,
        layout: 'default',
      },
      content: tableRows,
    };

    // 4. Create bodied extension node with table body
    const extension: ADFPageProperties = {
      type: 'bodiedExtension',
      attrs: {
        extensionType: 'com.atlassian.confluence.macro.core',
        extensionKey: 'details',
        parameters: {
          macroParams: {},
          macroMetadata: {
            schemaVersion: { value: '1' },
            title: 'Content properties (Page properties)',
          },
        },
        layout: 'default',
        localId,
      },
      content: [table],
    };

    // 5. Add to document content
    this.content.push(extension as BlockNode);
    return this;
  }

  /**
   * Add a decision list with a single decided item
   * Used to capture and display decisions in Confluence
   * @param decisionText - The decision text/title
   * @param state - The decision state (default: 'DECIDED')
   */
  decision(
    decisionText: string,
    state: 'DECIDED' | 'IN_PROGRESS' | 'REJECTED' = 'DECIDED'
  ): this {
    // Generate unique localIds for both list and item
    const listLocalId = crypto.randomUUID();
    const itemLocalId = crypto.randomUUID();

    const decisionItem: ADFDecisionItem = {
      type: 'decisionItem',
      attrs: {
        localId: itemLocalId,
        state,
      },
      content: [
        {
          type: 'text',
          text: decisionText,
          marks: [{ type: 'strong' }], // Bold text as shown in example
        },
      ],
    };

    const decisionList: ADFDecisionList = {
      type: 'decisionList',
      attrs: {
        localId: listLocalId,
      },
      content: [decisionItem],
    };

    this.content.push(decisionList);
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
