const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

async function cleanDescriptions() {
  const inputPath = path.join(__dirname, 'CSV', 'whatnot-FIXED-SHIPPING-2025-08-23.csv');
  const outputPath = path.join(__dirname, 'CSV', 'whatnot-CLEAN-DESC-2025-08-23.csv');
  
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
        console.log(`📝 Cleaning descriptions for ${data.length} items...\n`);
        
        let sizeNACount = 0;
        let timelessCount = 0;
        let doublePeriodCount = 0;
        
        // Clean descriptions
        const cleanedData = data.map((item) => {
          let description = item.Description;
          const originalDesc = description;
          
          // Remove "Size N/A" and variations
          if (description.includes('Size N/A')) {
            description = description.replace(/Size N\/A\s*—\s*/g, '');
            description = description.replace(/—\s*Size N\/A/g, '');
            description = description.replace(/Size N\/A/g, '');
            sizeNACount++;
          }
          
          // Remove "A timeless piece, ready for its next chapter."
          if (description.includes('A timeless piece, ready for its next chapter.')) {
            description = description.replace('A timeless piece, ready for its next chapter.', '');
            timelessCount++;
          }
          
          // Fix double periods
          if (description.includes('..')) {
            description = description.replace(/\.\.+/g, '.');
            doublePeriodCount++;
          }
          
          // Clean up extra spaces
          description = description.replace(/\s+/g, ' ').trim();
          
          // Show examples of changes
          if (originalDesc !== description && sizeNACount + timelessCount <= 3) {
            console.log('📝 Example change:');
            console.log(`  Before: ${originalDesc.substring(0, 80)}...`);
            console.log(`  After:  ${description.substring(0, 80)}...\n`);
          }
          
          return {
            ...item,
            'Description': description
          };
        });
        
        // Get headers from first row
        const headers = Object.keys(cleanedData[0]).map(key => ({ id: key, title: key }));
        
        // Write cleaned CSV
        const csvWriter = createCsvWriter({
          path: outputPath,
          header: headers
        });
        
        await csvWriter.writeRecords(cleanedData);
        
        console.log('✅ Cleaning Summary:');
        console.log(`  - Removed "Size N/A": ${sizeNACount} items`);
        console.log(`  - Removed "timeless piece" phrase: ${timelessCount} items`);
        console.log(`  - Fixed double periods: ${doublePeriodCount} items`);
        console.log(`\n📄 Saved to: ${outputPath}`);
        
        resolve();
      })
      .on('error', reject);
  });
}

cleanDescriptions().catch(console.error);