/**
 * Enum representing the status of a dependency in an ADR.
 *
 * Dependencies should only be captured when the ADR reaches a decision state
 * (approved, rejected, or superseded). Draft ADRs should not have dependencies
 * as they represent undecided architectural decisions.
 */
export enum DependencyStatus {
  /**
   * PENDING - The dependency is identified but not yet addressed.
   *
   * Use when:
   * - A dependency has been identified during decision-making
   * - Work on the dependency has not started yet
   * - The dependency is waiting to be prioritized or scheduled
   */
  PENDING = 'pending',

  /**
   * IN_PROGRESS - The dependency is currently being worked on.
   *
   * Use when:
   * - Active development or implementation is underway
   * - The dependency is being addressed by a team or individual
   * - Work has started but is not yet complete
   */
  IN_PROGRESS = 'in_progress',

  /**
   * RESOLVED - The dependency has been successfully addressed.
   *
   * Use when:
   * - The dependency has been fully implemented or satisfied
   * - All requirements related to the dependency are met
   * - The dependency no longer blocks or affects the ADR
   */
  RESOLVED = 'resolved',

  /**
   * BLOCKED - The dependency cannot be addressed due to external factors.
   *
   * Use when:
   * - Work is stopped due to external blockers
   * - Another team or system must act first
   * - Technical or organizational constraints prevent progress
   */
  BLOCKED = 'blocked',

  /**
   * DEFERRED - The dependency has been intentionally postponed.
   *
   * Use when:
   * - The dependency is acknowledged but deprioritized
   * - The team has decided to address it at a later date
   * - The dependency is not critical for the current implementation
   */
  DEFERRED = 'deferred',
}

/**
 * Map dependency statuses to Confluence status lozenge colors
 * Colors supported by Confluence: blue, green, red, yellow, purple, neutral
 */
export const DEPENDENCY_STATUS_COLORS: Record<
  DependencyStatus,
  'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral'
> = {
  [DependencyStatus.PENDING]: 'neutral',
  [DependencyStatus.IN_PROGRESS]: 'blue',
  [DependencyStatus.RESOLVED]: 'green',
  [DependencyStatus.BLOCKED]: 'red',
  [DependencyStatus.DEFERRED]: 'yellow',
};

/**
 * Get all valid dependency status values as an array
 */
export function getDependencyStatusValues(): string[] {
  return Object.values(DependencyStatus);
}
