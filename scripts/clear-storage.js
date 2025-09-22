#!/usr/bin/env node
/* eslint-disable no-console */

/**
 * Clear Technical Requirements Storage Script
 *
 * This script clears all technical requirements from the file storage system.
 * Use with caution as this will permanently delete all stored data.
 */

const fs = require('fs');
const path = require('path');

const STORAGE_FILE = path.join(__dirname, '../tmp/technical-requirements.json');

function clearStorage() {
  try {
    // Check if storage file exists
    if (!fs.existsSync(STORAGE_FILE)) {
      console.log('✅ Storage file does not exist. Nothing to clear.');
      return;
    }

    // Read current data to show what's being cleared
    const currentData = JSON.parse(fs.readFileSync(STORAGE_FILE, 'utf8'));
    const count = Array.isArray(currentData) ? currentData.length : 0;

    // Clear the storage by writing an empty array
    fs.writeFileSync(STORAGE_FILE, '[]', 'utf8');

    console.log('🗑️  Storage cleared successfully!');
    console.log(`📊 Removed ${count} technical requirement(s)`);
    console.log(`📁 File: ${STORAGE_FILE}`);
  } catch (error) {
    console.error('❌ Error clearing storage:', error.message);
    process.exit(1);
  }
}

// Add confirmation prompt for safety
function confirmClear() {
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  // Check if --force flag is provided to skip confirmation
  if (process.argv.includes('--force')) {
    clearStorage();
    return;
  }

  rl.question(
    '⚠️  This will permanently delete all technical requirements. Continue? (y/N): ',
    answer => {
      if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
        clearStorage();
      } else {
        console.log('❌ Operation cancelled');
      }
      rl.close();
    }
  );
}

// Run the script
if (require.main === module) {
  console.log('🧹 Technical Requirements Storage Cleaner');
  console.log('==========================================');
  confirmClear();
}

module.exports = { clearStorage };
