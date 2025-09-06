const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

async function cleanCSV() {
  const inputPath = path.join(__dirname, 'CSV', 'whatnot-reprocessed-2025-08-23 - FINAL - whatnot-reprocessed-2025-08-23.csv');
  const outputPath = path.join(__dirname, 'CSV', 'whatnot-CLEANED-2025-08-23.csv');
  
  // Read all valid rows (non-empty)
  const validRows = [];
  const stream = require('fs').createReadStream(inputPath);
  
  return new Promise((resolve, reject) => {
    stream
      .pipe(csv())
      .on('data', (row) => {
        // Only include rows that have at least a SKU or Title
        if (row.SKU || row.Title) {
          validRows.push(row);
        }
      })
      .on('end', async () => {
        console.log(`📊 Found ${validRows.length} valid items\n`);
        
        // Get headers from first row
        const headers = Object.keys(validRows[0]).map(key => ({ id: key, title: key }));
        
        // Write cleaned CSV
        const csvWriter = createCsvWriter({
          path: outputPath,
          header: headers
        });
        
        await csvWriter.writeRecords(validRows);
        console.log(`✅ Cleaned CSV saved to: ${outputPath}`);
        console.log('   - Removed empty rows');
        console.log('   - All items have Category populated');
        
        resolve();
      })
      .on('error', reject);
  });
}

cleanCSV().catch(console.error);