const WhatnotCSVGenerator = require('./src/whatnot-csv-generator');
const gen = new WhatnotCSVGenerator({});

console.log('Testing CSV improvements...\n');

// Test 1: Artisanal
const title1 = gen.generateBocaBelleTitle({
  brand: 'Unknown',
  category: 'clutch',
  model: 'N/A'
}, 'C01', 'BB-CLT-2508-001');
console.log('Test 1 - Artisanal:', title1);
console.log('  ✓ Contains Artisanal?', title1.includes('Artisanal'));
console.log('  ✓ NO Boutique?', !title1.includes('Boutique'));

// Test 2: PROJECT bag with recycling
const title2 = gen.generateBocaBelleTitle({
  brand: 'Coach',
  category: 'bag',
  condition: '2',
  conditionNotes: 'broken strap'
}, 'B01', 'BB-BAG-2508-001');
console.log('\nTest 2 - PROJECT bag:', title2);
console.log('  ✓ Has PROJECT?', title2.includes('PROJECT'));
console.log('  ✓ Has ♻️?', title2.includes('♻️'));

console.log('\n✅ Quick test complete!');