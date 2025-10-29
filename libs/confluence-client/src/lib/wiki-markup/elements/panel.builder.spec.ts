import { describe, it, expect, beforeEach } from 'vitest';
import { PanelBuilder } from './panel.builder';
import { PanelType } from '../types';

describe('PanelBuilder', () => {
  let builder: PanelBuilder;

  beforeEach(() => {
    builder = new PanelBuilder();
  });

  describe('Info Panel', () => {
    it('should create info panel without title', () => {
      const result = builder
        .type(PanelType.INFO)
        .content('This is important information')
        .build();

      expect(result).toBe(
        '{info}\nThis is important information\n{info}\n'
      );
    });

    it('should create info panel with title', () => {
      const result = builder
        .type(PanelType.INFO)
        .title('Important Note')
        .content('This is important information')
        .build();

      expect(result).toBe(
        '{info:title=Important Note}\nThis is important information\n{info}\n'
      );
    });
  });

  describe('Warning Panel', () => {
    it('should create warning panel', () => {
      const result = builder
        .type(PanelType.WARNING)
        .title('Warning')
        .content('Important caution or risk')
        .build();

      expect(result).toBe(
        '{warning:title=Warning}\nImportant caution or risk\n{warning}\n'
      );
    });

    it('should create warning panel without title', () => {
      const result = builder
        .type(PanelType.WARNING)
        .content('Be careful!')
        .build();

      expect(result).toBe('{warning}\nBe careful!\n{warning}\n');
    });
  });

  describe('Note Panel', () => {
    it('should create note panel', () => {
      const result = builder
        .type(PanelType.NOTE)
        .title('Note Title')
        .content('Content here')
        .build();

      expect(result).toBe('{note:title=Note Title}\nContent here\n{note}\n');
    });
  });

  describe('Tip Panel', () => {
    it('should create tip panel', () => {
      const result = builder
        .type(PanelType.TIP)
        .title('Pro Tip')
        .content('Helpful suggestion')
        .build();

      expect(result).toBe(
        '{tip:title=Pro Tip}\nHelpful suggestion\n{tip}\n'
      );
    });
  });

  describe('Success Panel', () => {
    it('should create success panel', () => {
      const result = builder
        .type(PanelType.SUCCESS)
        .title('Success')
        .content('Operation completed successfully')
        .build();

      expect(result).toBe(
        '{success:title=Success}\nOperation completed successfully\n{success}\n'
      );
    });
  });

  describe('Error Panel', () => {
    it('should create error panel', () => {
      const result = builder
        .type(PanelType.ERROR)
        .title('Error')
        .content('Something went wrong')
        .build();

      expect(result).toBe(
        '{error:title=Error}\nSomething went wrong\n{error}\n'
      );
    });
  });

  describe('Multi-line Content', () => {
    it('should handle multi-line content', () => {
      const content = 'Line 1\nLine 2\nLine 3';
      const result = builder
        .type(PanelType.INFO)
        .content(content)
        .build();

      expect(result).toBe('{info}\nLine 1\nLine 2\nLine 3\n{info}\n');
    });

    it('should preserve formatting in content', () => {
      const content = '* Item 1\n* Item 2\n* Item 3';
      const result = builder
        .type(PanelType.NOTE)
        .content(content)
        .build();

      expect(result).toContain('* Item 1');
      expect(result).toContain('* Item 2');
      expect(result).toContain('* Item 3');
    });
  });

  describe('Special Characters', () => {
    it('should escape special characters in content', () => {
      const result = builder
        .type(PanelType.INFO)
        .content('Content with {braces} and |pipes|')
        .build();

      expect(result).toBe(
        '{info}\nContent with \\{braces\\} and \\|pipes\\|\n{info}\n'
      );
    });

    it('should handle special characters in title', () => {
      const result = builder
        .type(PanelType.WARNING)
        .title('Title {with} special |chars|')
        .content('Content')
        .build();

      expect(result).toContain('title=Title \\{with\\} special \\|chars\\|');
    });
  });

  describe('Method Chaining', () => {
    it('should support fluent API', () => {
      const result = builder
        .type(PanelType.INFO)
        .title('Test')
        .content('Test content')
        .build();

      expect(result).toBeTruthy();
    });

    it('should return builder instance from each method', () => {
      expect(builder.type(PanelType.INFO)).toBe(builder);
      expect(builder.title('Test')).toBe(builder);
      expect(builder.content('Test')).toBe(builder);
    });
  });

  describe('Reset', () => {
    it('should clear panel and allow reuse', () => {
      builder.type(PanelType.INFO).content('First');
      const first = builder.build();

      builder.reset();
      builder.type(PanelType.WARNING).content('Second');
      const second = builder.build();

      expect(first).toBe('{info}\nFirst\n{info}\n');
      expect(second).toBe('{warning}\nSecond\n{warning}\n');
    });
  });
});
