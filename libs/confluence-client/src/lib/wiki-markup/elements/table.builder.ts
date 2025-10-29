/**
 * Table Builder for Confluence Wiki Markup
 */

import type { TableCell, TableRow } from '../types';

/**
 * Builder for creating Confluence wiki markup tables
 *
 * @example
 * ```typescript
 * const table = new TableBuilder()
 *   .headers(['Name', 'Status'])
 *   .row(['John', 'Active'])
 *   .row(['Jane', 'Inactive'])
 *   .build();
 * ```
 */
export class TableBuilder {
  private headerRow: string[] = [];
  private dataRows: string[][] = [];

  /**
   * Set table headers
   *
   * @param headers - Array of header strings
   * @returns This builder instance for chaining
   */
  headers(headers: string[]): this {
    this.headerRow = headers;
    return this;
  }

  /**
   * Add a single row to the table
   *
   * @param row - Array of strings or TableCell objects
   * @returns This builder instance for chaining
   */
  row(row: TableRow): this {
    const processedRow = row.map((cell) => this.processCell(cell));
    this.dataRows.push(processedRow);
    return this;
  }

  /**
   * Add multiple rows to the table
   *
   * @param rows - Array of rows
   * @returns This builder instance for chaining
   */
  rows(rows: TableRow[]): this {
    rows.forEach((row) => this.row(row));
    return this;
  }

  /**
   * Build and return the final table markup
   *
   * @returns Complete table markup string
   */
  build(): string {
    const lines: string[] = [];

    // Add header row
    if (this.headerRow.length > 0) {
      const headerCells = this.headerRow.map((h) => this.escape(h));
      lines.push(`||${headerCells.join('||')}||`);
    }

    // Add data rows
    this.dataRows.forEach((row) => {
      lines.push(`|${row.join('|')}|`);
    });

    return lines.join('\n') + '\n';
  }

  /**
   * Reset the builder to empty state for reuse
   *
   * @returns This builder instance for chaining
   */
  reset(): this {
    this.headerRow = [];
    this.dataRows = [];
    return this;
  }

  /**
   * Process a table cell (string or TableCell object)
   */
  private processCell(cell: string | TableCell): string {
    if (typeof cell === 'string') {
      return this.escape(cell);
    }

    let result = '';
    if (cell.backgroundColor) {
      result += `{bgcolor:${cell.backgroundColor}}`;
    }
    result += this.escape(cell.content);
    return result;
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
