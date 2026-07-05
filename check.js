const fs = require('fs');
let c = fs.readFileSync('screens/AdminDashboardScreen.js', 'utf8');

// Find the exact text
const idx = c.indexOf('escRight');
if (idx > 0) {
  console.log('Found escRight at index', idx);
  console.log('Context:', JSON.stringify(c.substring(idx-50, idx+200)));
}

// Count occurrences
const count = (c.match(/escRight/g) || []).length;
console.log('escRight count:', count);