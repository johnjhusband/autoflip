const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

async function fixShippingProfiles() {
  const inputPath = path.join(__dirname, 'CSV', 'whatnot-PREMIER-READY-2025-08-23.csv');
  const outputPath = path.join(__dirname, 'CSV', 'whatnot-FIXED-SHIPPING-2025-08-23.csv');
  
  // Read CSV
  const data = [];
  const stream = require('fs').createReadStream(inputPath);
  
  return new Promise((resolve, reject) => {
    stream
      .pipe(csv())
      .on('data', (row) => {
        data.push(row);
      })
      .on('end', async () => {
        console.log(`📦 Fixing shipping profiles for ${data.length} items...\n`);
        
        let fixedCount = 0;
        
        // Fix shipping profiles
        const fixedData = data.map((item) => {
          const originalProfile = item['Shipping Profile'];
          let fixedProfile = originalProfile;
          
          // Fix common issues
          if (originalProfile === '1 lbs' || originalProfile === '1lbs') {
            fixedProfile = '1 lb';
            fixedCount++;
          }
          // Could add more mappings here if needed
          // Examples:
          // '2 lbs' → '1-2 lbs'
          // '3 lbs' → '2-3 lbs'
          
          return {
            ...item,
            'Shipping Profile': fixedProfile
          };
        });
        
        // Get headers from first row
        const headers = Object.keys(fixedData[0]).map(key => ({ id: key, title: key }));
        
        // Write fixed CSV
        const csvWriter = createCsvWriter({
          path: outputPath,
          header: headers
        });
        
        await csvWriter.writeRecords(fixedData);
        
        console.log(`✅ Fixed ${fixedCount} shipping profiles`);
        console.log(`📄 Saved to: ${outputPath}\n`);
        
        // Show distribution after fix
        const profileCounts = {};
        fixedData.forEach(item => {
          const profile = item['Shipping Profile'];
          profileCounts[profile] = (profileCounts[profile] || 0) + 1;
        });
        
        console.log('📊 Updated Shipping Profile Distribution:');
        Object.entries(profileCounts).sort((a, b) => b[1] - a[1]).forEach(([profile, count]) => {
          console.log(`  "${profile}": ${count} items`);
        });
        
        resolve();
      })
      .on('error', reject);
  });
}

fixShippingProfiles().catch(console.error);