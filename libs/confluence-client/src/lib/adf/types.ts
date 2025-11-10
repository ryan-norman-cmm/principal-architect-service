/**
 * ADF (Atlassian Document Format) Type Definitions
 *
 * Complete TypeScript type definitions for Confluence's ADF format.
 * Based on: https://developer.atlassian.com/cloud/jira/platform/apis/document/structure/
 *
 * ADF is a JSON-based specification for representing rich content in Confluence Cloud.
 * It provides type-safe, programmatic document generation that's fully editable in Confluence UI.
 */

// ============================================================================
// Text Marks (Inline Formatting)
// ============================================================================

/** Bold text formatting */
export interface StrongMark {
  type: 'strong';
}

/** Italic text formatting */
export interface EmMark {
  type: 'em';
}

/** Inline code/monospace formatting */
export interface CodeMark {
  type: 'code';
}

/** Strikethrough text formatting */
export interface StrikeMark {
  type: 'strike';
}

/** Underline text formatting */
export interface UnderlineMark {
  type: 'underline';
}

/** Hyperlink with URL */
export interface LinkMark {
  type: 'link';
  attrs: {
    href: string;
  };
}

/** Text color formatting */
export interface TextColorMark {
  type: 'textColor';
  attrs: {
    color: string;
  };
}

/** Union of all text formatting marks */
export type TextMark =
  | StrongMark
  | EmMark
  | CodeMark
  | StrikeMark
  | UnderlineMark
  | LinkMark
  | TextColorMark;

// ============================================================================
// Inline Nodes
// ============================================================================

/** Text content with optional formatting marks */
export interface ADFText {
  type: 'text';
  text: string;
  marks?: TextMark[];
}

/** Hard line break within a paragraph */
export interface ADFHardBreak {
  type: 'hardBreak';
}

/** Status label/badge with color */
export interface ADFStatus {
  type: 'status';
  attrs: {
    text: string;
    color: 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral';
    localId: string; // Must be unique within document
  };
}

/** Date node with timestamp */
export interface ADFDate {
  type: 'date';
  attrs: {
    timestamp: string; // ISO 8601 format (e.g., "2024-01-15T00:00:00.000Z")
  };
}

/** User mention/tag */
export interface ADFMention {
  type: 'mention';
  attrs: {
    id: string; // User account ID
    text?: string; // Display name (optional)
    accessLevel?: string; // Access level (optional)
  };
}

/** Union of all inline node types */
export type InlineNode =
  | ADFText
  | ADFHardBreak
  | ADFStatus
  | ADFDate
  | ADFMention;

// ============================================================================
// Block Nodes
// ============================================================================

/** Standard paragraph containing inline content */
export interface ADFParagraph {
  type: 'paragraph';
  content: InlineNode[];
}

/** Heading with level 1-6 */
export interface ADFHeading {
  type: 'heading';
  attrs: {
    level: 1 | 2 | 3 | 4 | 5 | 6;
  };
  content: InlineNode[];
}

/**
 * Supported code block languages in Confluence
 * https://confluence.atlassian.com/doc/code-block-macro-139390.html
 */
export type CodeBlockLanguage =
  | 'actionscript3'
  | 'bash'
  | 'c'
  | 'cpp'
  | 'csharp'
  | 'css'
  | 'dart'
  | 'diff'
  | 'dockerfile'
  | 'go'
  | 'graphql'
  | 'groovy'
  | 'html'
  | 'java'
  | 'javascript'
  | 'json'
  | 'jsx'
  | 'kotlin'
  | 'less'
  | 'lua'
  | 'markdown'
  | 'mermaid'
  | 'objectivec'
  | 'perl'
  | 'php'
  | 'powershell'
  | 'python'
  | 'r'
  | 'ruby'
  | 'rust'
  | 'sass'
  | 'scala'
  | 'shell'
  | 'sql'
  | 'swift'
  | 'typescript'
  | 'tsx'
  | 'vbnet'
  | 'xml'
  | 'yaml';

/** Code block with optional syntax highlighting */
export interface ADFCodeBlock {
  type: 'codeBlock';
  attrs: {
    language?: CodeBlockLanguage;
  };
  content: ADFText[];
}

/** Colored information panel */
export interface ADFPanel {
  type: 'panel';
  attrs: {
    panelType: 'info' | 'note' | 'warning' | 'success' | 'error';
  };
  content: BlockNode[];
}

/** Blockquote for quoted text */
export interface ADFBlockquote {
  type: 'blockquote';
  content: BlockNode[];
}

/** Horizontal rule/divider */
export interface ADFRule {
  type: 'rule';
}

/** Collapsible/expandable section */
export interface ADFExpand {
  type: 'expand';
  attrs: {
    title: string;
  };
  content: BlockNode[];
}

/**
 * Extension node for Confluence macros (e.g., Miro embed, custom extensions)
 * Supports various extension types including Miro board embeds
 */
export interface ADFExtension {
  type: 'extension';
  attrs: {
    extensionKey: string; // e.g., 'miro-macro-resizing' for Miro embeds
    extensionType: string; // e.g., 'com.atlassian.confluence.macro.core'
    parameters: {
      macroParams: Record<string, { value: string }>;
      macroMetadata: {
        schemaVersion: { value: string };
        placeholder?: Array<{
          type: string;
          data: { url: string };
        }>;
        title: string;
        macroId: { value: string };
      };
    };
    layout: 'default' | 'wide' | 'full-width';
    localId: string;
  };
}

/**
 * Helper configuration for Miro extension embeds
 */
export interface MiroExtensionConfig {
  embedUrl: string; // Full Miro embed URL with access token
  macroId: string; // UUID for macro instance
  localId: string; // UUID for node instance
}

/** Layout column within a section */
export interface ADFLayoutColumn {
  type: 'layoutColumn';
  attrs: {
    width: number; // Percentage width (0-100), required
  };
  content: BlockNode[];
}

/** Layout section for multi-column layouts */
export interface ADFLayoutSection {
  type: 'layoutSection';
  content: ADFLayoutColumn[];
}

/**
 * Table of Contents macro as an extension node
 * Based on real Confluence ADF format
 */
export interface ADFTableOfContents {
  type: 'extension';
  attrs: {
    extensionType: 'com.atlassian.confluence.macro.core';
    extensionKey: 'toc';
    parameters: {
      macroParams: Record<string, never>; // Empty object for default TOC
      macroMetadata: {
        schemaVersion: {
          value: string;
        };
        title: string;
      };
    };
    layout: 'default';
    localId: string;
  };
}

/**
 * Single property field for page properties macro
 * Represents a key-value pair displayed in the page properties table
 */
export interface PagePropertyField {
  /** Display name of the property (e.g., "Status", "Owner") */
  name: string;
  /** Value of the property, null for empty/missing values */
  value: string | null;
}

/**
 * Configuration for page properties macro
 * Map of property names to values
 *
 * Values can be:
 * - string: Simple text value
 * - null: Empty cell
 * - InlineNode[]: Rich content (status labels, formatted text, etc.)
 */
export type PagePropertiesConfig = Record<string, string | null | InlineNode[]>;

/**
 * Page Properties macro as a bodied extension node
 * Creates a queryable property table for Confluence Page Properties Report
 *
 * @see https://confluence.atlassian.com/doc/page-properties-macro-184550024.html
 */
export interface ADFPageProperties {
  type: 'bodiedExtension';
  attrs: {
    extensionType: 'com.atlassian.confluence.macro.core';
    extensionKey: 'details'; // Page properties macro key
    parameters: {
      macroParams: Record<string, never>; // Empty for page properties
      macroMetadata: {
        schemaVersion: { value: '1' }; // Current Confluence schema version
        title: string; // Display name
      };
    };
    layout: 'default';
    localId: string; // Unique UUID per ADF node
  };
  content: ADFTable[]; // Contains single table with property rows
}

/**
 * Decision item within a decision list
 * Represents a single decision with state and content
 */
export interface ADFDecisionItem {
  type: 'decisionItem';
  attrs: {
    localId: string;
    state: 'DECIDED' | 'IN_PROGRESS' | 'REJECTED';
  };
  content: InlineNode[];
}

/**
 * Decision list containing one or more decision items
 * Used to capture and display decisions in Confluence
 */
export interface ADFDecisionList {
  type: 'decisionList';
  attrs: {
    localId: string;
  };
  content: ADFDecisionItem[];
}

// ============================================================================
// Table Structures
// ============================================================================

/** Table header cell */
export interface ADFTableHeader {
  type: 'tableHeader';
  attrs?: {
    colspan?: number;
    rowspan?: number;
    background?: string;
    colwidth?: number[]; // Array of column widths in pixels
  };
  content: BlockNode[];
}

/** Table data cell */
export interface ADFTableCell {
  type: 'tableCell';
  attrs?: {
    colspan?: number;
    rowspan?: number;
    background?: string;
    colwidth?: number[]; // Array of column widths in pixels
  };
  content: BlockNode[];
}

/** Table row containing header or data cells */
export interface ADFTableRow {
  type: 'tableRow';
  content: (ADFTableHeader | ADFTableCell)[];
}

/** Table with rows */
export interface ADFTable {
  type: 'table';
  attrs: {
    isNumberColumnEnabled: boolean;
    layout: 'default' | 'wide' | 'full-width';
    width?: number; // Optional width in pixels
  };
  content: ADFTableRow[];
}

// ============================================================================
// List Structures
// ============================================================================

/** List item containing block content and optional nested lists */
export interface ADFListItem {
  type: 'listItem';
  content: BlockNode[];
}

/** Unordered bullet list */
export interface ADFBulletList {
  type: 'bulletList';
  content: ADFListItem[];
}

/** Ordered numbered list */
export interface ADFOrderedList {
  type: 'orderedList';
  content: ADFListItem[];
}

// ============================================================================
// Document Root and Node Unions
// ============================================================================

/** Union of all block-level node types */
export type BlockNode =
  | ADFParagraph
  | ADFHeading
  | ADFCodeBlock
  | ADFPanel
  | ADFBlockquote
  | ADFRule
  | ADFExpand
  | ADFLayoutSection
  | ADFExtension // Extension nodes (Miro, TOC, etc.)
  | ADFPageProperties // Page Properties macro (bodied extension)
  | ADFTableOfContents
  | ADFDecisionList
  | ADFTable
  | ADFBulletList
  | ADFOrderedList;

/** Generic ADF node (block or inline) */
export type ADFNode = BlockNode | InlineNode;

/** Root document structure */
export interface ADFDoc {
  version: 1; // ADF version (always 1 for current spec)
  type: 'doc';
  content: BlockNode[];
}

// ============================================================================
// Type Guards
// ============================================================================

/**
 * Check if a node is a block-level node
 */
export function isBlockNode(node: ADFNode): node is BlockNode {
  const blockTypes = [
    'paragraph',
    'heading',
    'codeBlock',
    'panel',
    'blockquote',
    'rule',
    'expand',
    'layoutSection',
    'extension', // TOC and Miro macros use extension
    'bodiedExtension', // Page Properties macro uses bodiedExtension
    'decisionList', // Decision list for capturing decisions
    'table',
    'bulletList',
    'orderedList',
  ];
  return blockTypes.includes(node.type);
}

/**
 * Check if a node is an inline node
 */
export function isInlineNode(node: ADFNode): node is InlineNode {
  const inlineTypes = ['text', 'hardBreak', 'status', 'date', 'mention'];
  return inlineTypes.includes(node.type);
}

/**
 * Validate heading level is within range 1-6
 */
export function isValidHeadingLevel(
  level: number
): level is 1 | 2 | 3 | 4 | 5 | 6 {
  return level >= 1 && level <= 6;
}

/**
 * Validate panel type is a valid value
 */
export function isValidPanelType(
  type: string
): type is 'info' | 'note' | 'warning' | 'success' | 'error' {
  return ['info', 'note', 'warning', 'success', 'error'].includes(type);
}

/**
 * Validate status color is a valid value
 */
export function isValidStatusColor(
  color: string
): color is 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral' {
  return ['blue', 'green', 'red', 'yellow', 'purple', 'neutral'].includes(
    color
  );
}
