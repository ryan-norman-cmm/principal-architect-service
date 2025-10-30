/**
 * Table Validator
 */

import type { WikiMarkupValidator } from './validator.interface';
import { ValidationResult } from './validation-result';

export class TableValidator implements WikiMarkupValidator {
  private readonly UNESCAPED_PIPE_PATTERN = /(?<!\\)\|(?!{bgcolor)/;
  private readonly BGCOLOR_PATTERN = /\{bgcolor:(#[0-9A-Fa-f]{6})\}/;

  validate(content: string): ValidationResult {
    const result = new ValidationResult();
    const lines = content.split('\n').filter(line => line.trim());

    if (lines.length === 0) {
      return result;
    }

    let headerColumnCount = 0;

    lines.forEach((line, index) => {
      const isHeader = line.startsWith('||');
      const isRow = line.startsWith('|') && !isHeader;

      if (!isHeader && !isRow) {
        return; // Skip non-table lines
      }

      // Extract cells
      const cells = this.extractCells(line, isHeader);

      // Store header column count
      if (index === 0 && isHeader) {
        headerColumnCount = cells.length;
      }

      // Validate column count consistency
      if (headerColumnCount > 0 && cells.length !== headerColumnCount) {
        result.addError({
          message: `Inconsistent column count on line ${
            index + 1
          }. Expected ${headerColumnCount}, got ${cells.length}`,
          line: index + 1,
          context: line,
        });
      }

      // Validate each cell
      cells.forEach(cell => {
        this.validateCell(cell, result, index + 1);
      });
    });

    return result;
  }

  private extractCells(line: string, isHeader: boolean): string[] {
    const _separator = isHeader ? '||' : '|';
    // Remove leading and trailing separators
    let cleanLine = line;
    if (isHeader) {
      cleanLine = line.replace(/^\|\|/, '').replace(/\|\|$/, '');
      return cleanLine.split('||');
    } else {
      cleanLine = line.replace(/^\|/, '').replace(/\|$/, '');
      // Split by unescaped pipes
      return cleanLine.split(/(?<!\\)\|/);
    }
  }

  private validateCell(
    cell: string,
    result: ValidationResult,
    line: number
  ): void {
    // Check for bgcolor format
    const bgcolorMatch = cell.match(/\{bgcolor:([^}]+)\}/);
    if (bgcolorMatch) {
      const color = bgcolorMatch[1];
      // Validate hex color format
      if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
        result.addError({
          message: `Invalid bgcolor format: ${color}. Expected hex color like #90EE90`,
          line,
          context: cell,
        });
      }
    }

    // Check for unescaped pipes outside of bgcolor
    const cellWithoutBgcolor = cell.replace(/\{bgcolor:[^}]+\}/g, '');
    if (this.UNESCAPED_PIPE_PATTERN.test(cellWithoutBgcolor)) {
      result.addError({
        message: 'Cell contains unescaped pipe. Use \\|',
        line,
        context: cell,
      });
    }
  }
}
