#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const toolName = process.env.CLAUDE_TOOL_NAME;
const toolParams = process.env.CLAUDE_TOOL_PARAMS;
const toolResult = process.env.CLAUDE_TOOL_RESULT;
const workingDir = process.cwd();

console.log(`✅ Post-Tool Validation: ${toolName}`);

// Quality validation for different tool types
const qualityValidations = {
  Edit: validateCodeChanges,
  Write: validateNewFiles,
  MultiEdit: validateCodeChanges,
  Bash: validateBashOperations,
};

// Run quality validation based on tool type
if (qualityValidations[toolName]) {
  try {
    qualityValidations[toolName]();
  } catch (error) {
    console.log(`⚠️  Quality validation warning: ${error.message}`);
  }
}

// Check for common quality issues
performGeneralQualityChecks();

// Suggest next steps based on the operation
suggestNextSteps();

console.log('🎯 Post-tool validation completed');

function validateCodeChanges() {
  console.log('📝 Validating code changes...');

  // Check if TypeScript files were modified
  if (toolParams && /\.tsx?/.test(toolParams)) {
    console.log('💡 TypeScript files modified - consider running type check');
  }

  // Check if test files exist for modified source files
  if (
    toolParams &&
    /src\/.*\.(ts|tsx|js|jsx)/.test(toolParams) &&
    !/\.spec\.|\.test\./.test(toolParams)
  ) {
    const sourceFile = toolParams.match(/src\/.*\.(ts|tsx|js|jsx)/)?.[0];
    if (sourceFile) {
      const testFile = sourceFile.replace(/\.(ts|tsx|js|jsx)$/, '.spec.$1');
      if (!fs.existsSync(testFile)) {
        console.log(
          `💡 Consider adding tests for: ${path.basename(sourceFile)}`
        );
      }
    }
  }
}

function validateNewFiles() {
  console.log('📄 Validating new files...');

  if (toolParams && toolParams.includes('file_path')) {
    const filePath = toolParams.match(
      /file_path[\"']?:\s*[\"']([^\"']+)[\"']/
    )?.[1];

    if (filePath) {
      // Check file naming conventions
      if (
        /[A-Z]/.test(path.basename(filePath)) &&
        !filePath.includes('README')
      ) {
        console.log(
          '📁 File naming: Consider using kebab-case for consistency'
        );
      }

      // Check if new TypeScript files have proper exports
      if (filePath.endsWith('.ts') || filePath.endsWith('.tsx')) {
        if (fs.existsSync(filePath)) {
          const content = fs.readFileSync(filePath, 'utf-8');
          if (!content.includes('export') && !content.includes('declare')) {
            console.log(
              '📤 Consider adding exports to make this module reusable'
            );
          }
        }
      }
    }
  }
}

function validateBashOperations() {
  // Check if tests were run
  if (toolParams && /test|spec/.test(toolParams)) {
    console.log('🧪 Tests executed - check results above');

    if (toolResult && /failed|error|failing/i.test(toolResult)) {
      console.log('❌ Test failures detected - address before committing');
    }
  }

  // Check if build was run
  if (toolParams && /build/.test(toolParams)) {
    console.log('🏗️  Build executed - check for any warnings');

    if (toolResult && /error|failed/i.test(toolResult)) {
      console.log('❌ Build errors detected - fix before proceeding');
    }
  }

  // Check if lint was run
  if (toolParams && /lint/.test(toolParams)) {
    console.log('🔍 Linting executed - review any warnings');

    if (toolResult && /error|problems/i.test(toolResult)) {
      console.log('❌ Linting issues detected - fix before committing');
    }
  }
}

function performGeneralQualityChecks() {
  // Check git status for unstaged changes
  try {
    const gitStatus = execSync('git status --porcelain', {
      encoding: 'utf-8',
      cwd: workingDir,
    });

    if (gitStatus.trim()) {
      const modifiedFiles = gitStatus.split('\n').filter(line => line.trim());
      const hasUnstagedChanges = modifiedFiles.some(
        line => line.startsWith(' M') || line.startsWith('??')
      );

      if (hasUnstagedChanges) {
        console.log(
          '📝 Unstaged changes detected - consider reviewing with git diff'
        );
      }
    }
  } catch (error) {
    // Git not available or not a git repo
  }

  // Check for package.json changes
  try {
    const gitDiff = execSync('git diff HEAD package.json', {
      encoding: 'utf-8',
      cwd: workingDir,
    });

    if (gitDiff.trim()) {
      console.log('📦 package.json modified - consider running npm install');
    }
  } catch (error) {
    // No package.json changes or git not available
  }
}

function suggestNextSteps() {
  console.log('💡 Suggested next steps:');

  const suggestions = [];

  if (fs.existsSync(path.join(workingDir, 'nx.json'))) {
    suggestions.push(
      'Run affected commands: npx nx affected:test, npx nx affected:build'
    );
  }

  if (fs.existsSync(path.join(workingDir, '.husky'))) {
    suggestions.push(
      'Pre-commit hooks are configured - they will run on commit'
    );
  }

  if (suggestions.length > 0) {
    suggestions.forEach((suggestion, index) => {
      console.log(`   ${index + 1}. ${suggestion}`);
    });
  } else {
    console.log('   • Review changes and test functionality');
    console.log('   • Run quality checks: lint, test, build');
    console.log('   • Commit changes with descriptive message');
  }
}
