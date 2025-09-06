const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

async function createTestCSVs() {
  const inputPath = path.join(__dirname, 'CSV', 'whatnot-REMAINING-2025-08-24.csv');
  
  console.log('🧪 Creating test CSV files to diagnose upload issue\n');
  
  // Read the source CSV
  const allRows = [];
  const stream = require('fs').createReadStream(inputPath);
  
  return new Promise((resolve, reject) => {
    stream
      .pipe(csv())
      .on('data', (row) => {
        allRows.push(row);
      })
      .on('end', async () => {
        console.log(`📋 Source has ${allRows.length} rows\n`);
        
        // Test 1: Single row with extra columns (original format)
        const test1Path = path.join(__dirname, 'CSV', 'TEST-1-single-row-with-brand.csv');
        const test1Headers = Object.keys(allRows[0]).map(h => ({ id: h, title: h }));
        const test1Writer = createCsvWriter({
          path: test1Path,
          header: test1Headers
        });
        await test1Writer.writeRecords([allRows[0]]);
        console.log('✅ Test 1: Single row WITH Brand/Material columns');
        console.log(`   File: ${test1Path}`);
        console.log(`   Purpose: Test if extra columns work with small file\n`);
        
        // Test 2: Single row without extra columns (Whatnot template)
        const test2Path = path.join(__dirname, 'CSV', 'TEST-2-single-row-no-brand.csv');
        const whatnotHeaders = [
          'Category', 'Sub Category', 'Title', 'Description', 'Quantity', 
          'Type', 'Price', 'Shipping Profile', 'Offerable', 'Hazmat', 
          'Condition', 'Cost Per Item', 'SKU', 'Image URL 1', 'Image URL 2',
          'Image URL 3', 'Image URL 4', 'Image URL 5', 'Image URL 6', 
          'Image URL 7', 'Image URL 8'
        ];
        const test2Row = {};
        whatnotHeaders.forEach(h => {
          test2Row[h] = allRows[0][h] || '';
        });
        const test2Writer = createCsvWriter({
          path: test2Path,
          header: whatnotHeaders.map(h => ({ id: h, title: h }))
        });
        await test2Writer.writeRecords([test2Row]);
        console.log('✅ Test 2: Single row WITHOUT Brand/Material columns');
        console.log(`   File: ${test2Path}`);
        console.log(`   Purpose: Test basic Whatnot template\n`);
        
        // Test 3: First 5 rows with extra columns
        const test3Path = path.join(__dirname, 'CSV', 'TEST-3-five-rows-with-brand.csv');
        const test3Writer = createCsvWriter({
          path: test3Path,
          header: test1Headers
        });
        await test3Writer.writeRecords(allRows.slice(0, 5));
        console.log('✅ Test 3: Five rows WITH Brand/Material columns');
        console.log(`   File: ${test3Path}`);
        console.log(`   Purpose: Test if issue is related to file size\n`);
        
        // Test 4: Check for BOM or encoding issues
        const test4Path = path.join(__dirname, 'CSV', 'TEST-4-no-bom-clean.csv');
        const test4Writer = createCsvWriter({
          path: test4Path,
          header: test1Headers,
          encoding: 'utf8'
        });
        await test4Writer.writeRecords([allRows[0]]);
        console.log('✅ Test 4: Single row, clean UTF-8 encoding');
        console.log(`   File: ${test4Path}`);
        console.log(`   Purpose: Test if BOM or encoding is the issue\n`);
        
        console.log('📊 TEST PLAN:');
        console.log('1. Try uploading TEST-1 first (single row with Brand/Material)');
        console.log('2. If that fails, try TEST-2 (single row without Brand/Material)');
        console.log('3. If TEST-1 works, try TEST-3 (5 rows with Brand/Material)');
        console.log('4. If encoding seems to be issue, try TEST-4\n');
        
        console.log('🔍 This will help identify if the issue is:');
        console.log('   - Extra columns (Brand/Material)');
        console.log('   - File size/number of rows');
        console.log('   - Encoding or BOM issues');
        console.log('   - Something specific to the REMAINING file\n');
        
        // Also show what the first row looks like
        console.log('📝 First row preview:');
        console.log(`   SKU: ${allRows[0].SKU}`);
        console.log(`   Title: ${allRows[0].Title?.substring(0, 50)}...`);
        console.log(`   Category: ${allRows[0].Category}`);
        console.log(`   Brand: ${allRows[0].Brand}`);
        console.log(`   Material: ${allRows[0].Material}`);
        
        resolve();
      })
      .on('error', reject);
  });
}

createTestCSVs().catch(console.error);