const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

async function findEmptyCategory() {
  const csvPath = path.join(__dirname, 'CSV', 'whatnot-reprocessed-2025-08-23 - FINAL - whatnot-reprocessed-2025-08-23.csv');
  
  let rowNumber = 0;
  
  return new Promise((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => {
        rowNumber++;
        
        // Check for empty category
        if (!row.Category || row.Category.trim() === '') {
          console.log(`\n❌ Found empty category at row ${rowNumber + 1} (including header):`);
          console.log(`SKU: ${row.SKU}`);
          console.log(`Title: ${row.Title}`);
          console.log(`Price: ${row.Price}`);
          console.log(`Category: "${row.Category}"`);
          console.log(`Sub Category: "${row['Sub Category']}"`);
        }
      })
      .on('end', () => {
        console.log('\n✅ Scan complete');
        resolve();
      })
      .on('error', reject);
  });
}

findEmptyCategory().catch(console.error);