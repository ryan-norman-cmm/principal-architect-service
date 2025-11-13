import { describe, it, expect } from 'vitest';
import { TextWithMentionsParser } from './text-with-mentions.parser';
import type { UserResolutionResult } from '../types/user-resolution.types';

describe('TextWithMentionsParser', () => {
  let parser: TextWithMentionsParser;

  beforeEach(() => {
    parser = new TextWithMentionsParser();
  });

  describe('extractMentions', () => {
    it('should extract single mention from text', () => {
      const text = 'This ADR is owned by @john.doe';
      const mentions = parser.extractMentions(text);

      expect(mentions).toEqual(['john.doe']);
    });

    it('should extract multiple mentions from text', () => {
      const text = 'Team: @john.doe, @jane.smith, and @bob.jones';
      const mentions = parser.extractMentions(text);

      expect(mentions).toEqual(['john.doe', 'jane.smith', 'bob.jones']);
    });

    it('should extract mentions with hyphens', () => {
      const text = 'Contact @mary-jane for details';
      const mentions = parser.extractMentions(text);

      expect(mentions).toEqual(['mary-jane']);
    });

    it('should extract mentions with dots and hyphens', () => {
      const text = 'Ask @user.name-123 for approval';
      const mentions = parser.extractMentions(text);

      expect(mentions).toEqual(['user.name-123']);
    });

    it('should NOT extract email addresses', () => {
      const text = 'Email user@example.com for questions';
      const mentions = parser.extractMentions(text);

      expect(mentions).toEqual([]);
    });

    it('should NOT extract double @@ symbols', () => {
      const text = 'Use @@mention syntax in code';
      const mentions = parser.extractMentions(text);

      expect(mentions).toEqual([]);
    });

    it('should extract mention at start of text', () => {
      const text = '@john.doe is the owner';
      const mentions = parser.extractMentions(text);

      expect(mentions).toEqual(['john.doe']);
    });

    it('should stop at special characters', () => {
      const text = "@user's team is working on this";
      const mentions = parser.extractMentions(text);

      expect(mentions).toEqual(['user']);
    });

    it('should return unique mentions only', () => {
      const text = '@john.doe and @jane.smith discussed with @john.doe';
      const mentions = parser.extractMentions(text);

      expect(mentions).toEqual(['john.doe', 'jane.smith']);
    });

    it('should return empty array for text with no mentions', () => {
      const text = 'This text has no mentions';
      const mentions = parser.extractMentions(text);

      expect(mentions).toEqual([]);
    });

    it('should handle empty string', () => {
      const text = '';
      const mentions = parser.extractMentions(text);

      expect(mentions).toEqual([]);
    });

    it('should normalize mentions (lowercase)', () => {
      const text = '@John.Doe and @JANE.SMITH';
      const mentions = parser.extractMentions(text);

      expect(mentions).toEqual(['john.doe', 'jane.smith']);
    });
  });

  describe('parseToInlineNodes', () => {
    it('should convert text with resolved mention to ADF nodes', () => {
      const text = 'Owner: @john.doe';
      const accountIdMap = new Map<string, UserResolutionResult | null>([
        [
          'john.doe',
          {
            username: 'john.doe',
            accountId: '557058:abc',
            displayName: 'John Doe',
            fromCache: false,
            distance: 0,
          },
        ],
      ]);

      const nodes = parser.parseToInlineNodes(text, accountIdMap);

      expect(nodes).toEqual([
        { type: 'text', text: 'Owner: ' },
        {
          type: 'mention',
          attrs: {
            id: '557058:abc',
            text: 'John Doe',
          },
        },
      ]);
    });

    it('should convert unresolved mention to plain text without @', () => {
      const text = 'Owner: @nonexistent';
      const accountIdMap = new Map<string, UserResolutionResult | null>([
        ['nonexistent', null],
      ]);

      const nodes = parser.parseToInlineNodes(text, accountIdMap);

      expect(nodes).toEqual([
        { type: 'text', text: 'Owner: ' },
        { type: 'text', text: 'nonexistent' },
      ]);
    });

    it('should handle multiple mentions in text', () => {
      const text = 'Team: @john.doe and @jane.smith';
      const accountIdMap = new Map<string, UserResolutionResult | null>([
        [
          'john.doe',
          {
            username: 'john.doe',
            accountId: '557058:abc',
            displayName: 'John Doe',
            fromCache: false,
            distance: 0,
          },
        ],
        [
          'jane.smith',
          {
            username: 'jane.smith',
            accountId: '557058:def',
            displayName: 'Jane Smith',
            fromCache: false,
            distance: 0,
          },
        ],
      ]);

      const nodes = parser.parseToInlineNodes(text, accountIdMap);

      expect(nodes).toEqual([
        { type: 'text', text: 'Team: ' },
        { type: 'mention', attrs: { id: '557058:abc', text: 'John Doe' } },
        { type: 'text', text: ' and ' },
        { type: 'mention', attrs: { id: '557058:def', text: 'Jane Smith' } },
      ]);
    });

    it('should handle text with no mentions', () => {
      const text = 'No mentions here';
      const accountIdMap = new Map();

      const nodes = parser.parseToInlineNodes(text, accountIdMap);

      expect(nodes).toEqual([{ type: 'text', text: 'No mentions here' }]);
    });

    it('should handle empty string', () => {
      const text = '';
      const accountIdMap = new Map();

      const nodes = parser.parseToInlineNodes(text, accountIdMap);

      expect(nodes).toEqual([]);
    });

    it('should handle mention at start of text', () => {
      const text = '@john.doe is the owner';
      const accountIdMap = new Map<string, UserResolutionResult | null>([
        [
          'john.doe',
          {
            username: 'john.doe',
            accountId: '557058:abc',
            displayName: 'John Doe',
            fromCache: false,
            distance: 0,
          },
        ],
      ]);

      const nodes = parser.parseToInlineNodes(text, accountIdMap);

      expect(nodes).toEqual([
        { type: 'mention', attrs: { id: '557058:abc', text: 'John Doe' } },
        { type: 'text', text: ' is the owner' },
      ]);
    });

    it('should handle mention at end of text', () => {
      const text = 'Contact @john.doe';
      const accountIdMap = new Map<string, UserResolutionResult | null>([
        [
          'john.doe',
          {
            username: 'john.doe',
            accountId: '557058:abc',
            displayName: 'John Doe',
            fromCache: false,
            distance: 0,
          },
        ],
      ]);

      const nodes = parser.parseToInlineNodes(text, accountIdMap);

      expect(nodes).toEqual([
        { type: 'text', text: 'Contact ' },
        { type: 'mention', attrs: { id: '557058:abc', text: 'John Doe' } },
      ]);
    });

    it('should handle mixed resolved and unresolved mentions', () => {
      const text = 'Team: @john.doe and @nonexistent';
      const accountIdMap = new Map<string, UserResolutionResult | null>([
        [
          'john.doe',
          {
            username: 'john.doe',
            accountId: '557058:abc',
            displayName: 'John Doe',
            fromCache: false,
            distance: 0,
          },
        ],
        ['nonexistent', null],
      ]);

      const nodes = parser.parseToInlineNodes(text, accountIdMap);

      expect(nodes).toEqual([
        { type: 'text', text: 'Team: ' },
        { type: 'mention', attrs: { id: '557058:abc', text: 'John Doe' } },
        { type: 'text', text: ' and ' },
        { type: 'text', text: 'nonexistent' },
      ]);
    });

    it('should NOT process email addresses as mentions', () => {
      const text = 'Email user@example.com for details';
      const accountIdMap = new Map();

      const nodes = parser.parseToInlineNodes(text, accountIdMap);

      expect(nodes).toEqual([
        { type: 'text', text: 'Email user@example.com for details' },
      ]);
    });
  });
});
