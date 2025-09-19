#!/usr/bin/env node

const toolName = process.env.CLAUDE_TOOL_NAME;
const toolParams = process.env.CLAUDE_TOOL_PARAMS;

console.log(`🔍 Pre-Tool Check: ${toolName}`);

// Universal safety and quality checks
const safetyChecks = {
  Bash: {
    patterns: [
      {
        pattern: /rm\s+-rf\s+\//,
        message: '🚨 DANGER: Destructive root filesystem operation',
      },
      {
        pattern: /sudo|su\s/,
        message: '⚠️  SECURITY: Elevated privilege operation detected',
      },
      {
        pattern:
          /(password|secret|key|token)\s*=|export\s+(.*_PASSWORD|.*_SECRET|.*_KEY|.*_TOKEN)/,
        message: '🔐 SECURITY: Potential credential exposure detected',
      },
      {
        pattern: /nx serve.*principal-architect-service/,
        message: '🚀 NX Serve: Running server startup quality check',
        isWarning: true,
      },
    ],
  },
  MultiEdit: {
    patterns: [
      {
        pattern: /enforceBuildableLibDependency.*true/,
        message:
          '⚠️  NX Module Boundaries: Consider setting to false for source libraries',
        isWarning: true,
      },
      {
        pattern:
          /import.*@principal-architect-service\/technical-requirements-models/,
        message:
          '📦 Library Import: Using dynamic schema library - ensure proper configuration',
        isWarning: true,
      },
    ],
  },
  Edit: {
    patterns: [
      {
        pattern: /(password|secret|api.key|token)\s*[:=]/,
        message: '🔐 SECURITY: Hardcoded credentials detected',
      },
    ],
  },
  Write: {
    patterns: [
      {
        pattern: /(password|secret|api.key|token)\s*[:=]/,
        message: '🔐 SECURITY: Hardcoded credentials detected',
      },
    ],
  },
};

// Run safety checks for the current tool
if (safetyChecks[toolName] && toolParams) {
  const checks = safetyChecks[toolName];

  for (const check of checks.patterns) {
    if (check.pattern.test(toolParams)) {
      if (check.isWarning) {
        console.log(`⚠️  ${check.message}`);
      } else {
        console.log(`❌ ${check.message}`);
        console.log('🛑 Pre-tool check failed - please review the operation');
        process.exit(1);
      }
    }
  }
}

console.log('✅ Pre-tool validation passed');
process.exit(0);
