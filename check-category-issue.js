const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

async function checkCategoryIssue() {
  const csvPath = path.join(__dirname, 'CSV', 'whatnot-reprocessed-2025-08-23 - FINAL - whatnot-reprocessed-2025-08-23.csv');
  
  let rowCount = 0;
  let categoryValues = new Set();
  let subcategoryValues = new Set();
  
  return new Promise((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => {
        rowCount++;
        
        // Check exact values
        const category = row.Category;
        const subcategory = row['Sub Category'];
        
        categoryValues.add(category);
        subcategoryValues.add(subcategory);
        
        if (rowCount <= 3) {
          console.log(`\nRow ${rowCount}:`);
          console.log(`Category: "${category}" (length: ${category ? category.length : 0})`);
          console.log(`Sub Category: "${subcategory}" (length: ${subcategory ? subcategory.length : 0})`);
          
          // Check for hidden characters
          if (category) {
            const charCodes = [];
            for (let i = 0; i < category.length; i++) {
              charCodes.push(category.charCodeAt(i));
            }
            console.log('Category char codes:', charCodes);
          }
        }
      })
      .on('end', () => {
        console.log('\n📊 Summary:');
        console.log(`Total rows: ${rowCount}`);
        console.log('\nUnique Category values:');
        categoryValues.forEach(cat => console.log(`  - "${cat}"`));
        console.log('\nUnique Sub Category values:');
        subcategoryValues.forEach(sub => console.log(`  - "${sub}"`));
        
        resolve();
      })
      .on('error', reject);
  });
}

checkCategoryIssue().catch(console.error);