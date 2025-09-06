const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');
const WHATNOT_CONFIG = require('./src/config/whatnot-config');

async function checkShippingProfiles() {
  const csvPath = path.join(__dirname, 'CSV', 'whatnot-PREMIER-READY-2025-08-23.csv');
  
  console.log('📦 Valid Whatnot Shipping Profiles:\n');
  WHATNOT_CONFIG.shippingProfiles.forEach(profile => {
    console.log(`  ✅ "${profile}"`);
  });
  
  console.log('\n📊 Checking CSV Shipping Profiles...\n');
  
  const profileCounts = {};
  const invalidProfiles = new Set();
  let rowNum = 0;
  
  return new Promise((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => {
        rowNum++;
        const profile = row['Shipping Profile'];
        
        // Count occurrences
        profileCounts[profile] = (profileCounts[profile] || 0) + 1;
        
        // Check if valid
        if (!WHATNOT_CONFIG.shippingProfiles.includes(profile)) {
          invalidProfiles.add(profile);
          if (invalidProfiles.size <= 5) { // Show first 5 examples
            console.log(`❌ Row ${rowNum + 1}: "${profile}" (SKU: ${row.SKU})`);
          }
        }
      })
      .on('end', () => {
        console.log('\n📊 Shipping Profile Distribution:');
        Object.entries(profileCounts).forEach(([profile, count]) => {
          const isValid = WHATNOT_CONFIG.shippingProfiles.includes(profile);
          const icon = isValid ? '✅' : '❌';
          console.log(`  ${icon} "${profile}": ${count} items`);
        });
        
        if (invalidProfiles.size > 0) {
          console.log(`\n⚠️  Found ${invalidProfiles.size} invalid shipping profile(s) that need fixing!`);
          console.log('\nInvalid profiles need to be mapped to valid Whatnot values.');
        } else {
          console.log('\n✅ All shipping profiles are valid!');
        }
        
        resolve();
      })
      .on('error', reject);
  });
}

checkShippingProfiles().catch(console.error);