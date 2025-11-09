/**
 * ADF Validator Tests
 *
 * TDD approach - these tests define expected validation behavior for ADF documents.
 * Ensures generated content is valid before sending to Confluence API.
 */

import { ADFValidator } from './adf.validator';
import { ADFBuilder } from './adf.builder';
import type { ADFDoc } from './types';

describe('ADFValidator', () => {
  let validator: ADFValidator;

  beforeEach(() => {
    validator = new ADFValidator();
  });

  describe('Valid Documents', () => {
    it('should validate empty document', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate simple document', () => {
      const doc = new ADFBuilder().paragraph('Hello, world!').build();

      const result = validator.validate(doc);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate complex document', () => {
      const doc = new ADFBuilder()
        .heading(1, 'Title')
        .paragraph('Introduction')
        .panel('info', b => b.paragraph('Note'))
        .table(t => {
          t.row(r => {
            r.header('H1');
            r.header('H2');
          });
          t.row(r => {
            r.cell('C1');
            r.cell('C2');
          });
        })
        .bulletList(l => {
          l.item('Item 1');
          l.item('Item 2');
        })
        .codeBlock('typescript', 'const x = 42;')
        .build();

      const result = validator.validate(doc);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe('Document Structure Validation', () => {
    it('should reject document without version', () => {
      const doc = {
        type: 'doc',
        content: [],
      } as any;

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].message).toContain('version');
    });

    it('should reject document with wrong version', () => {
      const doc = {
        version: 2,
        type: 'doc',
        content: [],
      } as any;

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('version');
      expect(result.errors[0].expected).toBe('1');
    });

    it('should reject document without type', () => {
      const doc = {
        version: 1,
        content: [],
      } as any;

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('type');
    });

    it('should reject document with wrong type', () => {
      const doc = {
        version: 1,
        type: 'paragraph',
        content: [],
      } as any;

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].expected).toBe('doc');
    });

    it('should reject document without content array', () => {
      const doc = {
        version: 1,
        type: 'doc',
      } as any;

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('content');
    });
  });

  describe('Heading Validation', () => {
    it('should reject heading without level', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'heading',
            attrs: {} as any,
            content: [{ type: 'text', text: 'Title' }],
          },
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].path).toBe('content[0]');
      expect(result.errors[0].message).toContain('level');
    });

    it('should reject heading with invalid level', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'heading',
            attrs: { level: 7 as any },
            content: [{ type: 'text', text: 'Title' }],
          },
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('level');
      expect(result.errors[0].message).toContain('1-6');
    });

    it('should reject heading with level 0', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'heading',
            attrs: { level: 0 as any },
            content: [{ type: 'text', text: 'Title' }],
          },
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
    });
  });

  describe('Panel Validation', () => {
    it('should reject panel without panelType', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'panel',
            attrs: {} as any,
            content: [],
          },
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('panelType');
    });

    it('should reject panel with invalid type', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'panel',
            attrs: { panelType: 'invalid' as any },
            content: [],
          },
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('panelType');
    });

    it('should accept all valid panel types', () => {
      const types: Array<'info' | 'note' | 'warning' | 'success' | 'error'> = [
        'info',
        'note',
        'warning',
        'success',
        'error',
      ];

      types.forEach(panelType => {
        const doc: ADFDoc = {
          version: 1,
          type: 'doc',
          content: [
            {
              type: 'panel',
              attrs: { panelType },
              content: [],
            },
          ],
        };

        const result = validator.validate(doc);
        expect(result.valid).toBe(true);
      });
    });
  });

  describe('Status Validation', () => {
    it('should reject status without localId', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              {
                type: 'status',
                attrs: {
                  text: 'Status',
                  color: 'blue',
                } as any,
              },
            ],
          },
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('localId');
    });

    it('should reject status with invalid color', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              {
                type: 'status',
                attrs: {
                  text: 'Status',
                  color: 'orange' as any,
                  localId: 'status-1',
                },
              },
            ],
          },
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('color');
    });

    it('should detect duplicate localId values', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              {
                type: 'status',
                attrs: {
                  text: 'Status 1',
                  color: 'blue',
                  localId: 'duplicate-id',
                },
              },
              {
                type: 'status',
                attrs: {
                  text: 'Status 2',
                  color: 'green',
                  localId: 'duplicate-id',
                },
              },
            ],
          },
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('duplicate');
      expect(result.errors[0].message).toContain('localId');
    });
  });

  describe('Table Validation', () => {
    it('should validate table structure', () => {
      const doc = new ADFBuilder()
        .table(t => {
          t.row(r => r.header('H1'));
          t.row(r => r.cell('C1'));
        })
        .build();

      const result = validator.validate(doc);

      expect(result.valid).toBe(true);
    });

    it('should reject table without attrs', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'table',
            content: [],
          } as any,
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('attrs');
    });
  });

  describe('Node Hierarchy Validation', () => {
    it('should reject inline nodes at document level', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'text',
            text: 'Invalid',
          } as any,
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('block node');
    });

    it('should reject block nodes inside paragraph', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              {
                type: 'heading',
                attrs: { level: 1 },
                content: [],
              } as any,
            ],
          },
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('inline node');
    });
  });

  describe('Content Validation', () => {
    it('should reject paragraph without content array', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'paragraph',
          } as any,
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('content');
    });

    it('should reject text node without text property', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
              } as any,
            ],
          },
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('text');
    });
  });

  describe('Error Reporting', () => {
    it('should provide clear error paths', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: 'OK',
              },
            ],
          },
          {
            type: 'heading',
            attrs: { level: 10 as any },
            content: [],
          },
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors[0].path).toBe('content[1]');
    });

    it('should report multiple errors', () => {
      const doc: ADFDoc = {
        version: 2 as any,
        type: 'doc',
        content: [
          {
            type: 'heading',
            attrs: { level: 7 as any },
            content: [],
          },
          {
            type: 'panel',
            attrs: { panelType: 'invalid' as any },
            content: [],
          },
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(1);
    });

    it('should provide actionable error messages', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'heading',
            attrs: { level: 7 as any },
            content: [],
          },
        ],
      };

      const result = validator.validate(doc);

      expect(result.errors[0].message).toBeTruthy();
      expect(result.errors[0].expected).toBeTruthy();
      expect(result.errors[0].received).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('should validate large document quickly', () => {
      // Build a large document
      const builder = new ADFBuilder();
      for (let i = 0; i < 100; i++) {
        builder.paragraph(`Paragraph ${i}`);
      }
      const doc = builder.build();

      const start = Date.now();
      const result = validator.validate(doc);
      const duration = Date.now() - start;

      expect(result.valid).toBe(true);
      expect(duration).toBeLessThan(50); // Should be under 50ms
    });
  });

  describe('Edge Cases', () => {
    it('should handle null values gracefully', () => {
      const result = validator.validate(null as any);

      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('null');
    });

    it('should handle undefined values gracefully', () => {
      const result = validator.validate(undefined as any);

      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('undefined');
    });

    it('should handle empty objects', () => {
      const result = validator.validate({} as any);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('getErrors method', () => {
    it('should return errors from last validation', () => {
      const doc: ADFDoc = {
        version: 2 as any,
        type: 'doc',
        content: [],
      };

      validator.validate(doc);
      const errors = validator.getErrors();

      expect(errors).toHaveLength(1);
      expect(errors[0].message).toContain('version');
    });

    it('should return empty array after successful validation', () => {
      const doc = new ADFBuilder().paragraph('Test').build();

      validator.validate(doc);
      const errors = validator.getErrors();

      expect(errors).toHaveLength(0);
    });
  });

  describe('Page Properties Validation (US2)', () => {
    it('T026: should accept valid page properties extension', () => {
      const doc = new ADFBuilder()
        .pageProperties({
          Status: 'Approved',
          Owner: 'Jane Smith',
          Priority: 'High',
        })
        .build();

      const result = validator.validate(doc);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('T027: should reject invalid extensionKey', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'extension',
            attrs: {
              extensionType: 'com.atlassian.confluence.macro.core',
              extensionKey: 'invalid-key', // Wrong key
              parameters: {
                macroParams: {},
                macroMetadata: {
                  macroId: { value: 'test-id' },
                  schemaVersion: { value: '1' },
                  title: 'Page Properties',
                },
              },
              layout: 'default',
              localId: 'test-local-id',
            },
            content: [
              {
                type: 'table',
                attrs: {
                  isNumberColumnEnabled: false,
                  layout: 'default',
                },
                content: [],
              },
            ],
          } as any,
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0].message).toContain('extensionKey');
    });

    it('T028: should reject empty property names', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'extension',
            attrs: {
              extensionType: 'com.atlassian.confluence.macro.core',
              extensionKey: 'details',
              parameters: {
                macroParams: {},
                macroMetadata: {
                  macroId: { value: 'test-id' },
                  schemaVersion: { value: '1' },
                  title: 'Page Properties',
                },
              },
              layout: 'default',
              localId: 'test-local-id',
            },
            content: [
              {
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
                            content: [{ type: 'text', text: '' }], // Empty property name
                          },
                        ],
                      },
                      {
                        type: 'tableCell',
                        content: [
                          {
                            type: 'paragraph',
                            content: [{ type: 'text', text: 'Value' }],
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          } as any,
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0].message).toContain('property name');
    });

    it('T029: should reject rows without 2 cells', () => {
      const doc: ADFDoc = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'extension',
            attrs: {
              extensionType: 'com.atlassian.confluence.macro.core',
              extensionKey: 'details',
              parameters: {
                macroParams: {},
                macroMetadata: {
                  macroId: { value: 'test-id' },
                  schemaVersion: { value: '1' },
                  title: 'Page Properties',
                },
              },
              layout: 'default',
              localId: 'test-local-id',
            },
            content: [
              {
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
                            content: [{ type: 'text', text: 'Status' }],
                          },
                        ],
                      },
                      // Missing second cell
                    ],
                  },
                ],
              },
            ],
          } as any,
        ],
      };

      const result = validator.validate(doc);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0].message).toContain('2 cells');
    });
  });
});
