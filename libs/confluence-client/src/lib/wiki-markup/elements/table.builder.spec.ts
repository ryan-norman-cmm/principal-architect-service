import { describe, it, expect, beforeEach } from 'vitest';
import { TableBuilder } from './table.builder';
import type { TableCell, TableRow } from '../types';

describe('TableBuilder', () => {
  let builder: TableBuilder;

  beforeEach(() => {
    builder = new TableBuilder();
  });

  describe('Basic Table', () => {
    it('should create table with headers and rows', () => {
      const result = builder
        .headers(['Name', 'Email', 'Status'])
        .row(['John Doe', 'john@example.com', 'Active'])
        .row(['Jane Smith', 'jane@example.com', 'Inactive'])
        .build();

      expect(result).toBe(
        '||Name||Email||Status||\n' +
          '|John Doe|john@example.com|Active|\n' +
          '|Jane Smith|jane@example.com|Inactive|\n'
      );
    });

    it('should create table with string arrays', () => {
      const headers = ['Col1', 'Col2'];
      const rows = [
        ['A', 'B'],
        ['C', 'D'],
      ];

      const result = builder.headers(headers).rows(rows).build();

      expect(result).toBe('||Col1||Col2||\n|A|B|\n|C|D|\n');
    });
  });

  describe('Table with Cell Objects', () => {
    it('should handle TableCell objects with background colors', () => {
      const row: TableRow = [
        { content: 'Task 1', backgroundColor: '#FFFFCC' },
        { content: 'Complete', backgroundColor: '#90EE90' },
      ];

      const result = builder.headers(['Task', 'Status']).row(row).build();

      expect(result).toBe(
        '||Task||Status||\n' +
          '|{bgcolor:#FFFFCC}Task 1|{bgcolor:#90EE90}Complete|\n'
      );
    });

    it('should handle mixed string and TableCell objects', () => {
      const row: TableRow = [
        'Simple text',
        { content: 'Colored', backgroundColor: '#FFD700' },
      ];

      const result = builder.headers(['Plain', 'Fancy']).row(row).build();

      expect(result).toBe(
        '||Plain||Fancy||\n' + '|Simple text|{bgcolor:#FFD700}Colored|\n'
      );
    });
  });

  describe('Background Colors', () => {
    it('should apply background color to cells', () => {
      const row: TableRow = [
        { content: 'Red', backgroundColor: '#FF0000' },
        { content: 'Green', backgroundColor: '#00FF00' },
        { content: 'Blue', backgroundColor: '#0000FF' },
      ];

      const result = builder.headers(['R', 'G', 'B']).row(row).build();

      expect(result).toBe(
        '||R||G||B||\n' +
          '|{bgcolor:#FF0000}Red|{bgcolor:#00FF00}Green|{bgcolor:#0000FF}Blue|\n'
      );
    });

    it('should support common color presets', () => {
      const row: TableRow = [
        { content: 'Success', backgroundColor: '#90EE90' }, // Light green
        { content: 'Warning', backgroundColor: '#FFD700' }, // Gold
        { content: 'Error', backgroundColor: '#FFCCCC' }, // Light red
      ];

      const result = builder.headers(['Type', '', '']).row(row).build();

      expect(result).toContain('{bgcolor:#90EE90}Success');
      expect(result).toContain('{bgcolor:#FFD700}Warning');
      expect(result).toContain('{bgcolor:#FFCCCC}Error');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty cells', () => {
      const result = builder.headers(['A', 'B']).row(['', '']).build();

      expect(result).toBe('||A||B||\n|||\n');
    });

    it('should escape special characters in cells', () => {
      const result = builder
        .headers(['Name', 'Value'])
        .row(['test {value}', 'data |pipe|'])
        .build();

      expect(result).toBe(
        '||Name||Value||\n' + '|test \\{value\\}|data \\|pipe\\||\n'
      );
    });

    it('should handle table with only headers', () => {
      const result = builder.headers(['Col1', 'Col2', 'Col3']).build();

      expect(result).toBe('||Col1||Col2||Col3||\n');
    });

    it('should handle multiple rows added via rows() method', () => {
      const rows = [
        ['A1', 'A2'],
        ['B1', 'B2'],
        ['C1', 'C2'],
      ];

      const result = builder.headers(['H1', 'H2']).rows(rows).build();

      expect(result).toBe(
        '||H1||H2||\n' + '|A1|A2|\n' + '|B1|B2|\n' + '|C1|C2|\n'
      );
    });
  });

  describe('Method Chaining', () => {
    it('should support fluent API', () => {
      const result = builder
        .headers(['Name', 'Status'])
        .row(['John', 'Active'])
        .row(['Jane', 'Inactive'])
        .build();

      expect(result).toBeTruthy();
      expect(result).toContain('||Name||Status||');
    });

    it('should return builder instance from each method', () => {
      expect(builder.headers(['A'])).toBe(builder);
      expect(builder.row(['B'])).toBe(builder);
      expect(builder.rows([['C']])).toBe(builder);
    });
  });

  describe('Complex Tables', () => {
    it('should create evaluation criteria table with colors', () => {
      const headers = ['Requirement', 'Status', 'Owner', 'Priority'];
      const rows: TableRow[] = [
        [
          { content: 'Support OAuth2', backgroundColor: '#FFFFCC' },
          { content: 'Complete', backgroundColor: '#90EE90' },
          'John Doe',
          { content: 'High', backgroundColor: '#FFD700' },
        ],
        [
          { content: 'FHIR Validation', backgroundColor: '#FFFFCC' },
          { content: 'In Progress', backgroundColor: '#87CEEB' },
          'Jane Smith',
          { content: 'High', backgroundColor: '#FFD700' },
        ],
      ];

      const result = builder.headers(headers).rows(rows).build();

      expect(result).toContain('||Requirement||Status||Owner||Priority||');
      expect(result).toContain('{bgcolor:#FFFFCC}Support OAuth2');
      expect(result).toContain('{bgcolor:#90EE90}Complete');
      expect(result).toContain('{bgcolor:#FFD700}High');
    });

    it('should create status tracking table', () => {
      const result = builder
        .headers(['Component', 'Status', 'Notes'])
        .row([
          'Authentication',
          { content: '✓ Ready', backgroundColor: '#90EE90' },
          'OAuth2 configured',
        ])
        .row([
          'FHIR Server',
          { content: '⟳ Testing', backgroundColor: '#87CEEB' },
          'Validating profiles',
        ])
        .row([
          'Database',
          { content: '✗ Issues', backgroundColor: '#FFCCCC' },
          'Connection pooling needed',
        ])
        .build();

      expect(result).toContain('||Component||Status||Notes||');
      expect(result).toContain('{bgcolor:#90EE90}✓ Ready');
      expect(result).toContain('{bgcolor:#87CEEB}⟳ Testing');
      expect(result).toContain('{bgcolor:#FFCCCC}✗ Issues');
    });
  });

  describe('Reset', () => {
    it('should clear table and allow reuse', () => {
      builder.headers(['A']).row(['B']);
      const first = builder.build();

      builder.reset();
      builder.headers(['C']).row(['D']);
      const second = builder.build();

      expect(first).toBe('||A||\n|B|\n');
      expect(second).toBe('||C||\n|D|\n');
    });
  });
});
