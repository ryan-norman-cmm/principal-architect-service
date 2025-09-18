#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('\n**Claude Code Session Started**');
console.log('-------------------------------\n');

const workingDir = process.cwd();
const projectName = path.basename(workingDir);

// Detect project type and configuration
const projectInfo = analyzeProject();

console.log(`# Project: ${projectName}`);
console.log(`## Type: ${projectInfo.type}`);

// Display project-specific context and standards
displayProjectContext(projectInfo);

// Show quality standards and workflow reminders
displayQualityStandards(projectInfo);

// Show available commands and shortcuts
displayAvailableCommands(projectInfo);

console.log('\nReady for development work!\n');

function analyzeProject() {
  const info = {
    type: 'Node.js Project',
    hasNx: false,
    hasTypeScript: false,
    hasDocker: false,
    hasTests: false,
    technologies: [],
  };

  // Check for NX workspace
  if (fs.existsSync(path.join(workingDir, 'nx.json'))) {
    info.hasNx = true;
    info.type = 'NX Monorepo';
    info.technologies.push('NX');
  }

  // Check for package.json and dependencies
  const packageJsonPath = path.join(workingDir, 'package.json');
  if (fs.existsSync(packageJsonPath)) {
    try {
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

      // Check for TypeScript
      if (
        packageJson.devDependencies?.typescript ||
        packageJson.dependencies?.typescript
      ) {
        info.hasTypeScript = true;
        info.technologies.push('TypeScript');
      }

      // Check for testing frameworks
      const allDeps = {
        ...packageJson.dependencies,
        ...packageJson.devDependencies,
      };
      if (
        Object.keys(allDeps).some(
          dep =>
            dep.includes('jest') ||
            dep.includes('vitest') ||
            dep.includes('test')
        )
      ) {
        info.hasTests = true;
        info.technologies.push('Testing');
      }
    } catch (error) {
      // Invalid package.json
    }
  }

  // Check for Docker
  if (
    fs.existsSync(path.join(workingDir, 'docker-compose.yml')) ||
    fs.existsSync(path.join(workingDir, 'Dockerfile'))
  ) {
    info.hasDocker = true;
    info.technologies.push('Docker');
  }

  return info;
}

function displayProjectContext(projectInfo) {
  console.log('\nProject Context');

  if (projectInfo.technologies.length > 0) {
    console.log(`   • Technologies: ${projectInfo.technologies.join(', ')}`);
  }

  if (projectInfo.hasNx) {
    console.log('   • NX Monorepo with affected change detection');
  }

  if (projectInfo.hasTypeScript) {
    console.log('   • TypeScript enabled - type checking available');
  }

  if (projectInfo.hasDocker) {
    console.log('   • Docker containerization available');
  }

  if (projectInfo.hasTests) {
    console.log('   • Testing framework configured');
  }
}

function displayQualityStandards(projectInfo) {
  console.log('\n## Quality Standards');
  console.log('   • Run lint, test, build before committing');
  console.log('   • Follow existing code patterns and conventions');
  console.log('   • Write descriptive commit messages');
  console.log('   • Keep changes focused and atomic');

  if (projectInfo.hasNx) {
    console.log('   • Use affected commands for efficient testing');
  }

  if (projectInfo.hasTypeScript) {
    console.log('   • Maintain TypeScript type safety');
  }
}

function displayAvailableCommands(projectInfo) {
  console.log('\n## Common Commands');

  if (projectInfo.hasNx) {
    console.log('   • npx nx serve <app> - Start development server');
    console.log('   • npx nx build <app> - Build application');
    console.log('   • npx nx test <app> - Run tests');
    console.log('   • npx nx lint <app> - Run linting');
    console.log('   • npx nx affected:test - Test affected projects');
    console.log('   • npx nx affected:build - Build affected projects');
  } else {
    console.log('   • npm start - Start development server');
    console.log('   • npm run build - Build application');
    console.log('   • npm test - Run tests');
    console.log('   • npm run lint - Run linting');
  }

  if (projectInfo.hasDocker) {
    console.log('   • docker compose up - Start all services');
  }

  console.log('\n## Claude Code Features');
  console.log('   • Quality hooks configured for this project');
  console.log('   • Security checks active for credential protection');
  console.log('   • Pre-commit validation configured');
}
