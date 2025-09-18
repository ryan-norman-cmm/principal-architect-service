#!/usr/bin/env node

// Get user prompt from environment variable set by Claude Code
const userPrompt = process.env.CLAUDE_USER_PROMPT || '';

console.log('🔍 User Prompt Security Check');

// Basic security checks
const securityChecks = [
  {
    name: 'Credential Exposure',
    patterns: [
      /password.*[:=]/i,
      /api.key.*[:=]/i,
      /secret.*[:=]/i,
      /token.*[:=]/i,
    ],
    severity: 'critical',
    message: '🔐 SECURITY VIOLATION: Credentials detected in user prompt',
  },
  {
    name: 'Production System References',
    patterns: [/production|prod/i, /live.*system/i, /real.*environment/i],
    severity: 'warning',
    message: '⚠️  CAUTION: Production system references detected',
  },
];

// Development guidance
const developmentGuidance = [
  {
    keywords: ['docker', 'compose', 'environment'],
    message: '🐳 Environment: Ensure secrets are in .env files, not committed',
  },
  {
    keywords: ['database', 'postgres'],
    message: '🗄️  Database: Use encrypted connections and secure credentials',
  },
  {
    keywords: ['api', 'endpoint', 'service'],
    message:
      '🔗 API Security: Implement proper authentication and authorization',
  },
];

let hasViolations = false;
let hasWarnings = false;

// Run security checks
securityChecks.forEach(check => {
  const violations = check.patterns.filter(pattern => pattern.test(userPrompt));

  if (violations.length > 0) {
    console.log(`❌ ${check.message}`);
    console.log(
      `   Pattern(s) matched: ${violations.length} potential issue(s)`
    );

    if (check.severity === 'critical') {
      hasViolations = true;
    } else {
      hasWarnings = true;
    }
  }
});

// Provide contextual guidance
const promptLower = userPrompt.toLowerCase();

developmentGuidance.forEach(guidance => {
  if (guidance.keywords.some(keyword => promptLower.includes(keyword))) {
    console.log(`🔒 ${guidance.message}`);
  }
});

// Quality reminders for development tasks
if (
  promptLower.includes('implement') ||
  promptLower.includes('create') ||
  promptLower.includes('build')
) {
  console.log('\\n⚡ Quality Reminders:');
  console.log('   • Write tests for new functionality');
  console.log('   • Follow existing code patterns and conventions');
  console.log('   • Run lint and type checks before committing');
  console.log('   • Use descriptive commit messages');
}

// Final security verdict
if (hasViolations) {
  console.log('\\n🛑 SECURITY FAILURE: Critical violations detected');
  console.log(
    'Please revise your request to remove sensitive information before proceeding.'
  );
  process.exit(1);
} else if (hasWarnings) {
  console.log(
    '\\n⚠️  SECURITY WARNINGS: Please review and confirm the request is appropriate'
  );
} else {
  console.log('\\n✅ Security check passed - ready to proceed');
}

process.exit(0);
