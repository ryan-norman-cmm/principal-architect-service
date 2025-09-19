/**
 * Injection tokens for interface-based dependencies
 * Following NestJS best practices for custom providers
 */

export const INJECTION_TOKENS = {
  // Database-related tokens
  DATABASE_CONNECTION: Symbol('DATABASE_CONNECTION'),
  DATABASE_CONFIG: Symbol('DATABASE_CONFIG'),

  // Service interface tokens
  TECHNICAL_REQUIREMENTS_REPOSITORY: Symbol(
    'TECHNICAL_REQUIREMENTS_REPOSITORY'
  ),
  HEALTH_CHECK_SERVICE: Symbol('HEALTH_CHECK_SERVICE'),

  // Configuration tokens
  APP_CONFIG: Symbol('APP_CONFIG'),
  LOGGING_CONFIG: Symbol('LOGGING_CONFIG'),
} as const;

export type InjectionToken =
  (typeof INJECTION_TOKENS)[keyof typeof INJECTION_TOKENS];
