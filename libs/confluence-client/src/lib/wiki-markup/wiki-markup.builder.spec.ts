import { describe, it, expect, beforeEach } from 'vitest';
import { WikiMarkupBuilder } from './wiki-markup.builder';
import {
  HeadingLevel,
  TextFormat,
  type CodeBlockConfig,
  type LinkConfig,
} from './types';

describe('WikiMarkupBuilder', () => {
  let builder: WikiMarkupBuilder;

  beforeEach(() => {
    builder = new WikiMarkupBuilder();
  });

  describe('Headings', () => {
    it('should generate h1 heading', () => {
      const result = builder.heading('Main Title', HeadingLevel.H1).build();
      expect(result).toBe('h1. Main Title\n');
    });

    it('should generate h2 heading', () => {
      const result = builder.heading('Section Title', HeadingLevel.H2).build();
      expect(result).toBe('h2. Section Title\n');
    });

    it('should generate h3 heading', () => {
      const result = builder.heading('Subsection', HeadingLevel.H3).build();
      expect(result).toBe('h3. Subsection\n');
    });

    it('should generate all heading levels h1-h6', () => {
      const h1 = new WikiMarkupBuilder().heading('H1', HeadingLevel.H1).build();
      const h2 = new WikiMarkupBuilder().heading('H2', HeadingLevel.H2).build();
      const h3 = new WikiMarkupBuilder().heading('H3', HeadingLevel.H3).build();
      const h4 = new WikiMarkupBuilder().heading('H4', HeadingLevel.H4).build();
      const h5 = new WikiMarkupBuilder().heading('H5', HeadingLevel.H5).build();
      const h6 = new WikiMarkupBuilder().heading('H6', HeadingLevel.H6).build();

      expect(h1).toBe('h1. H1\n');
      expect(h2).toBe('h2. H2\n');
      expect(h3).toBe('h3. H3\n');
      expect(h4).toBe('h4. H4\n');
      expect(h5).toBe('h5. H5\n');
      expect(h6).toBe('h6. H6\n');
    });

    it('should escape special characters in headings', () => {
      const result = builder
        .heading('Title with {braces} and |pipes|', HeadingLevel.H1)
        .build();
      expect(result).toBe('h1. Title with \\{braces\\} and \\|pipes\\|\n');
    });
  });

  describe('Text Formatting', () => {
    it('should generate bold text', () => {
      const result = builder.text('bold text', TextFormat.BOLD).build();
      expect(result).toBe('*bold text*');
    });

    it('should generate italic text', () => {
      const result = builder.text('italic text', TextFormat.ITALIC).build();
      expect(result).toBe('_italic text_');
    });

    it('should generate strikethrough text', () => {
      const result = builder
        .text('strikethrough', TextFormat.STRIKETHROUGH)
        .build();
      expect(result).toBe('+strikethrough+');
    });

    it('should generate monospace text', () => {
      const result = builder.text('code text', TextFormat.MONOSPACE).build();
      expect(result).toBe('{{code text}}');
    });

    it('should generate plain text without format', () => {
      const result = builder.text('plain text').build();
      expect(result).toBe('plain text');
    });

    it('should escape special characters in text', () => {
      const result = builder.text('text with {braces}').build();
      expect(result).toBe('text with \\{braces\\}');
    });
  });

  describe('Paragraphs and Line Breaks', () => {
    it('should generate paragraph with newline', () => {
      const result = builder.paragraph('First paragraph').build();
      expect(result).toBe('First paragraph\n\n');
    });

    it('should generate multiple paragraphs', () => {
      const result = builder
        .paragraph('First paragraph')
        .paragraph('Second paragraph')
        .build();
      expect(result).toBe('First paragraph\n\nSecond paragraph\n\n');
    });

    it('should add line break', () => {
      const result = builder.text('Line 1').lineBreak().text('Line 2').build();
      expect(result).toBe('Line 1\nLine 2');
    });

    it('should add blank line', () => {
      const result = builder.text('Before').blankLine().text('After').build();
      expect(result).toBe('Before\n\nAfter');
    });
  });

  describe('Links', () => {
    it('should generate external link with URL', () => {
      const link: LinkConfig = {
        text: 'Google',
        url: 'https://google.com',
      };
      const result = builder.link(link).build();
      expect(result).toBe('[Google|https://google.com]');
    });

    it('should generate internal page link', () => {
      const link: LinkConfig = {
        text: 'My Page',
        pageTitle: 'Internal Page Title',
      };
      const result = builder.link(link).build();
      expect(result).toBe('[My Page|Internal Page Title]');
    });

    it('should generate link with anchor', () => {
      const link: LinkConfig = {
        text: 'Section Link',
        pageTitle: 'Page Title',
        anchor: 'section-name',
      };
      const result = builder.link(link).build();
      expect(result).toBe('[Section Link|Page Title#section-name]');
    });

    it('should escape special characters in links', () => {
      const link: LinkConfig = {
        text: 'Link {text}',
        url: 'https://example.com',
      };
      const result = builder.link(link).build();
      expect(result).toBe('[Link \\{text\\}|https://example.com]');
    });
  });

  describe('Code Blocks', () => {
    it('should generate code block without language', () => {
      const result = builder.codeBlock('const x = 1;').build();
      expect(result).toBe('{code}\nconst x = 1;\n{code}\n');
    });

    it('should generate code block with language', () => {
      const config: CodeBlockConfig = { language: 'javascript' };
      const result = builder.codeBlock('const x = 1;', config).build();
      expect(result).toBe('{code:language=javascript}\nconst x = 1;\n{code}\n');
    });

    it('should generate code block with title', () => {
      const config: CodeBlockConfig = {
        language: 'typescript',
        title: 'Example Code',
      };
      const result = builder.codeBlock('const x = 1;', config).build();
      expect(result).toBe(
        '{code:language=typescript|title=Example Code}\nconst x = 1;\n{code}\n'
      );
    });

    it('should generate code block with line numbers', () => {
      const config: CodeBlockConfig = {
        language: 'python',
        linenumbers: true,
      };
      const result = builder.codeBlock('print("hello")', config).build();
      expect(result).toBe(
        '{code:language=python|linenumbers=true}\nprint("hello")\n{code}\n'
      );
    });

    it('should not escape special characters inside code blocks', () => {
      const result = builder.codeBlock('const obj = {key: "value"};').build();
      expect(result).toBe('{code}\nconst obj = {key: "value"};\n{code}\n');
    });
  });

  describe('Table of Contents', () => {
    it('should generate TOC macro', () => {
      const result = builder.tableOfContents().build();
      expect(result).toBe('{toc}\n');
    });
  });

  describe('Date Macro', () => {
    it('should generate date macro without format', () => {
      const result = builder.date().build();
      expect(result).toBe('{date}\n');
    });

    it('should generate date macro with format', () => {
      const result = builder.date({ format: 'dd/MM/yyyy' }).build();
      expect(result).toBe('{date:format=dd/MM/yyyy}\n');
    });
  });

  describe('Method Chaining', () => {
    it('should support fluent API with multiple methods', () => {
      const result = builder
        .heading('Title', HeadingLevel.H1)
        .paragraph('Introduction paragraph')
        .heading('Section', HeadingLevel.H2)
        .text('Some text')
        .build();

      expect(result).toBe(
        'h1. Title\nIntroduction paragraph\n\nh2. Section\nSome text'
      );
    });

    it('should return builder instance from each method', () => {
      const result1 = builder.heading('Test', HeadingLevel.H1);
      expect(result1).toBe(builder);

      const result2 = builder.paragraph('Test');
      expect(result2).toBe(builder);

      const result3 = builder.text('Test');
      expect(result3).toBe(builder);
    });
  });

  describe('Special Character Escaping', () => {
    it('should escape curly braces', () => {
      const result = builder.text('text with {braces}').build();
      expect(result).toBe('text with \\{braces\\}');
    });

    it('should escape pipes', () => {
      const result = builder.text('text with | pipes').build();
      expect(result).toBe('text with \\| pipes');
    });

    it('should escape multiple special characters', () => {
      const result = builder.text('{test} with |special| chars').build();
      expect(result).toBe('\\{test\\} with \\|special\\| chars');
    });

    it('should not escape characters in code blocks', () => {
      const result = builder.codeBlock('if (x > 0) { return true; }').build();
      expect(result).toBe('{code}\nif (x > 0) { return true; }\n{code}\n');
    });
  });

  describe('Build Method', () => {
    it('should return empty string for empty builder', () => {
      const result = builder.build();
      expect(result).toBe('');
    });

    it('should return complete markup string', () => {
      const result = builder
        .heading('Title', HeadingLevel.H1)
        .text('Content')
        .build();

      expect(result).toBe('h1. Title\nContent');
    });

    it('should not add trailing newline if not needed', () => {
      const result = builder.text('Simple text').build();
      expect(result).toBe('Simple text');
    });
  });

  describe('Reset Method', () => {
    it('should clear all content and allow reuse', () => {
      builder.heading('First', HeadingLevel.H1);
      const first = builder.build();

      builder.reset();
      builder.heading('Second', HeadingLevel.H2);
      const second = builder.build();

      expect(first).toBe('h1. First\n');
      expect(second).toBe('h2. Second\n');
    });
  });

  describe('Performance', () => {
    it('should generate markup in less than 50ms for typical content', () => {
      const start = Date.now();

      builder
        .heading('Main Title', HeadingLevel.H1)
        .tableOfContents()
        .heading('Section 1', HeadingLevel.H2)
        .paragraph('Lorem ipsum dolor sit amet, consectetur adipiscing elit.')
        .heading('Section 2', HeadingLevel.H2)
        .paragraph('Another paragraph with more content.')
        .codeBlock('const x = 1;\nconst y = 2;\nconsole.log(x + y);', {
          language: 'javascript',
        })
        .heading('Conclusion', HeadingLevel.H2)
        .paragraph('Final thoughts here.')
        .build();

      const duration = Date.now() - start;
      expect(duration).toBeLessThan(50);
    });
  });
});
