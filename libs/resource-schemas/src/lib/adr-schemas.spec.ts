import { describe, it, expect } from 'vitest';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import adrSchema from './schemas/architecture-decision-records.schema.json';

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(adrSchema);

describe('ADR Option Diagram Schema Validation', () => {
  describe('T010: ADROptionDiagram schema validation', () => {
    it('should validate a diagram with all required fields', () => {
      const validOption = {
        optionIndex: 1,
        name: 'Test Option',
        overview: 'This is a test option overview with enough characters',
        diagrams: [
          {
            title: 'Test Diagram',
            description: 'This is a test diagram description',
            diagramType: 'system_c4',
            mermaidSyntax: 'graph TD\n  A-->B',
          },
        ],
        keyBenefits: ['Benefit 1'],
        keyRisks: ['Risk 1'],
      };

      const adr = {
        title: 'Test ADR Title',
        overview: {
          businessDrivers: ['Driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: '@test',
          priority: 'HIGH',
          description:
            'Test description with enough characters to meet minimum',
        },
        problemStatement: {
          need: 'Test need with enough characters',
          challenge: 'Test challenge with enough characters',
          decisionRequired: 'Test decision',
        },
        options: [validOption, { ...validOption, optionIndex: 2 }],
      };

      const result = validate(adr);
      expect(result).toBe(true);
      expect(validate.errors).toBe(null);
    });

    it('should validate diagram with optional Miro link', () => {
      const optionWithMiro = {
        optionIndex: 1,
        name: 'Test Option',
        overview: 'This is a test option overview with enough characters',
        diagrams: [
          {
            title: 'Test Diagram',
            description: 'This is a test diagram description',
            diagramType: 'container_c4',
            mermaidSyntax: 'graph TD\n  A-->B',
            miroLink: 'https://miro.com/app/board/abc123',
          },
        ],
        keyBenefits: ['Benefit 1'],
        keyRisks: ['Risk 1'],
      };

      const adr = {
        title: 'Test ADR Title',
        overview: {
          businessDrivers: ['Driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: '@test',
          priority: 'HIGH',
          description:
            'Test description with enough characters to meet minimum',
        },
        problemStatement: {
          need: 'Test need with enough characters',
          challenge: 'Test challenge with enough characters',
          decisionRequired: 'Test decision',
        },
        options: [optionWithMiro, { ...optionWithMiro, optionIndex: 2 }],
      };

      const result = validate(adr);
      expect(result).toBe(true);
      expect(validate.errors).toBe(null);
    });

    it('should fail when diagram title is too short', () => {
      const invalidOption = {
        optionIndex: 1,
        name: 'Test Option',
        overview: 'This is a test option overview with enough characters',
        diagrams: [
          {
            title: 'AB', // Too short (< 3 characters)
            description: 'This is a test diagram description',
            diagramType: 'system_c4',
            mermaidSyntax: 'graph TD\n  A-->B',
          },
        ],
        keyBenefits: ['Benefit 1'],
        keyRisks: ['Risk 1'],
      };

      const adr = {
        title: 'Test ADR Title',
        overview: {
          businessDrivers: ['Driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: '@test',
          priority: 'HIGH',
          description:
            'Test description with enough characters to meet minimum',
        },
        problemStatement: {
          need: 'Test need with enough characters',
          challenge: 'Test challenge with enough characters',
          decisionRequired: 'Test decision',
        },
        options: [invalidOption, { ...invalidOption, optionIndex: 2 }],
      };

      const result = validate(adr);
      expect(result).toBe(false);
      expect(validate.errors).toBeDefined();
      expect(validate.errors?.some(e => e.message?.includes('minLength'))).toBe(
        true
      );
    });

    it('should fail when diagram description is too short', () => {
      const invalidOption = {
        optionIndex: 1,
        name: 'Test Option',
        overview: 'This is a test option overview with enough characters',
        diagrams: [
          {
            title: 'Valid Title',
            description: 'Too short', // < 10 characters
            diagramType: 'system_c4',
            mermaidSyntax: 'graph TD\n  A-->B',
          },
        ],
        keyBenefits: ['Benefit 1'],
        keyRisks: ['Risk 1'],
      };

      const adr = {
        title: 'Test ADR Title',
        overview: {
          businessDrivers: ['Driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: '@test',
          priority: 'HIGH',
          description:
            'Test description with enough characters to meet minimum',
        },
        problemStatement: {
          need: 'Test need with enough characters',
          challenge: 'Test challenge with enough characters',
          decisionRequired: 'Test decision',
        },
        options: [invalidOption, { ...invalidOption, optionIndex: 2 }],
      };

      const result = validate(adr);
      expect(result).toBe(false);
      expect(validate.errors).toBeDefined();
    });

    it('should fail when mermaidSyntax is empty', () => {
      const invalidOption = {
        optionIndex: 1,
        name: 'Test Option',
        overview: 'This is a test option overview with enough characters',
        diagrams: [
          {
            title: 'Valid Title',
            description: 'Valid description with enough characters',
            diagramType: 'system_c4',
            mermaidSyntax: '', // Empty string
          },
        ],
        keyBenefits: ['Benefit 1'],
        keyRisks: ['Risk 1'],
      };

      const adr = {
        title: 'Test ADR Title',
        overview: {
          businessDrivers: ['Driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: '@test',
          priority: 'HIGH',
          description:
            'Test description with enough characters to meet minimum',
        },
        problemStatement: {
          need: 'Test need with enough characters',
          challenge: 'Test challenge with enough characters',
          decisionRequired: 'Test decision',
        },
        options: [invalidOption, { ...invalidOption, optionIndex: 2 }],
      };

      const result = validate(adr);
      expect(result).toBe(false);
      expect(validate.errors).toBeDefined();
    });
  });

  describe('T011: Diagram array validation (max 4, required fields)', () => {
    it('should allow 0 diagrams (optional)', () => {
      const optionWithNoDiagrams = {
        optionIndex: 1,
        name: 'Test Option',
        overview: 'This is a test option overview with enough characters',
        keyBenefits: ['Benefit 1'],
        keyRisks: ['Risk 1'],
      };

      const adr = {
        title: 'Test ADR Title',
        overview: {
          businessDrivers: ['Driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: '@test',
          priority: 'HIGH',
          description:
            'Test description with enough characters to meet minimum',
        },
        problemStatement: {
          need: 'Test need with enough characters',
          challenge: 'Test challenge with enough characters',
          decisionRequired: 'Test decision',
        },
        options: [
          optionWithNoDiagrams,
          { ...optionWithNoDiagrams, optionIndex: 2 },
        ],
      };

      const result = validate(adr);
      expect(result).toBe(true);
      expect(validate.errors).toBe(null);
    });

    it('should allow exactly 4 diagrams', () => {
      const diagram = {
        title: 'Test Diagram',
        description: 'This is a test diagram description',
        diagramType: 'system_c4',
        mermaidSyntax: 'graph TD\n  A-->B',
      };

      const optionWith4Diagrams = {
        optionIndex: 1,
        name: 'Test Option',
        overview: 'This is a test option overview with enough characters',
        diagrams: [
          diagram,
          { ...diagram, title: 'Diagram 2' },
          { ...diagram, title: 'Diagram 3' },
          { ...diagram, title: 'Diagram 4' },
        ],
        keyBenefits: ['Benefit 1'],
        keyRisks: ['Risk 1'],
      };

      const adr = {
        title: 'Test ADR Title',
        overview: {
          businessDrivers: ['Driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: '@test',
          priority: 'HIGH',
          description:
            'Test description with enough characters to meet minimum',
        },
        problemStatement: {
          need: 'Test need with enough characters',
          challenge: 'Test challenge with enough characters',
          decisionRequired: 'Test decision',
        },
        options: [
          optionWith4Diagrams,
          { ...optionWith4Diagrams, optionIndex: 2 },
        ],
      };

      const result = validate(adr);
      expect(result).toBe(true);
      expect(validate.errors).toBe(null);
    });

    it('should fail with more than 4 diagrams', () => {
      const diagram = {
        title: 'Test Diagram',
        description: 'This is a test diagram description',
        diagramType: 'system_c4',
        mermaidSyntax: 'graph TD\n  A-->B',
      };

      const optionWith5Diagrams = {
        optionIndex: 1,
        name: 'Test Option',
        overview: 'This is a test option overview with enough characters',
        diagrams: [
          diagram,
          { ...diagram, title: 'Diagram 2' },
          { ...diagram, title: 'Diagram 3' },
          { ...diagram, title: 'Diagram 4' },
          { ...diagram, title: 'Diagram 5' }, // 5th diagram
        ],
        keyBenefits: ['Benefit 1'],
        keyRisks: ['Risk 1'],
      };

      const adr = {
        title: 'Test ADR Title',
        overview: {
          businessDrivers: ['Driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: '@test',
          priority: 'HIGH',
          description:
            'Test description with enough characters to meet minimum',
        },
        problemStatement: {
          need: 'Test need with enough characters',
          challenge: 'Test challenge with enough characters',
          decisionRequired: 'Test decision',
        },
        options: [
          optionWith5Diagrams,
          { ...optionWith5Diagrams, optionIndex: 2 },
        ],
      };

      const result = validate(adr);
      expect(result).toBe(false);
      expect(validate.errors).toBeDefined();
      expect(validate.errors?.some(e => e.message?.includes('maxItems'))).toBe(
        true
      );
    });

    it('should fail when required fields are missing', () => {
      const incompleteDiagram = {
        title: 'Test Diagram',
        // Missing: description, diagramType, mermaidSyntax
      };

      const invalidOption = {
        optionIndex: 1,
        name: 'Test Option',
        overview: 'This is a test option overview with enough characters',
        diagrams: [incompleteDiagram],
        keyBenefits: ['Benefit 1'],
        keyRisks: ['Risk 1'],
      };

      const adr = {
        title: 'Test ADR Title',
        overview: {
          businessDrivers: ['Driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: '@test',
          priority: 'HIGH',
          description:
            'Test description with enough characters to meet minimum',
        },
        problemStatement: {
          need: 'Test need with enough characters',
          challenge: 'Test challenge with enough characters',
          decisionRequired: 'Test decision',
        },
        options: [invalidOption, { ...invalidOption, optionIndex: 2 }],
      };

      const result = validate(adr);
      expect(result).toBe(false);
      expect(validate.errors).toBeDefined();
      expect(validate.errors?.some(e => e.message?.includes('required'))).toBe(
        true
      );
    });
  });

  describe('T012: Diagram type enum validation', () => {
    const diagramTypes = [
      'system_c4',
      'container_c4',
      'component_c4',
      'sequence',
      'workflow',
    ];

    diagramTypes.forEach(type => {
      it(`should accept valid diagram type: ${type}`, () => {
        const validOption = {
          optionIndex: 1,
          name: 'Test Option',
          overview: 'This is a test option overview with enough characters',
          diagrams: [
            {
              title: 'Test Diagram',
              description: 'This is a test diagram description',
              diagramType: type,
              mermaidSyntax: 'graph TD\n  A-->B',
            },
          ],
          keyBenefits: ['Benefit 1'],
          keyRisks: ['Risk 1'],
        };

        const adr = {
          title: 'Test ADR Title',
          overview: {
            businessDrivers: ['Driver 1'],
            strategicAlignment: ['Alignment 1'],
            owner: '@test',
            priority: 'HIGH',
            description:
              'Test description with enough characters to meet minimum',
          },
          problemStatement: {
            need: 'Test need with enough characters',
            challenge: 'Test challenge with enough characters',
            decisionRequired: 'Test decision',
          },
          options: [validOption, { ...validOption, optionIndex: 2 }],
        };

        const result = validate(adr);
        expect(result).toBe(true);
        expect(validate.errors).toBe(null);
      });
    });

    it('should reject invalid diagram type', () => {
      const invalidOption = {
        optionIndex: 1,
        name: 'Test Option',
        overview: 'This is a test option overview with enough characters',
        diagrams: [
          {
            title: 'Test Diagram',
            description: 'This is a test diagram description',
            diagramType: 'invalid_type',
            mermaidSyntax: 'graph TD\n  A-->B',
          },
        ],
        keyBenefits: ['Benefit 1'],
        keyRisks: ['Risk 1'],
      };

      const adr = {
        title: 'Test ADR Title',
        overview: {
          businessDrivers: ['Driver 1'],
          strategicAlignment: ['Alignment 1'],
          owner: '@test',
          priority: 'HIGH',
          description:
            'Test description with enough characters to meet minimum',
        },
        problemStatement: {
          need: 'Test need with enough characters',
          challenge: 'Test challenge with enough characters',
          decisionRequired: 'Test decision',
        },
        options: [invalidOption, { ...invalidOption, optionIndex: 2 }],
      };

      const result = validate(adr);
      expect(result).toBe(false);
      expect(validate.errors).toBeDefined();
      expect(validate.errors?.some(e => e.message?.includes('enum'))).toBe(
        true
      );
    });
  });
});
