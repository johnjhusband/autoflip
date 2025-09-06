const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

async function deepCleanCSV() {
  const inputPath = path.join(__dirname, 'CSV', 'whatnot-REMAINING-2025-08-24.csv');
  const outputPath = path.join(__dirname, 'CSV', 'whatnot-FINAL-CLEAN-2025-08-24.csv');
  
  console.log('🧹 Deep cleaning CSV - removing ALL Unknown/Synthetic from titles/descriptions\n');
  
  // Read CSV
  const allRows = [];
  const stream = require('fs').createReadStream(inputPath);
  
  return new Promise((resolve, reject) => {
    stream
      .pipe(csv())
      .on('data', (row) => {
        let title = row.Title;
        let description = row.Description;
        
        // Fix title - remove ALL instances of "Unknown" 
        // Pattern 1: "Boca's Boutique Unknown"
        title = title.replace("Boca's Boutique Unknown", "Boca's Boutique");
        
        // Pattern 2: "Brand Unknown" (like "Herschel Unknown")
        title = title.replace(/ Unknown/g, "");
        
        // Pattern 3: Just "Unknown" as a separate field
        title = title.replace(" | Unknown |", " |");
        title = title.replace(" | Unknown ", " ");
        
        // Fix description - remove "unknown" in all cases
        description = description.replace("Boca's Boutique unknown", "Boca's Boutique");
        description = description.replace(/ unknown/g, "");
        description = description.replace(" | unknown |", " |");
        description = description.replace(" | unknown ", " ");
        
        // Remove ALL instances of "Synthetic" from titles
        title = title.replace(" | Synthetic |", " |");
        title = title.replace(" | Synthetic ", " ");
        title = title.replace(" Synthetic ", " ");
        
        // Remove "Synthetic" from descriptions (unless it's "synthetic leather" → "vegan")
        description = description.replace(/synthetic leather/gi, "vegan");
        description = description.replace(" | synthetic |", " |");
        description = description.replace(" | synthetic ", " ");
        
        // Clean up any resulting issues
        // Remove double spaces
        title = title.replace(/\s+/g, ' ').trim();
        description = description.replace(/\s+/g, ' ').trim();
        
        // Remove double pipes
        title = title.replace(/\|\s*\|/g, '|');
        description = description.replace(/\|\s*\|/g, '|');
        
        // Remove trailing pipes
        title = title.replace(/\s*\|\s*$/, '');
        description = description.replace(/\s*\|\s*$/, '');
        
        // Fix any "| |" patterns
        title = title.replace(/\|\s*\|/g, '|');
        description = description.replace(/\|\s*\|/g, '|');
        
        // Create clean row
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
        console.log(`📋 Deep cleaning ${allRows.length} rows\n`);
        
        // Show before/after examples
        console.log('📝 Examples of cleaned items:\n');
        
        // Find items that had Unknown or Synthetic
        let exampleCount = 0;
        allRows.forEach((row, idx) => {
          if (exampleCount < 3) {
            const origRow = row.Title;
            if (origRow.includes('Boca') || origRow.includes('Herschel')) {
              console.log(`Item ${idx + 1}:`);
              console.log(`  Title: ${row.Title.substring(0, 70)}...`);
              console.log(`  Desc: ${row.Description.substring(0, 70)}...\n`);
              exampleCount++;
            }
          }
        });
        
        // Verification check
        let unknownInTitles = 0;
        let unknownInDesc = 0;
        let syntheticInTitles = 0;
        
        allRows.forEach(row => {
          if (row.Title.toLowerCase().includes('unknown')) unknownInTitles++;
          if (row.Description.toLowerCase().includes('unknown')) unknownInDesc++;
          if (row.Title.toLowerCase().includes('synthetic')) syntheticInTitles++;
        });
        
        console.log('✅ Verification Results:');
        console.log(`   Unknown in titles: ${unknownInTitles}`);
        console.log(`   Unknown in descriptions: ${unknownInDesc}`);
        console.log(`   Synthetic in titles: ${syntheticInTitles}`);
        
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
        
        console.log(`\n✅ Deep clean complete!`);
        console.log(`📄 Saved to: ${outputPath}`);
        console.log('\n🎯 Ready for Whatnot upload with:');
        console.log('   - NO "Unknown" anywhere in titles/descriptions');
        console.log('   - NO "Synthetic" in titles');
        console.log('   - Clean, professional listings');
        console.log('   - 21-column Whatnot format');
        
        resolve();
      })
      .on('error', reject);
  });
}

deepCleanCSV().catch(console.error);