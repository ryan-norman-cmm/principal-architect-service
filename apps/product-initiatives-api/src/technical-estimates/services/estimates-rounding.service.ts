import { Injectable } from '@nestjs/common';

export interface RoundedEstimate {
  value: number;
  unit: 'weeks' | 'months' | 'quarters';
  displayString: string;
}

/**
 * Service for applying intelligent rounding rules to technical estimates.
 *
 * Rounding Rules:
 * - Rule 1: < 8 weeks (< 2 months) → round up to nearest 2-week increment
 * - Rule 2: 8-26 weeks (2-6 months) → conditional rounding
 *   - If 1 week over month boundary → round down
 *   - If 2+ weeks over month boundary → round up
 * - Rule 3: 26+ weeks (6+ months) → round to nearest quarter
 *
 * These rules optimize estimates for planning cycles and sprint allocation.
 */
@Injectable()
export class EstimatesRoundingService {
  private readonly WEEKS_PER_MONTH = 4.33; // Average: 52 weeks / 12 months
  private readonly WEEKS_PER_QUARTER = 13; // 13 weeks per quarter

  /**
   * Apply rounding rules to a week total
   *
   * @param weeks The precise week total
   * @returns Rounded estimate with display unit and description
   */
  roundEstimate(weeks: number): RoundedEstimate {
    // Rule 1: < 8 weeks → round up to nearest 2-week increment
    if (weeks < 8) {
      const roundedWeeks = Math.ceil(weeks / 2) * 2;
      return {
        value: roundedWeeks,
        unit: 'weeks',
        displayString: `${roundedWeeks} week${roundedWeeks !== 1 ? 's' : ''}`,
      };
    }

    // Rule 2: 8-26 weeks → conditional monthly rounding
    if (weeks >= 8 && weeks < 26) {
      const months = weeks / this.WEEKS_PER_MONTH;
      const wholeMonths = Math.floor(months);
      const remainderWeeks = weeks - wholeMonths * this.WEEKS_PER_MONTH;

      // If less than 2 weeks over month boundary, round down
      if (remainderWeeks < 2 * (this.WEEKS_PER_MONTH / 4)) {
        return {
          value: wholeMonths,
          unit: 'months',
          displayString: `${wholeMonths} month${wholeMonths !== 1 ? 's' : ''}`,
        };
      }

      // Otherwise, round up
      const roundedMonths = wholeMonths + 1;
      return {
        value: roundedMonths,
        unit: 'months',
        displayString: `${roundedMonths} month${
          roundedMonths !== 1 ? 's' : ''
        }`,
      };
    }

    // Rule 3: 26+ weeks → round to nearest quarter
    const quarters = weeks / this.WEEKS_PER_QUARTER;
    const roundedQuarters = Math.round(quarters);
    return {
      value: roundedQuarters,
      unit: 'quarters',
      displayString: `${roundedQuarters} quarter${
        roundedQuarters !== 1 ? 's' : ''
      }`,
    };
  }

  /**
   * Get human-readable description of which rounding rule was applied
   *
   * @param weeks The precise week total
   * @returns Description of the rounding rule used
   */
  getRoundingRuleDescription(weeks: number): string {
    if (weeks < 8) {
      return '<2 months: rounded up to nearest 2-week increment';
    }

    if (weeks >= 8 && weeks < 26) {
      const months = weeks / this.WEEKS_PER_MONTH;
      const wholeMonths = Math.floor(months);
      const remainderWeeks = weeks - wholeMonths * this.WEEKS_PER_MONTH;

      if (remainderWeeks < 2 * (this.WEEKS_PER_MONTH / 4)) {
        return '2-6 months: rounded down (less than 2 weeks over month boundary)';
      }
      return '2-6 months: rounded up (2+ weeks over month boundary)';
    }

    return '6+ months: rounded to nearest quarter';
  }

  /**
   * Convert weeks to months for display purposes
   *
   * @param weeks Number of weeks
   * @returns Number of months (fractional)
   */
  weeksToMonths(weeks: number): number {
    return weeks / this.WEEKS_PER_MONTH;
  }

  /**
   * Convert weeks to quarters for display purposes
   *
   * @param weeks Number of weeks
   * @returns Number of quarters (fractional)
   */
  weeksToQuarters(weeks: number): number {
    return weeks / this.WEEKS_PER_QUARTER;
  }
}
