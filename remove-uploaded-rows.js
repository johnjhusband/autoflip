const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

async function removeUploadedRows() {
  const inputPath = path.join(__dirname, 'CSV', 'whatnot-TBD-UPDATED-2025-08-24.csv');
  const outputPath = path.join(__dirname, 'CSV', 'whatnot-REMAINING-2025-08-24.csv');
  
  // Read CSV
  const allRows = [];
  const stream = require('fs').createReadStream(inputPath);
  
  return new Promise((resolve, reject) => {
    stream
      .pipe(csv())
      .on('data', (row) => {
        allRows.push(row);
      })
      .on('end', async () => {
        console.log(`📋 Original CSV has ${allRows.length} rows\n`);
        
        // Remove first 39 rows (already uploaded)
        const remainingRows = allRows.slice(39);
        
        console.log(`✂️ Removing rows 1-39 (already uploaded)`);
        console.log(`📊 Remaining rows: ${remainingRows.length}\n`);
        
        if (remainingRows.length === 0) {
          console.log('No rows remaining after removal.');
          return;
        }
        
        // Show what's being kept
        console.log('First 5 remaining items:');
        remainingRows.slice(0, 5).forEach((row, idx) => {
          console.log(`  ${idx + 40}. ${row.SKU} - ${row.Title.substring(0, 50)}...`);
        });
        
        // Get headers from first remaining row
        const headers = Object.keys(remainingRows[0]).map(key => ({ id: key, title: key }));
        
        // Write remaining rows to new CSV
        const csvWriter = createCsvWriter({
          path: outputPath,
          header: headers
        });
        
        await csvWriter.writeRecords(remainingRows);
        
        console.log(`\n✅ Created new CSV with ${remainingRows.length} items`);
        console.log(`📄 Saved to: ${outputPath}`);
        console.log('\nThis file contains only the items that haven\'t been uploaded yet.');
        
        resolve();
      })
      .on('error', reject);
  });
}

removeUploadedRows().catch(console.error);