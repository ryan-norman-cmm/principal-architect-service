import type {
  UserResolutionResult,
  UserMention,
} from '../types/user-resolution.types';
import type { InlineNode } from '../adf/types';

/**
 * Parser for extracting and converting @-mentions in text to ADF nodes
 *
 * Features:
 * - Extracts @username patterns from text
 * - Ignores email addresses (user@domain.com)
 * - Converts resolved mentions to ADF mention nodes
 * - Falls back to plain text for unresolved mentions
 *
 * @example
 * ```typescript
 * const parser = new TextWithMentionsParser();
 * const mentions = parser.extractMentions('Owner: @john.doe');
 * // ['john.doe']
 *
 * const nodes = parser.parseToInlineNodes(text, accountIdMap);
 * // [{ type: 'text', text: 'Owner: ' }, { type: 'mention', attrs: {...} }]
 * ```
 */
export class TextWithMentionsParser {
  /**
   * Regex pattern for detecting @-mentions
   *
   * Pattern: (?:^|[^@])@([\w.-]+)
   * - (?:^|[^@]) - Start of string OR not-@ (prevents @@)
   * - @ - Literal @ symbol
   * - ([\w.-]+) - Capture: word chars, dots, hyphens
   */
  private readonly MENTION_PATTERN = /(?:^|(?<=\s))@([\w.-]+)/g;

  /**
   * Extract all unique mentions from text
   *
   * Returns normalized usernames (lowercase, no @)
   *
   * @param text - Text to extract mentions from
   * @returns Array of unique normalized usernames
   *
   * @example
   * ```typescript
   * extractMentions('Team: @john.doe and @jane.smith')
   * // ['john.doe', 'jane.smith']
   * ```
   */
  extractMentions(text: string): string[] {
    if (!text) {
      return [];
    }

    const mentions = new Set<string>();
    const matches = text.matchAll(this.MENTION_PATTERN);

    for (const match of matches) {
      const username = match[1];
      // Normalize: lowercase
      const normalized = username.toLowerCase();
      mentions.add(normalized);
    }

    return Array.from(mentions);
  }

  /**
   * Parse text with mentions to ADF inline nodes
   *
   * Converts:
   * - Resolved mentions → ADFMention nodes with account ID
   * - Unresolved mentions → Plain text without @ symbol
   * - Regular text → ADFText nodes
   *
   * @param text - Text containing mentions
   * @param accountIdMap - Map of username → resolution result
   * @returns Array of ADF inline nodes
   *
   * @example
   * ```typescript
   * const nodes = parseToInlineNodes(
   *   'Owner: @john.doe',
   *   new Map([['john.doe', { accountId: '557058:abc', ... }]])
   * );
   * // [
   * //   { type: 'text', text: 'Owner: ' },
   * //   { type: 'mention', attrs: { id: '557058:abc' } }
   * // ]
   * ```
   */
  parseToInlineNodes(
    text: string,
    accountIdMap: Map<string, UserResolutionResult | null>
  ): InlineNode[] {
    if (!text) {
      return [];
    }

    const nodes: InlineNode[] = [];
    let lastIndex = 0;

    // Use same regex pattern but reset lastIndex
    const mentionRegex = new RegExp(this.MENTION_PATTERN.source, 'g');
    let match: RegExpExecArray | null;

    while ((match = mentionRegex.exec(text)) !== null) {
      const [fullMatch, username] = match;
      const normalizedUsername = username.toLowerCase();
      const mentionStartIndex =
        match.index + (fullMatch.length - username.length - 1); // Position of @

      // Add text before mention (if any)
      if (mentionStartIndex > lastIndex) {
        nodes.push({
          type: 'text',
          text: text.substring(lastIndex, mentionStartIndex),
        });
      }

      // Get resolution result
      const resolution = accountIdMap.get(normalizedUsername);

      if (resolution && resolution.accountId) {
        // Resolved mention → ADF mention node
        nodes.push({
          type: 'mention',
          attrs: {
            id: resolution.accountId,
            text: resolution.displayName,
          },
        });
      } else {
        // Unresolved mention → plain text without @
        nodes.push({
          type: 'text',
          text: username,
        });
      }

      ({ lastIndex } = mentionRegex);
    }

    // Add remaining text after last mention
    if (lastIndex < text.length) {
      nodes.push({
        type: 'text',
        text: text.substring(lastIndex),
      });
    }

    return nodes;
  }

  /**
   * Extract mentions and create UserMention objects
   *
   * Helper for creating structured mention data
   *
   * @param text - Text to extract mentions from
   * @returns Array of UserMention objects
   *
   * @example
   * ```typescript
   * const mentions = extractMentionObjects('Owner: @john.doe');
   * // [{
   * //   originalText: '@john.doe',
   * //   normalizedText: 'john.doe',
   * //   resolvedAccountId: null,
   * //   matchConfidence: 0
   * // }]
   * ```
   */
  extractMentionObjects(
    text: string
  ): Omit<
    UserMention,
    'resolvedAccountId' | 'displayName' | 'matchConfidence'
  >[] {
    if (!text) {
      return [];
    }

    const mentions: Omit<
      UserMention,
      'resolvedAccountId' | 'displayName' | 'matchConfidence'
    >[] = [];
    const seen = new Set<string>();
    const matches = text.matchAll(this.MENTION_PATTERN);

    for (const match of matches) {
      const [, username] = match;
      const normalized = username.toLowerCase();

      if (!seen.has(normalized)) {
        mentions.push({
          originalText: `@${username}`,
          normalizedText: normalized,
        });
        seen.add(normalized);
      }
    }

    return mentions;
  }
}
