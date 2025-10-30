import { describe, it, expect, beforeEach } from 'vitest';
import { ADRToWikiMarkupMapper } from './adr-to-wiki-markup.mapper';
import type { ADRTemplateContext } from '@product-initiatives-api/architecture-decision-records-models';
import completeADR from '../wiki-markup/__fixtures__/complete-adr.json';
import minimalADR from '../wiki-markup/__fixtures__/minimal-adr.json';
import specialCharsADR from '../wiki-markup/__fixtures__/special-chars-adr.json';

describe('ADRToWikiMarkupMapper', () => {
  let mapper: ADRToWikiMarkupMapper;

  beforeEach(() => {
    mapper = new ADRToWikiMarkupMapper();
  });

  describe('Complete ADR', () => {
    it('should generate complete wiki markup for full ADR', () => {
      const result = mapper.mapToWikiMarkup(
        completeADR as unknown as ADRTemplateContext
      );

      expect(result).toBeTruthy();
      expect(result).toContain('{toc}');
      expect(result).toContain('|*Title*|');
    });

    it('should include all major sections', () => {
      const result = mapper.mapToWikiMarkup(
        completeADR as unknown as ADRTemplateContext
      );

      expect(result).toContain('h2. Problem Statement');
      expect(result).toContain('h2. Options Considered');
      expect(result).toContain('h2. Evaluation Criteria');
      expect(result).toContain('h2. Decision');
      expect(result).toContain('h2. Implementation Plan');
      expect(result).toContain('h2. ARB Review');
      expect(result).toContain('h2. Related Information');
    });

    it('should include overview details in metadata table', () => {
      const result = mapper.mapToWikiMarkup(
        completeADR as unknown as ADRTemplateContext
      );

      expect(result).toContain('|*Owner*|@john.doe|');
      expect(result).toContain('|*Priority*|HIGH|');
      expect(result).toContain('Scalability');
      expect(result).toContain('Team Autonomy');
    });

    it('should include problem statement details', () => {
      const result = mapper.mapToWikiMarkup(
        completeADR as unknown as ADRTemplateContext
      );

      expect(result).toContain('Need to scale individual components');
      expect(result).toContain('Current monolithic architecture');
      expect(result).toContain('99.9% uptime');
      expect(result).toContain('Compliance with SOC2 requirements');
    });

    it('should list all options', () => {
      const result = mapper.mapToWikiMarkup(
        completeADR as unknown as ADRTemplateContext
      );

      expect(result).toContain('Option 1: Full Microservices');
      expect(result).toContain('Option 2: Modular Monolith');
      expect(result).toContain('Option 3: Hybrid Approach');
      expect(result).toContain('Maximum scalability');
    });

    it('should display benefits with green checkmarks and risks with red X symbols', () => {
      const result = mapper.mapToWikiMarkup(
        completeADR as unknown as ADRTemplateContext
      );

      // Benefits should have green checkmarks
      expect(result).toContain('{color:green}✓{color} Maximum scalability');
      expect(result).toContain('{color:green}✓{color} Technology flexibility');

      // Risks should have red X symbols
      expect(result).toContain('{color:red}✗{color} High initial complexity');
      expect(result).toContain(
        '{color:red}✗{color} Distributed system challenges'
      );
    });

    it('should generate evaluation criteria table', () => {
      const result = mapper.mapToWikiMarkup(
        completeADR as unknown as ADRTemplateContext
      );

      expect(result).toContain('||Criteria');
      expect(result).toContain('Scalability');
      expect(result).toContain('Development Speed');
      expect(result).toContain('Operational Complexity');
      expect(result).toContain('🟢'); // Good rating emoji
      expect(result).toContain('🟡'); // Okay rating emoji
      expect(result).toContain('🔴'); // Bad rating emoji

      // Should include assessment text with emojis
      expect(result).toContain('🟢 Excellent independent scaling capabilities');
      expect(result).toContain('🔴 Limited to vertical scaling only');
      expect(result).toContain('🟡 Good for extracted services only');
    });

    it('should include decision outcome', () => {
      const result = mapper.mapToWikiMarkup(
        completeADR as unknown as ADRTemplateContext
      );

      expect(result).toContain(
        '|*Selected Option*|Option 1: Full Microservices|'
      );
      expect(result).toContain('Long-term scalability needs');
      expect(result).toContain('|*Stakeholders*|');
    });

    it('should include implementation milestones', () => {
      const result = mapper.mapToWikiMarkup(
        completeADR as unknown as ADRTemplateContext
      );

      expect(result).toContain('Service Mesh Setup');
      expect(result).toContain('First Service Migration');
      expect(result).toContain('2025-02-15');
    });

    it('should include ARB review information', () => {
      const result = mapper.mapToWikiMarkup(
        completeADR as unknown as ADRTemplateContext
      );

      expect(result).toContain('2025-01-05');
      expect(result).toContain('Approved with recommendations');
    });

    it('should include tags', () => {
      const result = mapper.mapToWikiMarkup(
        completeADR as unknown as ADRTemplateContext
      );

      expect(result).toContain('architecture');
      expect(result).toContain('microservices');
      expect(result).toContain('migration');
    });
  });

  describe('Minimal ADR', () => {
    it('should handle ADR with minimal fields', () => {
      const result = mapper.mapToWikiMarkup(
        minimalADR as unknown as ADRTemplateContext
      );

      expect(result).toBeTruthy();
      expect(result).toContain('Minimal ADR Example');
      expect(result).toContain('{toc}');
    });

    it('should not include empty sections', () => {
      const result = mapper.mapToWikiMarkup(
        minimalADR as unknown as ADRTemplateContext
      );

      // Should not have evaluation criteria section since it's null
      const sections = result.split('h2.');
      const hasCriteriaSection = sections.some(s =>
        s.trim().startsWith('Evaluation Criteria')
      );
      expect(hasCriteriaSection).toBe(false);
    });

    it('should handle null decision outcome', () => {
      const result = mapper.mapToWikiMarkup(
        minimalADR as unknown as ADRTemplateContext
      );

      // Should not have decision section
      expect(result).not.toContain('{decision');
    });

    it('should show placeholder message when implementation plan is missing', () => {
      const result = mapper.mapToWikiMarkup(
        minimalADR as unknown as ADRTemplateContext
      );

      expect(result).toContain('h2. Implementation Plan');
      expect(result).toContain(
        '{color:#707070}_Implementation plan to be defined_{color}'
      );
    });

    it('should show placeholder message when ARB review is missing', () => {
      const result = mapper.mapToWikiMarkup(
        minimalADR as unknown as ADRTemplateContext
      );

      expect(result).toContain('h2. ARB Review');
      expect(result).toContain('{color:#707070}_ARB review pending_{color}');
    });
  });

  describe('Special Characters', () => {
    it('should escape special characters in title', () => {
      const result = mapper.mapToWikiMarkup(
        specialCharsADR as unknown as ADRTemplateContext
      );

      expect(result).toContain(
        'Decision with \\{Special\\} Characters \\| Test'
      );
    });

    it('should escape special characters in content', () => {
      const result = mapper.mapToWikiMarkup(
        specialCharsADR as unknown as ADRTemplateContext
      );

      expect(result).toContain('Test \\{braces\\}');
      expect(result).toContain('Test \\|pipes\\|');
    });

    it('should escape special characters in options', () => {
      const result = mapper.mapToWikiMarkup(
        specialCharsADR as unknown as ADRTemplateContext
      );

      expect(result).toContain('Option with \\{braces\\}');
      expect(result).toContain('\\|escaping\\|');
    });
  });

  describe('Title Generation', () => {
    it('should generate title with ADR ID and title', () => {
      const title = mapper.generateTitle(
        completeADR as unknown as ADRTemplateContext
      );
      expect(title).toBe('ADR-2025-001: Adopt Microservices Architecture');
    });

    it('should not escape special characters in title (escaping happens at render time)', () => {
      const title = mapper.generateTitle(
        specialCharsADR as unknown as ADRTemplateContext
      );
      // Title generation returns unescaped text
      // Escaping happens when the title is passed to heading()
      expect(title).toContain('{Special}');
      expect(title).toContain('|');
    });
  });

  describe('Validation', () => {
    it('should validate required fields', () => {
      const invalidADR = { adrId: null, title: '' };
      expect(() =>
        mapper.mapToWikiMarkup(invalidADR as unknown as ADRTemplateContext)
      ).toThrow();
    });

    it('should require ADR ID', () => {
      const invalidADR = { ...minimalADR, adrId: null };
      expect(() =>
        mapper.mapToWikiMarkup(invalidADR as unknown as ADRTemplateContext)
      ).toThrow('ADR ID is required');
    });

    it('should require title', () => {
      const invalidADR = { ...minimalADR, title: '' };
      expect(() =>
        mapper.mapToWikiMarkup(invalidADR as unknown as ADRTemplateContext)
      ).toThrow('ADR title is required');
    });

    it('should require status', () => {
      const invalidADR = { ...minimalADR, status: null };
      expect(() =>
        mapper.mapToWikiMarkup(invalidADR as unknown as ADRTemplateContext)
      ).toThrow('ADR status is required');
    });
  });

  describe('Performance', () => {
    it('should generate markup in less than 100ms', () => {
      const start = Date.now();
      mapper.mapToWikiMarkup(completeADR as unknown as ADRTemplateContext);
      const duration = Date.now() - start;
      expect(duration).toBeLessThan(100);
    });
  });
});
