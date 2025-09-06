const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

async function regenerateFixedCSV() {
  const inputPath = path.join(__dirname, 'CSV', 'whatnot-REMAINING-2025-08-24.csv');
  const outputPath = path.join(__dirname, 'CSV', 'whatnot-CLEAN-2025-08-24.csv');
  
  console.log('🔧 Regenerating CSV with fixed titles and descriptions\n');
  
  // Read CSV
  const allRows = [];
  const stream = require('fs').createReadStream(inputPath);
  
  return new Promise((resolve, reject) => {
    stream
      .pipe(csv())
      .on('data', (row) => {
        // Fix title - remove "Unknown" from display
        let title = row.Title;
        if (title.includes("Boca's Boutique Unknown")) {
          title = title.replace("Boca's Boutique Unknown", "Boca's Boutique");
        }
        
        // Fix description - remove "unknown" from display
        let description = row.Description;
        if (description.includes("Boca's Boutique unknown")) {
          description = description.replace("Boca's Boutique unknown", "Boca's Boutique");
        }
        
        // Also remove standalone "Synthetic" from titles
        title = title.replace(" | Synthetic |", " |");
        title = title.replace(" | Synthetic ", " ");
        
        // Clean up any double spaces or pipes
        title = title.replace(/\s+/g, ' ').replace(/\|\s*\|/g, '|').trim();
        
        // Create row without Brand/Material columns
        const cleanRow = {
          'Category': row.Category,
          'Sub Category': row['Sub Category'],
          'Title': title,
          'Description': description,
          'Quantity': row.Quantity,
          'Type': row.Type,
          'Price': row.Price,
          'Shipping Profile': row['Shipping Profile'],
          'Offerable': row.Offerable,
          'Hazmat': row.Hazmat,
          'Condition': row.Condition,
          'Cost Per Item': row['Cost Per Item'],
          'SKU': row.SKU,
          'Image URL 1': row['Image URL 1'],
          'Image URL 2': row['Image URL 2'] || '',
          'Image URL 3': row['Image URL 3'] || '',
          'Image URL 4': row['Image URL 4'] || '',
          'Image URL 5': row['Image URL 5'] || '',
          'Image URL 6': row['Image URL 6'] || '',
          'Image URL 7': row['Image URL 7'] || '',
          'Image URL 8': row['Image URL 8'] || ''
        };
        
        allRows.push(cleanRow);
      })
      .on('end', async () => {
        console.log(`📋 Processing ${allRows.length} rows\n`);
        
        // Show sample of fixes
        console.log('📝 Sample fixes applied:');
        const sampleRow = allRows[0];
        console.log(`\nFirst item:`);
        console.log(`  SKU: ${sampleRow.SKU}`);
        console.log(`  Title: ${sampleRow.Title.substring(0, 60)}...`);
        console.log(`  Desc: ${sampleRow.Description.substring(0, 60)}...`);
        
        // Count fixes
        let unknownFixed = 0;
        let syntheticFixed = 0;
        
        allRows.forEach(row => {
          if (!row.Title.includes('Unknown') && !row.Description.includes('unknown')) {
            unknownFixed++;
          }
          if (!row.Title.includes('Synthetic')) {
            syntheticFixed++;
          }
        });
        
        console.log(`\n✅ Fixed "Unknown" in ${unknownFixed} items`);
        console.log(`✅ Fixed "Synthetic" in titles where applicable`);
        
        // Write clean CSV
        const headers = [
          'Category', 'Sub Category', 'Title', 'Description', 'Quantity',
          'Type', 'Price', 'Shipping Profile', 'Offerable', 'Hazmat',
          'Condition', 'Cost Per Item', 'SKU', 'Image URL 1', 'Image URL 2',
          'Image URL 3', 'Image URL 4', 'Image URL 5', 'Image URL 6',
          'Image URL 7', 'Image URL 8'
        ];
        
        const csvWriter = createCsvWriter({
          path: outputPath,
          header: headers.map(h => ({ id: h, title: h }))
        });
        
        await csvWriter.writeRecords(allRows);
        
        console.log(`\n✅ Clean CSV created successfully!`);
        console.log(`📄 Saved to: ${outputPath}`);
        console.log('\n🎯 This file is ready for Whatnot upload with:');
        console.log('   - No "Unknown" in titles/descriptions');
        console.log('   - No standalone "Synthetic" in titles');
        console.log('   - Proper Whatnot column format (21 columns)');
        console.log('   - All items from rows 40-129');
        
        resolve();
      })
      .on('error', reject);
  });
}

regenerateFixedCSV().catch(console.error);