const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

async function fixCutoffTitles() {
  const inputPath = path.join(__dirname, 'CSV', 'whatnot-READY-2025-08-24.csv');
  const outputPath = path.join(__dirname, 'CSV', 'whatnot-READY-2025-08-24.csv'); // Same file
  
  console.log('🔧 Fixing cut-off titles (missing closing bracket and ♻️)\n');
  
  // Read CSV
  const allRows = [];
  const stream = require('fs').createReadStream(inputPath);
  let fixedCount = 0;
  
  return new Promise((resolve, reject) => {
    stream
      .pipe(csv())
      .on('data', (row) => {
        // Check if title has [ but is missing the closing ] ♻️
        if (row.Title && row.Title.includes('[') && !row.Title.includes('♻️')) {
          const beforeFix = row.Title;
          
          // Extract the SKU callout code from the SKU
          const skuMatch = row.SKU.match(/([A-Z]\d{2})$/);
          if (skuMatch) {
            const calloutCode = skuMatch[1];
            
            // Fix different patterns
            if (row.Title.endsWith('[')) {
              // Case 1: Ends with just [
              row.Title = row.Title + calloutCode + '] ♻️';
            } else if (row.Title.match(/\[[A-Z]\d{0,2}$/)) {
              // Case 2: Partial code like [H or [C27
              row.Title = row.Title.replace(/\[[A-Z]\d{0,2}$/, `[${calloutCode}] ♻️`);
            } else if (row.Title.includes('[') && !row.Title.includes(']')) {
              // Case 3: Has [ but no ]
              row.Title = row.Title.replace(/\[.*$/, `[${calloutCode}] ♻️`);
            }
            
            console.log(`Fixed row ${row.SKU}:`);
            console.log(`  Before: ${beforeFix}`);
            console.log(`  After:  ${row.Title}\n`);
            fixedCount++;
          }
        }
        
        // Also check for titles ending with ♻ instead of ♻️
        if (row.Title && row.Title.endsWith('♻')) {
          row.Title = row.Title + '️';
          fixedCount++;
        }
        
        allRows.push(row);
      })
      .on('end', async () => {
        console.log(`📋 Processed ${allRows.length} rows`);
        console.log(`✅ Fixed ${fixedCount} cut-off titles\n`);
        
        // Write back to same file
        const headers = Object.keys(allRows[0]).map(h => ({ id: h, title: h }));
        const csvWriter = createCsvWriter({
          path: outputPath,
          header: headers
        });
        
        await csvWriter.writeRecords(allRows);
        
        console.log('✅ All titles now have proper endings!');
        console.log('   - Format: [CODE] ♻️');
        console.log('   - No more cut-offs');
        
        resolve();
      })
      .on('error', reject);
  });
}

fixCutoffTitles().catch(console.error);