const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

async function updateCSVWithTBD() {
  const inputPath = path.join(__dirname, 'CSV', 'whatnot-2025-08-24T01-08-19-945Z.csv');
  const outputPath = path.join(__dirname, 'CSV', 'whatnot-TBD-UPDATED-2025-08-24.csv');
  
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
        console.log(`📝 Updating ${data.length} items to add TBD for missing fields...\n`);
        
        let brandUpdated = 0;
        let materialUpdated = 0;
        
        // Update empty fields with TBD
        const updatedData = data.map((item) => {
          const updatedItem = { ...item };
          
          // Check Brand field
          if (!item.Brand || item.Brand.trim() === '') {
            updatedItem.Brand = 'TBD';
            brandUpdated++;
          }
          
          // Check Material field
          if (!item.Material || item.Material.trim() === '') {
            updatedItem.Material = 'TBD';
            materialUpdated++;
          }
          
          return updatedItem;
        });
        
        // Get headers from first row
        const headers = Object.keys(updatedData[0]).map(key => ({ id: key, title: key }));
        
        // Write updated CSV
        const csvWriter = createCsvWriter({
          path: outputPath,
          header: headers
        });
        
        await csvWriter.writeRecords(updatedData);
        
        console.log('✅ Update Summary:');
        console.log(`  - Brand fields updated: ${brandUpdated} (now show "TBD")`);
        console.log(`  - Material fields updated: ${materialUpdated} (now show "TBD")`);
        console.log(`\n📄 Updated CSV saved to: ${outputPath}`);
        console.log('\n✅ No empty Brand or Material fields remaining!');
        
        resolve();
      })
      .on('error', reject);
  });
}

updateCSVWithTBD().catch(console.error);