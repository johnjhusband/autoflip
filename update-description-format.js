const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

async function updateDescriptionFormat() {
  const inputPath = path.join(__dirname, 'CSV', 'whatnot-CLEAN-DESC-2025-08-23.csv');
  const outputPath = path.join(__dirname, 'CSV', 'whatnot-FINAL-2025-08-23.csv');
  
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
        console.log(`📝 Updating description format for ${data.length} items...\n`);
        
        let updatedCount = 0;
        
        // Update description format
        const updatedData = data.map((item) => {
          let description = item.Description;
          const originalDesc = description;
          
          // Replace " — " with " | " (em dash to pipe)
          if (description.includes(' — ')) {
            description = description.replace(/ — /g, ' | ');
            updatedCount++;
          }
          
          // Show first few examples
          if (originalDesc !== description && updatedCount <= 3) {
            console.log('📝 Format update:');
            console.log(`  Before: ${originalDesc.substring(0, 80)}...`);
            console.log(`  After:  ${description.substring(0, 80)}...\n`);
          }
          
          return {
            ...item,
            'Description': description
          };
        });
        
        // Get headers from first row
        const headers = Object.keys(updatedData[0]).map(key => ({ id: key, title: key }));
        
        // Write final CSV
        const csvWriter = createCsvWriter({
          path: outputPath,
          header: headers
        });
        
        await csvWriter.writeRecords(updatedData);
        
        console.log(`✅ Updated ${updatedCount} descriptions to use pipe format`);
        console.log(`\n📄 Final CSV saved to: ${outputPath}`);
        console.log('\n🎉 CSV is now ready with:');
        console.log('  ✅ Brand and Material fields');
        console.log('  ✅ Fixed shipping profiles'); 
        console.log('  ✅ Clean descriptions (no Size N/A)');
        console.log('  ✅ No "timeless piece" phrase');
        console.log('  ✅ Fixed double periods');
        console.log('  ✅ Pipe separators in descriptions');
        
        resolve();
      })
      .on('error', reject);
  });
}

updateDescriptionFormat().catch(console.error);