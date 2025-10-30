import { describe, it, expect, beforeEach } from 'vitest';
import { HeadingValidator } from './heading.validator';
import { TableValidator } from './table.validator';
import { LinkValidator } from './link.validator';
import { MacroValidator } from './macro.validator';
import { ValidationResult } from './validation-result';

describe('ValidationResult', () => {
  let result: ValidationResult;

  beforeEach(() => {
    result = new ValidationResult();
  });

  it('should be valid when no errors', () => {
    expect(result.isValid).toBe(true);
  });

  it('should be invalid when errors exist', () => {
    result.addError({ message: 'Test error' });
    expect(result.isValid).toBe(false);
  });

  it('should return all errors', () => {
    result.addError({ message: 'Error 1' });
    result.addError({ message: 'Error 2' });

    const errors = result.getErrors();
    expect(errors).toHaveLength(2);
    expect(errors[0].message).toBe('Error 1');
  });

  it('should merge validation results', () => {
    result.addError({ message: 'Error 1' });

    const other = new ValidationResult();
    other.addError({ message: 'Error 2' });

    result.merge(other);
    expect(result.getErrors()).toHaveLength(2);
  });

  it('should get error messages as strings', () => {
    result.addError({ message: 'Error 1' });
    result.addError({ message: 'Error 2' });

    const messages = result.getErrorMessages();
    expect(messages).toEqual(['Error 1', 'Error 2']);
  });
});

describe('HeadingValidator', () => {
  let validator: HeadingValidator;

  beforeEach(() => {
    validator = new HeadingValidator();
  });

  describe('Valid Headings', () => {
    it('should validate h1 heading', () => {
      const result = validator.validate('h1. Title');
      expect(result.isValid).toBe(true);
    });

    it('should validate all heading levels', () => {
      const headings = [
        'h1. Title',
        'h2. Section',
        'h3. Subsection',
        'h4. Level 4',
        'h5. Level 5',
        'h6. Level 6',
      ];

      headings.forEach(heading => {
        const result = validator.validate(heading);
        expect(result.isValid).toBe(true);
      });
    });

    it('should validate headings with special characters', () => {
      const result = validator.validate('h1. Title with \\{braces\\}');
      expect(result.isValid).toBe(true);
    });
  });

  describe('Invalid Headings', () => {
    it('should reject invalid heading level', () => {
      const result = validator.validate('h7. Invalid');
      expect(result.isValid).toBe(false);
      expect(result.getErrorMessages()[0]).toContain('Invalid heading level');
    });

    it('should reject heading without dot separator', () => {
      const result = validator.validate('h1 Missing Dot');
      expect(result.isValid).toBe(false);
    });

    it('should reject unescaped special characters', () => {
      const result = validator.validate('h1. Title with {braces}');
      expect(result.isValid).toBe(false);
      expect(result.getErrorMessages()[0]).toContain('unescaped');
    });
  });
});

describe('TableValidator', () => {
  let validator: TableValidator;

  beforeEach(() => {
    validator = new TableValidator();
  });

  describe('Valid Tables', () => {
    it('should validate simple table', () => {
      const table = '||Header 1||Header 2||\n|Cell 1|Cell 2|\n';
      const result = validator.validate(table);
      expect(result.isValid).toBe(true);
    });

    it('should validate table with colored cells', () => {
      const table = '||Name||Status||\n|{bgcolor:#90EE90}Active|Complete|\n';
      const result = validator.validate(table);
      expect(result.isValid).toBe(true);
    });

    it('should validate table with escaped characters', () => {
      const table = '||Name||Value||\n|test \\{value\\}|data|\n';
      const result = validator.validate(table);
      expect(result.isValid).toBe(true);
    });
  });

  describe('Invalid Tables', () => {
    it('should reject inconsistent column count', () => {
      const table = '||H1||H2||\n|Cell1|Cell2|Cell3|\n';
      const result = validator.validate(table);
      expect(result.isValid).toBe(false);
      expect(result.getErrorMessages()[0]).toContain('column count');
    });

    it('should reject unescaped pipe in cell', () => {
      const table = '||Name||Value||\n|test|value with | pipe|\n';
      const result = validator.validate(table);
      expect(result.isValid).toBe(false);
    });

    it('should reject invalid bgcolor format', () => {
      const table = '||Name||\n|{bgcolor:invalid}Test|\n';
      const result = validator.validate(table);
      expect(result.isValid).toBe(false);
      expect(result.getErrorMessages()[0]).toContain('bgcolor');
    });
  });
});

describe('LinkValidator', () => {
  let validator: LinkValidator;

  beforeEach(() => {
    validator = new LinkValidator();
  });

  describe('Valid Links', () => {
    it('should validate external link', () => {
      const result = validator.validate('[Google|https://google.com]');
      expect(result.isValid).toBe(true);
    });

    it('should validate internal page link', () => {
      const result = validator.validate('[Link Text|Page Title]');
      expect(result.isValid).toBe(true);
    });

    it('should validate link with anchor', () => {
      const result = validator.validate('[Section|Page#anchor]');
      expect(result.isValid).toBe(true);
    });

    it('should validate link with escaped characters', () => {
      const result = validator.validate(
        '[Link \\{text\\}|https://example.com]'
      );
      expect(result.isValid).toBe(true);
    });
  });

  describe('Invalid Links', () => {
    it('should reject link without pipe separator', () => {
      const result = validator.validate('[Link Text]');
      expect(result.isValid).toBe(false);
      expect(result.getErrorMessages()[0]).toContain('pipe separator');
    });

    it('should reject unclosed link bracket', () => {
      const result = validator.validate('[Link|https://example.com');
      expect(result.isValid).toBe(false);
    });

    it('should reject unescaped braces in link text', () => {
      const result = validator.validate('[Link {text}|https://example.com]');
      expect(result.isValid).toBe(false);
    });
  });
});

describe('MacroValidator', () => {
  let validator: MacroValidator;

  beforeEach(() => {
    validator = new MacroValidator();
  });

  describe('Valid Macros', () => {
    it('should validate toc macro', () => {
      const result = validator.validate('{toc}');
      expect(result.isValid).toBe(true);
    });

    it('should validate date macro with format', () => {
      const result = validator.validate('{date:format=dd/MM/yyyy}');
      expect(result.isValid).toBe(true);
    });

    it('should validate code block', () => {
      const result = validator.validate(
        '{code:language=javascript}\nconst x = 1;\n{code}'
      );
      expect(result.isValid).toBe(true);
    });

    it('should validate status macro', () => {
      const result = validator.validate('{status:colour=green|title=Approved}');
      expect(result.isValid).toBe(true);
    });

    it('should validate panel macro', () => {
      const result = validator.validate('{info:title=Note}\nContent\n{info}');
      expect(result.isValid).toBe(true);
    });

    it('should validate expand macro', () => {
      const result = validator.validate(
        '{expand:title=Details}\nContent\n{expand}'
      );
      expect(result.isValid).toBe(true);
    });

    it('should validate decision macro', () => {
      const result = validator.validate(
        '{decision|title=Choice}\nContent\n{decision}'
      );
      expect(result.isValid).toBe(true);
    });
  });

  describe('Invalid Macros', () => {
    it('should reject unclosed macro', () => {
      const result = validator.validate('{code}\nconst x = 1;');
      expect(result.isValid).toBe(false);
      expect(result.getErrorMessages()[0]).toContain('Unclosed');
    });

    it('should reject mismatched macro tags', () => {
      const result = validator.validate('{info}\nContent\n{warning}');
      expect(result.isValid).toBe(false);
      expect(result.getErrorMessages()[0]).toContain('Unclosed');
    });

    it('should reject invalid macro name', () => {
      const result = validator.validate('{invalidmacro}');
      expect(result.isValid).toBe(false);
      expect(result.getErrorMessages()[0]).toContain('Unknown macro');
    });

    it('should reject nested macros of same type', () => {
      const result = validator.validate(
        '{info}\n{info}\nContent\n{info}\n{info}'
      );
      expect(result.isValid).toBe(false);
      // Just check that it's invalid - the specific error doesn't matter
    });
  });
});
