/**
 * ADF Validator - Schema Validation for ADF Documents
 *
 * Validates ADF documents against the Atlassian Document Format specification
 * to prevent malformed content from being sent to Confluence API.
 *
 * @example
 * const validator = new ADFValidator();
 * const result = validator.validate(adfDoc);
 * if (!result.valid) {
 *   console.error('Validation errors:', result.errors);
 * }
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
// Note: 'any' types are necessary in this file for runtime validation
// of potentially malformed input that doesn't conform to ADF types

import {
  isBlockNode,
  isInlineNode,
  isValidHeadingLevel,
  isValidPanelType,
  isValidStatusColor,
  type ADFDoc,
  type ADFNode,
} from './types';

/**
 * Validation error with context
 */
export interface ValidationError {
  /** Path to the invalid node (e.g., "content[0].content[1]") */
  path: string;
  /** Human-readable error message */
  message: string;
  /** Expected value or type */
  expected: string;
  /** Received value or type */
  received: string;
}

/**
 * Validation result with errors
 */
export interface ValidationResult {
  /** Whether the document is valid */
  valid: boolean;
  /** Array of validation errors (empty if valid) */
  errors: ValidationError[];
}

/**
 * ADF Document Validator
 */
export class ADFValidator {
  private errors: ValidationError[] = [];
  private statusLocalIds: Set<string> = new Set();

  /**
   * Validate an ADF document
   */
  validate(doc: ADFDoc): ValidationResult {
    this.errors = [];
    this.statusLocalIds = new Set();

    // Handle null/undefined
    if (doc === null) {
      this.addError('', 'Document cannot be null', 'ADFDoc', 'null');
      return this.getResult();
    }

    if (doc === undefined) {
      this.addError('', 'Document cannot be undefined', 'ADFDoc', 'undefined');
      return this.getResult();
    }

    // Validate root document structure
    this.validateDocumentStructure(doc);

    // Validate content array
    if (Array.isArray(doc.content)) {
      this.validateBlockContent(doc.content, 'content');
    }

    return this.getResult();
  }

  /**
   * Validate root document structure
   */
  private validateDocumentStructure(doc: any): void {
    // Check version
    if (doc.version === undefined) {
      this.addError(
        '',
        'Document must have a version property',
        '1',
        'undefined'
      );
    } else if (doc.version !== 1) {
      this.addError('', 'Document version must be 1', '1', String(doc.version));
    }

    // Check type
    if (doc.type === undefined) {
      this.addError(
        '',
        'Document must have a type property',
        'doc',
        'undefined'
      );
    } else if (doc.type !== 'doc') {
      this.addError('', 'Document type must be "doc"', 'doc', String(doc.type));
    }

    // Check content
    if (doc.content === undefined) {
      this.addError(
        '',
        'Document must have a content array',
        'array',
        'undefined'
      );
    } else if (!Array.isArray(doc.content)) {
      this.addError(
        '',
        'Document content must be an array',
        'array',
        typeof doc.content
      );
    }
  }

  /**
   * Validate array of block nodes
   */
  private validateBlockContent(content: any[], path: string): void {
    content.forEach((node, index) => {
      const nodePath = `${path}[${index}]`;
      this.validateBlockNode(node, nodePath);
    });
  }

  /**
   * Validate a block node
   */
  private validateBlockNode(node: any, path: string): void {
    if (!node || typeof node !== 'object') {
      this.addError(path, 'Node must be an object', 'object', typeof node);
      return;
    }

    // Check if it's actually a block node
    if (node.type && !isBlockNode(node as ADFNode)) {
      this.addError(
        path,
        'Expected block node at document level',
        'block node',
        String(node.type)
      );
      return;
    }

    switch (node.type) {
      case 'paragraph':
        this.validateParagraph(node, path);
        break;
      case 'heading':
        this.validateHeading(node, path);
        break;
      case 'codeBlock':
        this.validateCodeBlock(node, path);
        break;
      case 'panel':
        this.validatePanel(node, path);
        break;
      case 'blockquote':
        this.validateBlockquote(node, path);
        break;
      case 'table':
        this.validateTable(node, path);
        break;
      case 'bulletList':
      case 'orderedList':
        this.validateList(node, path);
        break;
      case 'expand':
        this.validateExpand(node, path);
        break;
      case 'layoutSection':
        this.validateLayoutSection(node, path);
        break;
      case 'extension':
      case 'bodiedExtension':
        this.validateExtension(node, path);
        break;
      case 'decisionList':
        this.validateDecisionList(node, path);
        break;
      case 'rule':
        // Rule has no content or attrs to validate
        break;
      default:
        this.addError(
          path,
          `Unknown block node type: ${node.type}`,
          'known type',
          node.type
        );
    }
  }

  /**
   * Validate paragraph node
   */
  private validateParagraph(node: any, path: string): void {
    if (!Array.isArray(node.content)) {
      this.addError(
        path,
        'Paragraph must have content array',
        'array',
        typeof node.content
      );
      return;
    }

    this.validateInlineContent(node.content, `${path}.content`);
  }

  /**
   * Validate inline content array
   */
  private validateInlineContent(content: any[], path: string): void {
    content.forEach((node, index) => {
      const nodePath = `${path}[${index}]`;
      this.validateInlineNode(node, nodePath);
    });
  }

  /**
   * Validate an inline node
   */
  private validateInlineNode(node: any, path: string): void {
    if (!node || typeof node !== 'object') {
      this.addError(
        path,
        'Inline node must be an object',
        'object',
        typeof node
      );
      return;
    }

    // Check if it's actually an inline node
    if (node.type && !isInlineNode(node as ADFNode)) {
      this.addError(
        path,
        'Expected inline node inside paragraph',
        'inline node',
        String(node.type)
      );
      return;
    }

    switch (node.type) {
      case 'text':
        this.validateText(node, path);
        break;
      case 'status':
        this.validateStatus(node, path);
        break;
      case 'date':
        this.validateDate(node, path);
        break;
      case 'mention':
        this.validateMention(node, path);
        break;
      case 'hardBreak':
        // Hard break has no properties to validate
        break;
      default:
        this.addError(
          path,
          `Unknown inline node type: ${node.type}`,
          'known type',
          node.type
        );
    }
  }

  /**
   * Validate text node
   */
  private validateText(node: any, path: string): void {
    if (node.text === undefined) {
      this.addError(
        path,
        'Text node must have text property',
        'string',
        'undefined'
      );
    } else if (typeof node.text !== 'string') {
      this.addError(
        path,
        'Text property must be a string',
        'string',
        typeof node.text
      );
    }

    // Validate marks if present
    if (node.marks !== undefined) {
      if (!Array.isArray(node.marks)) {
        this.addError(
          path,
          'Marks must be an array',
          'array',
          typeof node.marks
        );
      }
    }
  }

  /**
   * Validate status node
   */
  private validateStatus(node: any, path: string): void {
    if (!node.attrs) {
      this.addError(
        path,
        'Status must have attrs property',
        'object',
        'undefined'
      );
      return;
    }

    // Validate text
    if (node.attrs.text === undefined) {
      this.addError(
        path,
        'Status must have text attribute',
        'string',
        'undefined'
      );
    }

    // Validate color
    if (node.attrs.color === undefined) {
      this.addError(
        path,
        'Status must have color attribute',
        'string',
        'undefined'
      );
    } else if (!isValidStatusColor(node.attrs.color)) {
      this.addError(
        path,
        'Status color must be one of: blue, green, red, yellow, purple, neutral',
        'valid color',
        node.attrs.color
      );
    }

    // Validate localId
    if (node.attrs.localId === undefined) {
      this.addError(
        path,
        'Status must have localId attribute',
        'string',
        'undefined'
      );
    } else {
      // Check for duplicate localIds
      if (this.statusLocalIds.has(node.attrs.localId)) {
        this.addError(
          path,
          `Duplicate status localId: ${node.attrs.localId}`,
          'unique localId',
          node.attrs.localId
        );
      } else {
        this.statusLocalIds.add(node.attrs.localId);
      }
    }
  }

  /**
   * Validate date node
   */
  private validateDate(node: any, path: string): void {
    if (!node.attrs) {
      this.addError(
        path,
        'Date must have attrs property',
        'object',
        'undefined'
      );
      return;
    }

    if (node.attrs.timestamp === undefined) {
      this.addError(
        path,
        'Date must have timestamp attribute',
        'string',
        'undefined'
      );
    } else if (typeof node.attrs.timestamp !== 'string') {
      this.addError(
        path,
        'Date timestamp must be a string',
        'string',
        typeof node.attrs.timestamp
      );
    }
  }

  /**
   * Validate mention node
   */
  private validateMention(node: any, path: string): void {
    if (!node.attrs) {
      this.addError(
        path,
        'Mention must have attrs property',
        'object',
        'undefined'
      );
      return;
    }

    if (node.attrs.id === undefined) {
      this.addError(
        path,
        'Mention must have id attribute (user ID)',
        'string',
        'undefined'
      );
    } else if (typeof node.attrs.id !== 'string') {
      this.addError(
        path,
        'Mention id must be a string',
        'string',
        typeof node.attrs.id
      );
    }

    // text and accessLevel are optional
    if (node.attrs.text !== undefined && typeof node.attrs.text !== 'string') {
      this.addError(
        path,
        'Mention text must be a string if provided',
        'string',
        typeof node.attrs.text
      );
    }
  }

  /**
   * Validate heading node
   */
  private validateHeading(node: any, path: string): void {
    if (!node.attrs) {
      this.addError(
        path,
        'Heading must have attrs property',
        'object',
        'undefined'
      );
      return;
    }

    if (node.attrs.level === undefined) {
      this.addError(
        path,
        'Heading must have level attribute (1-6)',
        '1-6',
        'undefined'
      );
    } else if (!isValidHeadingLevel(node.attrs.level)) {
      this.addError(
        path,
        'Heading level must be between 1-6',
        '1-6',
        String(node.attrs.level)
      );
    }

    if (!Array.isArray(node.content)) {
      this.addError(
        path,
        'Heading must have content array',
        'array',
        typeof node.content
      );
    } else {
      this.validateInlineContent(node.content, `${path}.content`);
    }
  }

  /**
   * Validate code block node
   */
  private validateCodeBlock(node: any, path: string): void {
    if (!node.attrs) {
      this.addError(
        path,
        'CodeBlock must have attrs property',
        'object',
        'undefined'
      );
      return;
    }

    if (!Array.isArray(node.content)) {
      this.addError(
        path,
        'CodeBlock must have content array',
        'array',
        typeof node.content
      );
    } else if (node.content.length > 0 && node.content[0].type !== 'text') {
      this.addError(
        path,
        'CodeBlock content must contain text nodes',
        'text',
        node.content[0].type
      );
    }
  }

  /**
   * Validate panel node
   */
  private validatePanel(node: any, path: string): void {
    if (!node.attrs) {
      this.addError(
        path,
        'Panel must have attrs property',
        'object',
        'undefined'
      );
      return;
    }

    if (node.attrs.panelType === undefined) {
      this.addError(
        path,
        'Panel must have panelType attribute',
        'string',
        'undefined'
      );
    } else if (!isValidPanelType(node.attrs.panelType)) {
      this.addError(
        path,
        'Invalid panelType - must be one of: info, note, warning, success, error',
        'valid panelType',
        node.attrs.panelType
      );
    }

    if (!Array.isArray(node.content)) {
      this.addError(
        path,
        'Panel must have content array',
        'array',
        typeof node.content
      );
    } else {
      this.validateBlockContent(node.content, `${path}.content`);
    }
  }

  /**
   * Validate blockquote node
   */
  private validateBlockquote(node: any, path: string): void {
    if (!Array.isArray(node.content)) {
      this.addError(
        path,
        'Blockquote must have content array',
        'array',
        typeof node.content
      );
    } else {
      this.validateBlockContent(node.content, `${path}.content`);
    }
  }

  /**
   * Validate expand node
   */
  private validateExpand(node: any, path: string): void {
    if (!node.attrs) {
      this.addError(
        path,
        'Expand must have attrs property',
        'object',
        'undefined'
      );
      return;
    }

    if (node.attrs.title === undefined) {
      this.addError(
        path,
        'Expand must have title attribute',
        'string',
        'undefined'
      );
    }

    if (!Array.isArray(node.content)) {
      this.addError(
        path,
        'Expand must have content array',
        'array',
        typeof node.content
      );
    } else {
      this.validateBlockContent(node.content, `${path}.content`);
    }
  }

  /**
   * Validate layout section node (multi-column layout)
   */
  private validateLayoutSection(node: any, path: string): void {
    if (!Array.isArray(node.content)) {
      this.addError(
        path,
        'Layout section must have content array',
        'array',
        typeof node.content
      );
      return;
    }

    if (node.content.length === 0) {
      this.addError(
        path,
        'Layout section must have at least one column',
        'non-empty array',
        'empty array'
      );
      return;
    }

    node.content.forEach((column: any, index: number) => {
      const columnPath = `${path}.content[${index}]`;
      this.validateLayoutColumn(column, columnPath);
    });
  }

  /**
   * Validate layout column node
   */
  private validateLayoutColumn(node: any, path: string): void {
    if (node.type !== 'layoutColumn') {
      this.addError(
        path,
        'Layout section content must be layoutColumn nodes',
        'layoutColumn',
        node.type
      );
      return;
    }

    // Validate width if present
    if (node.attrs?.width !== undefined) {
      const { width } = node.attrs;
      if (typeof width !== 'number' || width < 0 || width > 100) {
        this.addError(
          `${path}.attrs.width`,
          'Column width must be number between 0 and 100',
          '0-100',
          String(width)
        );
      }
    }

    if (!Array.isArray(node.content)) {
      this.addError(
        path,
        'Layout column must have content array',
        'array',
        typeof node.content
      );
      return;
    }

    this.validateBlockContent(node.content, `${path}.content`);
  }

  /**
   * Validate bodied extension node (used for TOC and other Confluence macros)
   */
  private validateExtension(node: any, path: string): void {
    // attrs is required for extension
    if (!node.attrs) {
      this.addError(
        `${path}.attrs`,
        'Extension must have attrs',
        'object',
        typeof node.attrs
      );
      return;
    }

    // Validate required attrs for extension
    if (!node.attrs.extensionType) {
      this.addError(
        `${path}.attrs.extensionType`,
        'Extension must have extensionType',
        'string',
        typeof node.attrs.extensionType
      );
    }

    if (!node.attrs.extensionKey) {
      this.addError(
        `${path}.attrs.extensionKey`,
        'Extension must have extensionKey',
        'string',
        typeof node.attrs.extensionKey
      );
    }

    // Special validation for page properties extension
    // Validate if it looks like it's trying to be a page properties extension
    const looksLikePageProperties =
      (node.attrs.extensionKey === 'details' ||
        (node.content &&
          Array.isArray(node.content) &&
          node.content.length > 0 &&
          node.content[0]?.type === 'table')) &&
      node.attrs.extensionType === 'com.atlassian.confluence.macro.core';

    if (looksLikePageProperties) {
      this.validatePageProperties(node, path);
    }

    // Extension nodes (unlike bodiedExtension) do not have a content array
    // They are self-contained within the attrs structure
  }

  /**
   * Validate page properties extension
   *
   * Page properties are a special type of extension that display structured metadata
   * in a table format. They use extensionKey='details' and must contain a table with
   * exactly 2 cells per row (property name and value).
   *
   * @param node - Extension node to validate
   * @param path - JSONPath to this node for error reporting
   */
  private validatePageProperties(node: any, path: string): void {
    // Validate extension attributes
    if (node.attrs.extensionKey !== 'details') {
      this.addError(
        `${path}.attrs.extensionKey`,
        'Page properties must use extensionKey "details"',
        'details',
        node.attrs.extensionKey
      );
    }

    if (node.attrs.extensionType !== 'com.atlassian.confluence.macro.core') {
      this.addError(
        `${path}.attrs.extensionType`,
        'Page properties must use extensionType "com.atlassian.confluence.macro.core"',
        'com.atlassian.confluence.macro.core',
        node.attrs.extensionType
      );
    }

    // Validate content (must have table)
    if (!node.content || node.content.length === 0) {
      this.addError(
        `${path}.content`,
        'Page properties must contain a table',
        'array with table',
        'empty or missing'
      );
      return;
    }

    const table = node.content[0];
    if (table.type !== 'table') {
      this.addError(
        `${path}.content[0]`,
        'Page properties content must be a table',
        'table',
        table.type
      );
      return;
    }

    // Validate table has rows
    if (!table.content || table.content.length === 0) {
      this.addError(
        `${path}.content[0].content`,
        'Page properties table must have at least one row',
        'array with rows',
        'empty'
      );
      return;
    }

    // Validate each row has 2 cells (header + data)
    table.content.forEach((row: any, rowIndex: number) => {
      if (row.content.length !== 2) {
        this.addError(
          `${path}.content[0].content[${rowIndex}]`,
          'Page property row must have exactly 2 cells (name and value)',
          '2 cells',
          `${row.content.length} cells`
        );
      }

      // Validate property name (header) not empty
      const headerCell = row.content[0];
      if (headerCell.type === 'tableHeader') {
        const paragraph = headerCell.content?.[0];
        const textNode = paragraph?.content?.[0];
        if (!textNode || textNode.type !== 'text' || !textNode.text.trim()) {
          this.addError(
            `${path}.content[0].content[${rowIndex}].content[0]`,
            'Page property name cannot be empty',
            'non-empty text',
            'empty or missing'
          );
        }
      }
    });
  }

  /**
   * Validate table node
   */
  private validateTable(node: any, path: string): void {
    if (!node.attrs) {
      this.addError(
        path,
        'Table must have attrs property',
        'object',
        'undefined'
      );
      return;
    }

    if (!Array.isArray(node.content)) {
      this.addError(
        path,
        'Table must have content array',
        'array',
        typeof node.content
      );
    } else {
      node.content.forEach((row: any, index: number) => {
        this.validateTableRow(row, `${path}.content[${index}]`);
      });
    }
  }

  /**
   * Validate table row
   */
  private validateTableRow(node: any, path: string): void {
    if (node.type !== 'tableRow') {
      this.addError(
        path,
        'Table content must be tableRow nodes',
        'tableRow',
        node.type
      );
      return;
    }

    if (!Array.isArray(node.content)) {
      this.addError(
        path,
        'TableRow must have content array',
        'array',
        typeof node.content
      );
    } else {
      node.content.forEach((cell: any, index: number) => {
        this.validateTableCell(cell, `${path}.content[${index}]`);
      });
    }
  }

  /**
   * Validate table cell or header
   */
  private validateTableCell(node: any, path: string): void {
    if (node.type !== 'tableCell' && node.type !== 'tableHeader') {
      this.addError(
        path,
        'TableRow content must be tableCell or tableHeader',
        'tableCell|tableHeader',
        node.type
      );
      return;
    }

    if (!Array.isArray(node.content)) {
      this.addError(
        path,
        'Table cell must have content array',
        'array',
        typeof node.content
      );
    } else {
      this.validateBlockContent(node.content, `${path}.content`);
    }
  }

  /**
   * Validate list node (bullet or ordered)
   */
  private validateList(node: any, path: string): void {
    if (!Array.isArray(node.content)) {
      this.addError(
        path,
        'List must have content array',
        'array',
        typeof node.content
      );
    } else {
      node.content.forEach((item: any, index: number) => {
        this.validateListItem(item, `${path}.content[${index}]`);
      });
    }
  }

  /**
   * Validate list item
   */
  private validateListItem(node: any, path: string): void {
    if (node.type !== 'listItem') {
      this.addError(
        path,
        'List content must be listItem nodes',
        'listItem',
        node.type
      );
      return;
    }

    if (!Array.isArray(node.content)) {
      this.addError(
        path,
        'ListItem must have content array',
        'array',
        typeof node.content
      );
    } else {
      this.validateBlockContent(node.content, `${path}.content`);
    }
  }

  /**
   * Add validation error
   */
  private addError(
    path: string,
    message: string,
    expected: string,
    received: string
  ): void {
    this.errors.push({
      path,
      message,
      expected,
      received,
    });
  }

  /**
   * Get validation result
   */
  /**
   * Validate decision list node
   */
  private validateDecisionList(node: any, path: string): void {
    // attrs is required with localId
    if (!node.attrs) {
      this.addError(
        `${path}.attrs`,
        'DecisionList must have attrs',
        'object',
        typeof node.attrs
      );
      return;
    }

    if (!node.attrs.localId || typeof node.attrs.localId !== 'string') {
      this.addError(
        `${path}.attrs.localId`,
        'DecisionList must have localId',
        'string',
        typeof node.attrs.localId
      );
    }

    // content must be array of decisionItem nodes
    if (!Array.isArray(node.content)) {
      this.addError(
        `${path}.content`,
        'DecisionList must have content array',
        'array',
        typeof node.content
      );
      return;
    }

    node.content.forEach((item: any, index: number) => {
      this.validateDecisionItem(item, `${path}.content[${index}]`);
    });
  }

  /**
   * Validate decision item node
   */
  private validateDecisionItem(node: any, path: string): void {
    if (node.type !== 'decisionItem') {
      this.addError(
        path,
        'DecisionList content must contain decisionItem nodes',
        'decisionItem',
        node.type
      );
      return;
    }

    // attrs is required with localId and state
    if (!node.attrs) {
      this.addError(
        `${path}.attrs`,
        'DecisionItem must have attrs',
        'object',
        typeof node.attrs
      );
      return;
    }

    if (!node.attrs.localId || typeof node.attrs.localId !== 'string') {
      this.addError(
        `${path}.attrs.localId`,
        'DecisionItem must have localId',
        'string',
        typeof node.attrs.localId
      );
    }

    if (!node.attrs.state) {
      this.addError(
        `${path}.attrs.state`,
        'DecisionItem must have state',
        'string',
        typeof node.attrs.state
      );
    } else {
      const validStates = ['DECIDED', 'IN_PROGRESS', 'REJECTED'];
      if (!validStates.includes(node.attrs.state)) {
        this.addError(
          `${path}.attrs.state`,
          'DecisionItem state must be DECIDED, IN_PROGRESS, or REJECTED',
          'valid state',
          node.attrs.state
        );
      }
    }

    // content must be array of inline nodes
    if (!Array.isArray(node.content)) {
      this.addError(
        `${path}.content`,
        'DecisionItem must have content array',
        'array',
        typeof node.content
      );
      return;
    }

    this.validateInlineContent(node.content, `${path}.content`);
  }

  private getResult(): ValidationResult {
    return {
      valid: this.errors.length === 0,
      errors: this.errors,
    };
  }

  /**
   * Get errors from last validation
   */
  getErrors(): ValidationError[] {
    return this.errors;
  }
}
