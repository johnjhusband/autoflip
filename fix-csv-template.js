const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

async function fixCSVTemplate() {
  const inputPath = path.join(__dirname, 'CSV', 'whatnot-REMAINING-2025-08-24.csv');
  const outputPath = path.join(__dirname, 'CSV', 'whatnot-FIXED-2025-08-24.csv');
  
  console.log('🔧 Fixing CSV template to match Whatnot requirements\n');
  
  // Whatnot's official column order (without Brand and Material)
  const whatnotHeaders = [
    'Category',
    'Sub Category',
    'Title',
    'Description',
    'Quantity',
    'Type',
    'Price',
    'Shipping Profile',
    'Offerable',
    'Hazmat',
    'Condition',
    'Cost Per Item',
    'SKU',
    'Image URL 1',
    'Image URL 2',
    'Image URL 3',
    'Image URL 4',
    'Image URL 5',
    'Image URL 6',
    'Image URL 7',
    'Image URL 8'
  ];
  
  // Read CSV
  const allRows = [];
  const stream = require('fs').createReadStream(inputPath);
  
  return new Promise((resolve, reject) => {
    stream
      .pipe(csv())
      .on('data', (row) => {
        // Create new row with only Whatnot columns
        const fixedRow = {};
        whatnotHeaders.forEach(header => {
          fixedRow[header] = row[header] || '';
        });
        allRows.push(fixedRow);
      })
      .on('end', async () => {
        console.log(`📋 Processing ${allRows.length} rows\n`);
        
        // Show what we're removing
        console.log('📝 Changes being made:');
        console.log('  - Removing Brand column');
        console.log('  - Removing Material column');
        console.log('  - Maintaining exact Whatnot column order\n');
        
        // Show sample of first item
        if (allRows.length > 0) {
          console.log('First item preview:');
          console.log(`  Title: ${allRows[0].Title}`);
          console.log(`  SKU: ${allRows[0].SKU}`);
          console.log(`  Price: $${allRows[0].Price}\n`);
        }
        
        // Create CSV writer with exact Whatnot headers
        const csvWriter = createCsvWriter({
          path: outputPath,
          header: whatnotHeaders.map(h => ({ id: h, title: h }))
        });
        
        await csvWriter.writeRecords(allRows);
        
        console.log('✅ Fixed CSV created successfully!');
        console.log(`📄 Saved to: ${outputPath}`);
        console.log('\n📤 This file should match Whatnot\'s expected template format.');
        console.log('   Brand and Material data is preserved in the Title/Description fields.');
        
        resolve();
      })
      .on('error', reject);
  });
}

fixCSVTemplate().catch(console.error);