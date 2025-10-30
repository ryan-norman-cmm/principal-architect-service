/**
 * ADF Type System Tests
 *
 * Following TDD approach - these tests define the expected type structure
 * and validation behavior for ADF (Atlassian Document Format) types.
 */

import type {
  ADFDoc,
  ADFParagraph,
  ADFHeading,
  ADFText,
  ADFCodeBlock,
  ADFPanel,
  ADFTable,
  ADFTableRow,
  ADFTableCell,
  ADFBulletList,
  ADFOrderedList,
  ADFListItem,
  ADFStatus,
  ADFBlockquote,
  ADFRule,
  ADFExpand,
  ADFHardBreak,
  TextMark,
  LinkMark,
  TextColorMark,
  BlockNode,
  InlineNode,
} from './types';
import {
  ADFNode,
  ADFTableHeader,
  StrongMark,
  EmMark,
  CodeMark,
  StrikeMark,
  UnderlineMark,
  isBlockNode,
  isInlineNode,
  isValidHeadingLevel,
  isValidPanelType,
  isValidStatusColor,
} from './types';

describe('ADF Type System', () => {
  describe('Root Document', () => {
    it('should create valid ADFDoc with version 1', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [],
      };

      expect(doc.version).toBe(1);
      expect(doc.type).toBe('doc');
      expect(doc.content).toEqual([]);
    });

    it('should accept block-level content', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Hello' }],
          },
        ],
      };

      expect(doc.content).toHaveLength(1);
      expect(doc.content[0].type).toBe('paragraph');
    });
  });

  describe('Text and Paragraphs', () => {
    it('should create paragraph with text content', () => {
      const paragraph: ADFParagraph = {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'Simple text',
          },
        ],
      };

      expect(paragraph.type).toBe('paragraph');
      expect(paragraph.content[0].type).toBe('text');
    });

    it('should create empty paragraph', () => {
      const paragraph: ADFParagraph = {
        type: 'paragraph',
        content: [],
      };

      expect(paragraph.content).toEqual([]);
    });

    it('should create text with marks', () => {
      const text: ADFText = {
        type: 'text',
        text: 'Bold text',
        marks: [{ type: 'strong' }],
      };

      expect(text.marks).toHaveLength(1);
      expect(text.marks![0].type).toBe('strong');
    });

    it('should create text with multiple marks', () => {
      const text: ADFText = {
        type: 'text',
        text: 'Bold and italic',
        marks: [{ type: 'strong' }, { type: 'em' }],
      };

      expect(text.marks).toHaveLength(2);
    });

    it('should create text with link mark', () => {
      const text: ADFText = {
        type: 'text',
        text: 'Click here',
        marks: [
          {
            type: 'link',
            attrs: {
              href: 'https://example.com',
            },
          },
        ],
      };

      const linkMark = text.marks![0] as LinkMark;
      expect(linkMark.type).toBe('link');
      expect(linkMark.attrs.href).toBe('https://example.com');
    });

    it('should create text with color mark', () => {
      const text: ADFText = {
        type: 'text',
        text: 'Colored text',
        marks: [
          {
            type: 'textColor',
            attrs: {
              color: '#ff5630',
            },
          },
        ],
      };

      const colorMark = text.marks![0] as TextColorMark;
      expect(colorMark.type).toBe('textColor');
      expect(colorMark.attrs.color).toBe('#ff5630');
    });
  });

  describe('Headings', () => {
    it('should create heading level 1', () => {
      const heading: ADFHeading = {
        type: 'heading',
        attrs: {
          level: 1,
        },
        content: [{ type: 'text', text: 'Main Title' }],
      };

      expect(heading.attrs.level).toBe(1);
    });

    it('should create heading levels 1-6', () => {
      const levels: (1 | 2 | 3 | 4 | 5 | 6)[] = [1, 2, 3, 4, 5, 6];

      levels.forEach(level => {
        const heading: ADFHeading = {
          type: 'heading',
          attrs: { level },
          content: [{ type: 'text', text: `Level ${level}` }],
        };

        expect(heading.attrs.level).toBe(level);
      });
    });

    it('should validate heading levels', () => {
      expect(isValidHeadingLevel(1)).toBe(true);
      expect(isValidHeadingLevel(6)).toBe(true);
      expect(isValidHeadingLevel(0)).toBe(false);
      expect(isValidHeadingLevel(7)).toBe(false);
    });
  });

  describe('Code Blocks', () => {
    it('should create code block with language', () => {
      const codeBlock: ADFCodeBlock = {
        type: 'codeBlock',
        attrs: {
          language: 'typescript',
        },
        content: [
          {
            type: 'text',
            text: 'const x = 42;',
          },
        ],
      };

      expect(codeBlock.attrs.language).toBe('typescript');
    });

    it('should create code block without language', () => {
      const codeBlock: ADFCodeBlock = {
        type: 'codeBlock',
        attrs: {},
        content: [{ type: 'text', text: 'plain text' }],
      };

      expect(codeBlock.attrs.language).toBeUndefined();
    });
  });

  describe('Panels', () => {
    it('should create info panel', () => {
      const panel: ADFPanel = {
        type: 'panel',
        attrs: {
          panelType: 'info',
        },
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Information' }],
          },
        ],
      };

      expect(panel.attrs.panelType).toBe('info');
    });

    it('should support all panel types', () => {
      const types: Array<'info' | 'note' | 'warning' | 'success' | 'error'> = [
        'info',
        'note',
        'warning',
        'success',
        'error',
      ];

      types.forEach(panelType => {
        const panel: ADFPanel = {
          type: 'panel',
          attrs: { panelType },
          content: [],
        };

        expect(panel.attrs.panelType).toBe(panelType);
      });
    });

    it('should validate panel types', () => {
      expect(isValidPanelType('info')).toBe(true);
      expect(isValidPanelType('warning')).toBe(true);
      expect(isValidPanelType('invalid' as any)).toBe(false);
    });
  });

  describe('Status Labels', () => {
    it('should create status with color', () => {
      const status: ADFStatus = {
        type: 'status',
        attrs: {
          text: 'In Progress',
          color: 'blue',
          localId: 'status-1',
        },
      };

      expect(status.attrs.text).toBe('In Progress');
      expect(status.attrs.color).toBe('blue');
      expect(status.attrs.localId).toBe('status-1');
    });

    it('should support all status colors', () => {
      const colors: Array<
        'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral'
      > = ['blue', 'green', 'red', 'yellow', 'purple', 'neutral'];

      colors.forEach(color => {
        const status: ADFStatus = {
          type: 'status',
          attrs: {
            text: 'Status',
            color,
            localId: `status-${color}`,
          },
        };

        expect(status.attrs.color).toBe(color);
      });
    });

    it('should validate status colors', () => {
      expect(isValidStatusColor('blue')).toBe(true);
      expect(isValidStatusColor('green')).toBe(true);
      expect(isValidStatusColor('invalid' as any)).toBe(false);
    });
  });

  describe('Tables', () => {
    it('should create table with header row', () => {
      const table: ADFTable = {
        type: 'table',
        attrs: {
          isNumberColumnEnabled: false,
          layout: 'default',
        },
        content: [
          {
            type: 'tableRow',
            content: [
              {
                type: 'tableHeader',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Header 1' }],
                  },
                ],
              },
            ],
          },
        ],
      };

      expect(table.type).toBe('table');
      expect(table.content[0].type).toBe('tableRow');
      expect(table.content[0].content[0].type).toBe('tableHeader');
    });

    it('should create table with data cells', () => {
      const row: ADFTableRow = {
        type: 'tableRow',
        content: [
          {
            type: 'tableCell',
            content: [
              {
                type: 'paragraph',
                content: [{ type: 'text', text: 'Cell 1' }],
              },
            ],
          },
        ],
      };

      expect(row.content[0].type).toBe('tableCell');
    });

    it('should create table cell with background color', () => {
      const cell: ADFTableCell = {
        type: 'tableCell',
        attrs: {
          background: '#deebff',
        },
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Colored cell' }],
          },
        ],
      };

      expect(cell.attrs?.background).toBe('#deebff');
    });
  });

  describe('Lists', () => {
    it('should create bullet list', () => {
      const list: ADFBulletList = {
        type: 'bulletList',
        content: [
          {
            type: 'listItem',
            content: [
              {
                type: 'paragraph',
                content: [{ type: 'text', text: 'Item 1' }],
              },
            ],
          },
        ],
      };

      expect(list.type).toBe('bulletList');
      expect(list.content[0].type).toBe('listItem');
    });

    it('should create ordered list', () => {
      const list: ADFOrderedList = {
        type: 'orderedList',
        content: [
          {
            type: 'listItem',
            content: [
              {
                type: 'paragraph',
                content: [{ type: 'text', text: 'Step 1' }],
              },
            ],
          },
        ],
      };

      expect(list.type).toBe('orderedList');
    });

    it('should create nested lists', () => {
      const listItem: ADFListItem = {
        type: 'listItem',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Parent' }],
          },
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Child' }],
                  },
                ],
              },
            ],
          },
        ],
      };

      expect(listItem.content).toHaveLength(2);
      expect(listItem.content[1].type).toBe('bulletList');
    });
  });

  describe('Other Elements', () => {
    it('should create blockquote', () => {
      const quote: ADFBlockquote = {
        type: 'blockquote',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Quote' }],
          },
        ],
      };

      expect(quote.type).toBe('blockquote');
    });

    it('should create horizontal rule', () => {
      const rule: ADFRule = {
        type: 'rule',
      };

      expect(rule.type).toBe('rule');
    });

    it('should create expand', () => {
      const expand: ADFExpand = {
        type: 'expand',
        attrs: {
          title: 'Click to expand',
        },
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Hidden content' }],
          },
        ],
      };

      expect(expand.attrs.title).toBe('Click to expand');
    });

    it('should create hard break', () => {
      const hardBreak: ADFHardBreak = {
        type: 'hardBreak',
      };

      expect(hardBreak.type).toBe('hardBreak');
    });
  });

  describe('Type Guards', () => {
    it('should identify block nodes', () => {
      const paragraph: ADFParagraph = {
        type: 'paragraph',
        content: [],
      };

      const heading: ADFHeading = {
        type: 'heading',
        attrs: { level: 1 },
        content: [],
      };

      expect(isBlockNode(paragraph)).toBe(true);
      expect(isBlockNode(heading)).toBe(true);
    });

    it('should identify inline nodes', () => {
      const text: ADFText = {
        type: 'text',
        text: 'Hello',
      };

      const hardBreak: ADFHardBreak = {
        type: 'hardBreak',
      };

      expect(isInlineNode(text)).toBe(true);
      expect(isInlineNode(hardBreak)).toBe(true);
    });

    it('should distinguish block from inline nodes', () => {
      const paragraph: ADFParagraph = {
        type: 'paragraph',
        content: [],
      };

      const text: ADFText = {
        type: 'text',
        text: 'Hello',
      };

      expect(isBlockNode(paragraph)).toBe(true);
      expect(isInlineNode(paragraph)).toBe(false);

      expect(isInlineNode(text)).toBe(true);
      expect(isBlockNode(text)).toBe(false);
    });
  });

  describe('Type Unions', () => {
    it('should accept any block node in BlockNode union', () => {
      const blocks: BlockNode[] = [
        { type: 'paragraph', content: [] },
        { type: 'heading', attrs: { level: 1 }, content: [] },
        { type: 'codeBlock', attrs: {}, content: [] },
        { type: 'panel', attrs: { panelType: 'info' }, content: [] },
        { type: 'bulletList', content: [] },
        { type: 'orderedList', content: [] },
        { type: 'blockquote', content: [] },
        { type: 'rule' },
      ];

      expect(blocks).toHaveLength(8);
    });

    it('should accept any inline node in InlineNode union', () => {
      const inlines: InlineNode[] = [
        { type: 'text', text: 'Hello' },
        { type: 'hardBreak' },
        {
          type: 'status',
          attrs: { text: 'Status', color: 'blue', localId: '1' },
        },
      ];

      expect(inlines).toHaveLength(3);
    });

    it('should accept any mark in TextMark union', () => {
      const marks: TextMark[] = [
        { type: 'strong' },
        { type: 'em' },
        { type: 'code' },
        { type: 'strike' },
        { type: 'underline' },
        { type: 'link', attrs: { href: 'https://example.com' } },
        { type: 'textColor', attrs: { color: '#ff5630' } },
      ];

      expect(marks).toHaveLength(7);
    });
  });
});
