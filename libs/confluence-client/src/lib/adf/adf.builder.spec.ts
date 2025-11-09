/**
 * ADF Builder Tests
 *
 * TDD approach - these tests define the expected fluent builder API
 * for constructing ADF documents programmatically.
 */

import { ADFBuilder } from './adf.builder';
import type { ADFParagraph, ADFHeading, ADFTable, ADFPanel } from './types';

describe('ADFBuilder', () => {
  describe('Document Initialization', () => {
    it('should create empty document', () => {
      const builder = new ADFBuilder();
      const doc = builder.build();

      expect(doc.version).toBe(1);
      expect(doc.type).toBe('doc');
      expect(doc.content).toEqual([]);
    });

    it('should support method chaining', () => {
      const builder = new ADFBuilder();
      const result = builder.paragraph('Test');

      expect(result).toBeInstanceOf(ADFBuilder);
    });
  });

  describe('Paragraphs', () => {
    it('should add simple paragraph with text', () => {
      const doc = new ADFBuilder().paragraph('Hello, world!').build();

      expect(doc.content).toHaveLength(1);
      expect(doc.content[0].type).toBe('paragraph');
      const para = doc.content[0] as ADFParagraph;
      expect(para.content[0].type).toBe('text');
      expect(para.content[0].text).toBe('Hello, world!');
    });

    it('should add empty paragraph', () => {
      const doc = new ADFBuilder().paragraph().build();

      expect(doc.content).toHaveLength(1);
      const para = doc.content[0] as ADFParagraph;
      expect(para.content).toEqual([]);
    });

    it('should add multiple paragraphs', () => {
      const doc = new ADFBuilder()
        .paragraph('First paragraph')
        .paragraph('Second paragraph')
        .build();

      expect(doc.content).toHaveLength(2);
      const para1 = doc.content[0] as ADFParagraph;
      const para2 = doc.content[1] as ADFParagraph;
      expect(para1.content[0].text).toBe('First paragraph');
      expect(para2.content[0].text).toBe('Second paragraph');
    });
  });

  describe('Headings', () => {
    it('should add heading level 1', () => {
      const doc = new ADFBuilder().heading(1, 'Main Title').build();

      expect(doc.content).toHaveLength(1);
      const heading = doc.content[0] as ADFHeading;
      expect(heading.type).toBe('heading');
      expect(heading.attrs.level).toBe(1);
      expect(heading.content[0].text).toBe('Main Title');
    });

    it('should add headings at all levels', () => {
      const doc = new ADFBuilder()
        .heading(1, 'H1')
        .heading(2, 'H2')
        .heading(3, 'H3')
        .heading(4, 'H4')
        .heading(5, 'H5')
        .heading(6, 'H6')
        .build();

      expect(doc.content).toHaveLength(6);
      for (let i = 0; i < 6; i++) {
        const heading = doc.content[i] as ADFHeading;
        expect(heading.attrs.level).toBe(i + 1);
        expect(heading.content[0].text).toBe(`H${i + 1}`);
      }
    });

    it('should throw error for invalid heading level', () => {
      const builder = new ADFBuilder();

      expect(() => builder.heading(0 as any, 'Invalid')).toThrow();
      expect(() => builder.heading(7 as any, 'Invalid')).toThrow();
    });
  });

  describe('Text Formatting', () => {
    it('should add bold text', () => {
      const doc = new ADFBuilder().paragraph(b => b.bold('Bold text')).build();

      const para = doc.content[0] as ADFParagraph;
      expect(para.content[0].text).toBe('Bold text');
      expect(para.content[0].marks).toHaveLength(1);
      expect(para.content[0].marks![0].type).toBe('strong');
    });

    it('should add italic text', () => {
      const doc = new ADFBuilder()
        .paragraph(b => b.italic('Italic text'))
        .build();

      const para = doc.content[0] as ADFParagraph;
      expect(para.content[0].marks![0].type).toBe('em');
    });

    it('should add inline code', () => {
      const doc = new ADFBuilder().paragraph(b => b.code('code()')).build();

      const para = doc.content[0] as ADFParagraph;
      expect(para.content[0].marks![0].type).toBe('code');
    });

    it('should combine multiple formatting marks', () => {
      const doc = new ADFBuilder()
        .paragraph(b =>
          b.text('Bold and italic', [{ type: 'strong' }, { type: 'em' }])
        )
        .build();

      const para = doc.content[0] as ADFParagraph;
      expect(para.content[0].marks).toHaveLength(2);
    });

    it('should add link', () => {
      const doc = new ADFBuilder()
        .paragraph(b => b.link('Click here', 'https://example.com'))
        .build();

      const para = doc.content[0] as ADFParagraph;
      expect(para.content[0].text).toBe('Click here');
      expect(para.content[0].marks![0].type).toBe('link');
      expect((para.content[0].marks![0] as any).attrs.href).toBe(
        'https://example.com'
      );
    });

    it('should add colored text', () => {
      const doc = new ADFBuilder()
        .paragraph(b => b.color('Red text', '#ff5630'))
        .build();

      const para = doc.content[0] as ADFParagraph;
      expect(para.content[0].marks![0].type).toBe('textColor');
      expect((para.content[0].marks![0] as any).attrs.color).toBe('#ff5630');
    });

    it('should mix plain and formatted text in paragraph', () => {
      const doc = new ADFBuilder()
        .paragraph(b => {
          b.text('Normal text ');
          b.bold('bold text');
          b.text(' more normal');
        })
        .build();

      const para = doc.content[0] as ADFParagraph;
      expect(para.content).toHaveLength(3);
      expect(para.content[0].text).toBe('Normal text ');
      expect(para.content[1].text).toBe('bold text');
      expect(para.content[2].text).toBe(' more normal');
    });
  });

  describe('Code Blocks', () => {
    it('should add code block with language', () => {
      const doc = new ADFBuilder()
        .codeBlock('typescript', 'const x = 42;')
        .build();

      expect(doc.content).toHaveLength(1);
      expect(doc.content[0].type).toBe('codeBlock');
      expect((doc.content[0] as any).attrs.language).toBe('typescript');
      expect((doc.content[0] as any).content[0].text).toBe('const x = 42;');
    });

    it('should add code block without language', () => {
      const doc = new ADFBuilder().codeBlock('plain text').build();

      expect((doc.content[0] as any).attrs.language).toBeUndefined();
    });

    it('should handle multi-line code', () => {
      const code = 'function hello() {\n  console.log("Hello");\n}';
      const doc = new ADFBuilder().codeBlock('javascript', code).build();

      expect((doc.content[0] as any).content[0].text).toBe(code);
    });
  });

  describe('Panels', () => {
    it('should add info panel', () => {
      const doc = new ADFBuilder()
        .panel('info', b => b.paragraph('Information'))
        .build();

      const panel = doc.content[0] as ADFPanel;
      expect(panel.type).toBe('panel');
      expect(panel.attrs.panelType).toBe('info');
      expect(panel.content[0].type).toBe('paragraph');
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
        const doc = new ADFBuilder()
          .panel(panelType, b => b.paragraph('Content'))
          .build();

        const panel = doc.content[0] as ADFPanel;
        expect(panel.attrs.panelType).toBe(panelType);
      });
    });

    it('should support multiple paragraphs in panel', () => {
      const doc = new ADFBuilder()
        .panel('info', b => {
          b.paragraph('First paragraph');
          b.paragraph('Second paragraph');
        })
        .build();

      const panel = doc.content[0] as ADFPanel;
      expect(panel.content).toHaveLength(2);
    });
  });

  describe('Tables', () => {
    it('should create simple table with header and row', () => {
      const doc = new ADFBuilder()
        .table(t => {
          t.row(r => {
            r.header('Column 1');
            r.header('Column 2');
          });
          t.row(r => {
            r.cell('Value 1');
            r.cell('Value 2');
          });
        })
        .build();

      const table = doc.content[0] as ADFTable;
      expect(table.type).toBe('table');
      expect(table.content).toHaveLength(2);
      expect(table.content[0].content[0].type).toBe('tableHeader');
      expect(table.content[1].content[0].type).toBe('tableCell');
    });

    it('should support cell background colors', () => {
      const doc = new ADFBuilder()
        .table(t => {
          t.row(r => {
            r.cell('Colored', { background: '#deebff' });
          });
        })
        .build();

      const table = doc.content[0] as ADFTable;
      const cell = table.content[0].content[0];
      expect(cell.attrs?.background).toBe('#deebff');
    });

    it('should support column widths', () => {
      const doc = new ADFBuilder()
        .table(t => {
          t.row(r => {
            r.header('Name', { colwidth: [320] });
            r.cell('Value', { colwidth: [640] });
          });
        })
        .build();

      const table = doc.content[0] as ADFTable;
      const headerCell = table.content[0].content[0];
      const dataCell = table.content[0].content[1];
      expect(headerCell.attrs?.colwidth).toEqual([320]);
      expect(dataCell.attrs?.colwidth).toEqual([640]);
    });

    it('should support both background color and column width', () => {
      const doc = new ADFBuilder()
        .table(t => {
          t.row(r => {
            r.header('Title', { background: '#deebff', colwidth: [320] });
            r.cell('Content', { background: '#e3fcef', colwidth: [640] });
          });
        })
        .build();

      const table = doc.content[0] as ADFTable;
      const headerCell = table.content[0].content[0];
      const dataCell = table.content[0].content[1];

      expect(headerCell.attrs?.background).toBe('#deebff');
      expect(headerCell.attrs?.colwidth).toEqual([320]);
      expect(dataCell.attrs?.background).toBe('#e3fcef');
      expect(dataCell.attrs?.colwidth).toEqual([640]);
    });

    it('should enable numbered rows', () => {
      const doc = new ADFBuilder()
        .table(
          t => {
            t.row(r => r.header('Header'));
          },
          { numbered: true }
        )
        .build();

      const table = doc.content[0] as ADFTable;
      expect(table.attrs.isNumberColumnEnabled).toBe(true);
    });
  });

  describe('Lists', () => {
    it('should create bullet list', () => {
      const doc = new ADFBuilder()
        .bulletList(l => {
          l.item('First item');
          l.item('Second item');
          l.item('Third item');
        })
        .build();

      expect(doc.content).toHaveLength(1);
      expect(doc.content[0].type).toBe('bulletList');
      expect((doc.content[0] as any).content).toHaveLength(3);
    });

    it('should create ordered list', () => {
      const doc = new ADFBuilder()
        .orderedList(l => {
          l.item('Step 1');
          l.item('Step 2');
        })
        .build();

      expect(doc.content[0].type).toBe('orderedList');
      expect((doc.content[0] as any).content).toHaveLength(2);
    });

    it('should create nested lists', () => {
      const doc = new ADFBuilder()
        .bulletList(l => {
          l.item(b => {
            b.paragraph('Parent item');
            b.bulletList(nested => {
              nested.item('Child item 1');
              nested.item('Child item 2');
            });
          });
        })
        .build();

      const list = doc.content[0] as any;
      const listItem = list.content[0];
      expect(listItem.content).toHaveLength(2); // paragraph + nested list
      expect(listItem.content[1].type).toBe('bulletList');
    });
  });

  describe('Status Labels', () => {
    it('should add status to paragraph', () => {
      const doc = new ADFBuilder()
        .paragraph(b => {
          b.status('In Progress', 'blue');
        })
        .build();

      const para = doc.content[0] as ADFParagraph;
      expect(para.content[0].type).toBe('status');
      expect((para.content[0] as any).attrs.text).toBe('In Progress');
      expect((para.content[0] as any).attrs.color).toBe('blue');
      expect((para.content[0] as any).attrs.localId).toBeDefined();
    });

    it('should generate unique localId for each status', () => {
      const doc = new ADFBuilder()
        .paragraph(b => {
          b.status('Status 1', 'blue');
          b.status('Status 2', 'green');
        })
        .build();

      const para = doc.content[0] as ADFParagraph;
      const status1 = para.content[0] as any;
      const status2 = para.content[1] as any;
      expect(status1.attrs.localId).not.toBe(status2.attrs.localId);
    });
  });

  describe('Other Elements', () => {
    it('should add blockquote', () => {
      const doc = new ADFBuilder()
        .blockquote(b => {
          b.paragraph('This is a quote.');
        })
        .build();

      expect(doc.content[0].type).toBe('blockquote');
    });

    it('should add horizontal rule', () => {
      const doc = new ADFBuilder().rule().build();

      expect(doc.content[0].type).toBe('rule');
    });

    it('should add expand section', () => {
      const doc = new ADFBuilder()
        .expand('Click to expand', b => {
          b.paragraph('Hidden content');
        })
        .build();

      expect(doc.content[0].type).toBe('expand');
      expect((doc.content[0] as any).attrs.title).toBe('Click to expand');
    });

    it('should add hard break in paragraph', () => {
      const doc = new ADFBuilder()
        .paragraph(b => {
          b.text('Line 1');
          b.hardBreak();
          b.text('Line 2');
        })
        .build();

      const para = doc.content[0] as ADFParagraph;
      expect(para.content).toHaveLength(3);
      expect(para.content[1].type).toBe('hardBreak');
    });
  });

  describe('Complex Documents', () => {
    it('should build complex document with multiple elements', () => {
      const doc = new ADFBuilder()
        .heading(1, 'Document Title')
        .paragraph('Introduction paragraph')
        .panel('info', b => {
          b.paragraph(p => {
            p.text('Important: ');
            p.bold('Read carefully');
          });
        })
        .heading(2, 'Section 1')
        .bulletList(l => {
          l.item('Point 1');
          l.item('Point 2');
        })
        .codeBlock('typescript', 'const example = true;')
        .table(t => {
          t.row(r => {
            r.header('Column 1');
            r.header('Column 2');
          });
          t.row(r => {
            r.cell('Data 1');
            r.cell('Data 2');
          });
        })
        .build();

      expect(doc.content).toHaveLength(7);
      expect(doc.content[0].type).toBe('heading');
      expect(doc.content[1].type).toBe('paragraph');
      expect(doc.content[2].type).toBe('panel');
      expect(doc.content[3].type).toBe('heading');
      expect(doc.content[4].type).toBe('bulletList');
      expect(doc.content[5].type).toBe('codeBlock');
      expect(doc.content[6].type).toBe('table');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty content gracefully', () => {
      const doc = new ADFBuilder()
        .paragraph()
        .bulletList(_l => {
          /* no items */
        })
        .table(_t => {
          /* no rows */
        })
        .build();

      expect(doc.content).toHaveLength(3);
    });

    it('should handle special characters in text', () => {
      const doc = new ADFBuilder()
        .paragraph('Text with <special> & "quotes" and \\backslashes\\')
        .build();

      const para = doc.content[0] as ADFParagraph;
      expect(para.content[0].text).toBe(
        'Text with <special> & "quotes" and \\backslashes\\'
      );
    });

    it('should handle Unicode characters', () => {
      const doc = new ADFBuilder()
        .paragraph('Hello 世界 🚀 Здравствуй')
        .build();

      const para = doc.content[0] as ADFParagraph;
      expect(para.content[0].text).toBe('Hello 世界 🚀 Здравствуй');
    });
  });

  describe('Decision Component', () => {
    it('should add decision list with decided item', () => {
      const doc = new ADFBuilder()
        .decision('Use microservices architecture')
        .build();

      expect(doc.content).toHaveLength(1);
      expect(doc.content[0].type).toBe('decisionList');

      const decisionList = doc.content[0] as any;
      expect(decisionList.attrs.localId).toBeDefined();
      expect(decisionList.content).toHaveLength(1);

      const decisionItem = decisionList.content[0];
      expect(decisionItem.type).toBe('decisionItem');
      expect(decisionItem.attrs.state).toBe('DECIDED');
      expect(decisionItem.attrs.localId).toBeDefined();
      expect(decisionItem.content).toHaveLength(1);
      expect(decisionItem.content[0].type).toBe('text');
      expect(decisionItem.content[0].text).toBe(
        'Use microservices architecture'
      );
      expect(decisionItem.content[0].marks).toEqual([{ type: 'strong' }]);
    });

    it('should support different decision states', () => {
      const doc = new ADFBuilder()
        .decision('In progress decision', 'IN_PROGRESS')
        .decision('Rejected decision', 'REJECTED')
        .build();

      const list1 = doc.content[0] as any;
      const list2 = doc.content[1] as any;

      expect(list1.content[0].attrs.state).toBe('IN_PROGRESS');
      expect(list2.content[0].attrs.state).toBe('REJECTED');
    });

    it('should add multiple decisions with unique IDs', () => {
      const doc = new ADFBuilder()
        .decision('First decision')
        .decision('Second decision')
        .build();

      expect(doc.content).toHaveLength(2);

      const list1 = doc.content[0] as any;
      const list2 = doc.content[1] as any;

      // Each list and item should have unique localIds
      expect(list1.attrs.localId).not.toBe(list2.attrs.localId);
      expect(list1.content[0].attrs.localId).not.toBe(
        list2.content[0].attrs.localId
      );

      // Check decision text
      expect(list1.content[0].content[0].text).toBe('First decision');
      expect(list2.content[0].content[0].text).toBe('Second decision');
    });

    it('should integrate decision with other content', () => {
      const doc = new ADFBuilder()
        .heading(2, 'Decision')
        .decision('Use GraphQL API')
        .paragraph('This decision was made after careful consideration.')
        .build();

      expect(doc.content).toHaveLength(3);
      expect(doc.content[0].type).toBe('heading');
      expect(doc.content[1].type).toBe('decisionList');
      expect(doc.content[2].type).toBe('paragraph');
    });
  });

  describe('Page Properties', () => {
    it('should generate valid extension node', () => {
      const doc = new ADFBuilder()
        .pageProperties({
          Status: 'Approved',
          Owner: 'Jane Smith',
          Priority: 'High',
        })
        .build();

      expect(doc.content).toHaveLength(1);
      const extension = doc.content[0];

      expect(extension.type).toBe('extension');
      expect(extension.attrs.extensionKey).toBe('details');
      expect(extension.attrs.extensionType).toBe(
        'com.atlassian.confluence.macro.core'
      );
      expect(extension.attrs.layout).toBe('default');
      expect(extension.attrs.localId).toBeDefined();
      expect(extension.attrs.parameters.macroMetadata.title).toBe(
        'Page Properties'
      );
      expect(extension.attrs.parameters.macroMetadata.schemaVersion.value).toBe(
        '1'
      );
      expect(
        extension.attrs.parameters.macroMetadata.macroId.value
      ).toBeDefined();
    });

    it('should create table with correct structure', () => {
      const doc = new ADFBuilder()
        .pageProperties({
          Status: 'Approved',
          Owner: 'Jane Smith',
        })
        .build();

      const extension = doc.content[0];
      expect(extension.content).toHaveLength(1);

      const table = extension.content[0];
      expect(table.type).toBe('table');
      expect(table.content).toHaveLength(2); // 2 properties = 2 rows

      // First row: Status
      const row1 = table.content[0];
      expect(row1.type).toBe('tableRow');
      expect(row1.content).toHaveLength(2); // header + cell

      const header1 = row1.content[0];
      expect(header1.type).toBe('tableHeader');
      expect(header1.content[0].content[0].text).toBe('Status');

      const cell1 = row1.content[1];
      expect(cell1.type).toBe('tableCell');
      expect(cell1.content[0].content[0].text).toBe('Approved');

      // Second row: Owner
      const row2 = table.content[1];
      const header2 = row2.content[0];
      expect(header2.content[0].content[0].text).toBe('Owner');
      const cell2 = row2.content[1];
      expect(cell2.content[0].content[0].text).toBe('Jane Smith');
    });

    it('should handle null values as empty cells', () => {
      const doc = new ADFBuilder()
        .pageProperties({
          Status: 'Draft',
          Decision: null,
        })
        .build();

      const table = doc.content[0].content[0];
      const row2 = table.content[1]; // Decision row

      const cell = row2.content[1];
      expect(cell.type).toBe('tableCell');
      expect(cell.content[0].type).toBe('paragraph');
      expect(cell.content[0].content).toEqual([]); // Empty paragraph for null
    });

    it('should preserve property order', () => {
      const doc = new ADFBuilder()
        .pageProperties({
          Title: 'My ADR',
          Status: 'Approved',
          Owner: 'Jane',
          Priority: 'High',
        })
        .build();

      const table = doc.content[0].content[0];
      expect(table.content).toHaveLength(4);

      expect(table.content[0].content[0].content[0].content[0].text).toBe(
        'Title'
      );
      expect(table.content[1].content[0].content[0].content[0].text).toBe(
        'Status'
      );
      expect(table.content[2].content[0].content[0].content[0].text).toBe(
        'Owner'
      );
      expect(table.content[3].content[0].content[0].content[0].text).toBe(
        'Priority'
      );
    });

    it('T044: should handle long property values (>100 chars)', () => {
      const longValue = 'A'.repeat(150); // 150 character string
      const doc = new ADFBuilder()
        .pageProperties({
          'Long Property': longValue,
        })
        .build();

      const extension = doc.content[0];
      const table = extension.content[0];
      const row = table.content[0];
      const valueCell = row.content[1];

      expect(valueCell.content[0].content[0].text).toBe(longValue);
      expect(valueCell.content[0].content[0].text.length).toBe(150);
    });

    it('T045: should handle special characters in property names', () => {
      const doc = new ADFBuilder()
        .pageProperties({
          'Property & Name': 'Value',
          'Property <with> Tags': 'Value',
          'Property "with" Quotes': 'Value',
          "Property 'with' Apostrophes": 'Value',
          'Property / Slash': 'Value',
        })
        .build();

      const extension = doc.content[0];
      const table = extension.content[0];

      expect(table.content).toHaveLength(5);
      expect(table.content[0].content[0].content[0].content[0].text).toBe(
        'Property & Name'
      );
      expect(table.content[1].content[0].content[0].content[0].text).toBe(
        'Property <with> Tags'
      );
      expect(table.content[2].content[0].content[0].content[0].text).toBe(
        'Property "with" Quotes'
      );
      expect(table.content[3].content[0].content[0].content[0].text).toBe(
        "Property 'with' Apostrophes"
      );
      expect(table.content[4].content[0].content[0].content[0].text).toBe(
        'Property / Slash'
      );
    });

    it('T046: should handle empty properties object', () => {
      const doc = new ADFBuilder().pageProperties({}).build();

      const extension = doc.content[0];
      expect(extension.type).toBe('extension');

      const table = extension.content[0];
      expect(table.type).toBe('table');
      expect(table.content).toHaveLength(0); // No rows for empty object
    });
  });
});
