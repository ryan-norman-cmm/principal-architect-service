/**
 * Confluence Wiki Markup Types
 *
 * Type definitions for wiki markup generation
 */

/**
 * Heading levels supported by Confluence wiki markup
 */
export enum HeadingLevel {
  H1 = 1,
  H2 = 2,
  H3 = 3,
  H4 = 4,
  H5 = 5,
  H6 = 6,
}

/**
 * Panel types for info/warning/note panels
 */
export enum PanelType {
  INFO = 'info',
  WARNING = 'warning',
  NOTE = 'note',
  TIP = 'tip',
  SUCCESS = 'success',
  ERROR = 'error',
}

/**
 * Status label colors
 */
export enum StatusColor {
  BLUE = 'blue',
  GREEN = 'green',
  RED = 'red',
  YELLOW = 'yellow',
  PURPLE = 'purple',
  GREY = 'grey',
}

/**
 * Text format types
 */
export enum TextFormat {
  BOLD = 'bold',
  ITALIC = 'italic',
  STRIKETHROUGH = 'strikethrough',
  MONOSPACE = 'monospace',
}

/**
 * Code block configuration
 */
export interface CodeBlockConfig {
  language?: string;
  title?: string;
  collapse?: boolean;
  linenumbers?: boolean;
}

/**
 * Table cell configuration
 */
export interface TableCell {
  content: string;
  backgroundColor?: string;
  header?: boolean;
}

/**
 * Table row
 */
export type TableRow = TableCell[];

/**
 * Link configuration
 */
export interface LinkConfig {
  text: string;
  url?: string;
  pageTitle?: string;
  anchor?: string;
}

/**
 * Status label configuration
 */
export interface StatusConfig {
  title: string;
  color: StatusColor;
  subtle?: boolean;
}

/**
 * Panel configuration
 */
export interface PanelConfig {
  type: PanelType;
  title?: string;
  content: string;
}

/**
 * Expand (collapsible) section configuration
 */
export interface ExpandConfig {
  title: string;
  content: string;
}

/**
 * Date format configuration
 */
export interface DateConfig {
  format?: string;
  date?: Date;
}

/**
 * Decision macro configuration
 */
export interface DecisionConfig {
  title?: string;
  content: string;
}
