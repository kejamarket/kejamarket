// Simple validation script for deployment
console.log('🔍 Validating server configuration...');

try {
  // Check if main dependencies can be loaded
  require('dotenv').config();
  require('express');
  require('cors');
  require('jsonwebtoken');
  require('bcryptjs');
  require('node-fetch');
  require('africastalking');
  
  // Check if main files exist
  const fs = require('fs');
  const path = require('path');
  
  const requiredFiles = [
    'server.js',
    'package.json',
    'db/store.js',
    'db/postgres-store.js'
  ];
  
  for (const file of requiredFiles) {
    if (!fs.existsSync(path.join(__dirname, file))) {
      throw new Error(`Required file missing: ${file}`);
    }
  }

  // Ensure data.json exists for store fallback
  const dataJsonPath = path.join(__dirname, 'db', 'data.json');
  if (!fs.existsSync(dataJsonPath)) {
    const defaultData = {
      users: [],
      properties: [],
      services: [],
      marketplace_items: [],
      reviews: {},
      service_reviews: {},
      transactions: [],
      alerts: [],
      leads: [],
      messages: [],
      comments: {},
      verification_logs: []
    };
    fs.writeFileSync(dataJsonPath, JSON.stringify(defaultData, null, 2), 'utf8');
    console.log('📦 Created initial db/data.json for fallback safety');
  }
  
  // Try to require the store
  require('./db/store');
  
  const { execFileSync } = require('child_process');
  const walkJs = (dir) => {
    let list = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) list = list.concat(walkJs(full));
      else if (entry.name.endsWith('.js')) list.push(full);
    }
    return list;
  };
  const jsFiles = [path.join(__dirname, 'server.js'), ...walkJs(path.join(__dirname, 'js'))];
  for (const f of jsFiles) {
    execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  }
  console.log(`✅ Syntax verified across ${jsFiles.length} JS files`);
  console.log('✅ All dependencies and required files are available');
  console.log('✅ Server validation passed');
  process.exit(0);
  
} catch (error) {
  console.error('❌ Validation failed:', error.message);
  process.exit(1);
}