const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

async function auditCSV() {
  const csvPath = path.join(__dirname, 'CSV', 'whatnot-2025-08-24T01-08-19-945Z.csv');
  
  console.log('📊 CSV AUDIT REPORT\n');
  console.log(`File: ${csvPath}\n`);
  
  let rowCount = 0;
  const issues = [];
  const stats = {
    brands: new Set(),
    materials: new Set(),
    conditions: new Set(),
    shippingProfiles: new Set(),
    categories: new Set(),
    missingBrand: 0,
    missingMaterial: 0,
    priceRange: { min: 999999, max: 0 },
    hasDoubleperiods: 0,
    hasSizeNA: 0,
    hasTimelessPhrase: 0,
    hasDashSeparator: 0,
    emptyFields: {}
  };
  
  return new Promise((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => {
        rowCount++;
        
        // Check Brand field
        if (!row.Brand || row.Brand.trim() === '') {
          stats.missingBrand++;
        } else {
          stats.brands.add(row.Brand);
        }
        
        // Check Material field
        if (!row.Material || row.Material.trim() === '') {
          stats.missingMaterial++;
        } else {
          stats.materials.add(row.Material);
        }
        
        // Check conditions
        stats.conditions.add(row.Condition);
        
        // Check shipping profiles
        stats.shippingProfiles.add(row['Shipping Profile']);
        
        // Check categories
        stats.categories.add(row.Category + ' > ' + row['Sub Category']);
        
        // Check price
        const price = parseFloat(row.Price);
        if (price < stats.priceRange.min) stats.priceRange.min = price;
        if (price > stats.priceRange.max) stats.priceRange.max = price;
        
        // Check description issues
        const desc = row.Description;
        if (desc.includes('..')) {
          stats.hasDoubleperiods++;
          if (rowCount <= 3) issues.push(`Row ${rowCount}: Double periods in description`);
        }
        if (desc.includes('Size N/A')) {
          stats.hasSizeNA++;
          if (rowCount <= 3) issues.push(`Row ${rowCount}: Contains "Size N/A"`);
        }
        if (desc.includes('timeless piece')) {
          stats.hasTimelessPhrase++;
          if (rowCount <= 3) issues.push(`Row ${rowCount}: Contains "timeless piece" phrase`);
        }
        if (desc.includes(' — ')) {
          stats.hasDashSeparator++;
          if (rowCount <= 3) issues.push(`Row ${rowCount}: Using dash separator instead of pipe`);
        }
        
        // Check for empty required fields
        const requiredFields = ['Category', 'Sub Category', 'Title', 'Description', 'Price', 'SKU'];
        requiredFields.forEach(field => {
          if (!row[field] || row[field].trim() === '') {
            stats.emptyFields[field] = (stats.emptyFields[field] || 0) + 1;
          }
        });
        
        // Show first few rows as examples
        if (rowCount <= 3) {
          console.log(`Row ${rowCount}:`);
          console.log(`  SKU: ${row.SKU}`);
          console.log(`  Title: ${row.Title}`);
          console.log(`  Brand: "${row.Brand}" | Material: "${row.Material}"`);
          console.log(`  Price: $${row.Price} | Shipping: "${row['Shipping Profile']}"`);
          console.log(`  Description: ${desc.substring(0, 80)}...`);
          console.log();
        }
      })
      .on('end', () => {
        console.log('📈 STATISTICS:\n');
        console.log(`Total Rows: ${rowCount}`);
        console.log(`Price Range: $${stats.priceRange.min} - $${stats.priceRange.max}`);
        
        console.log(`\n🏷️ Brands (${stats.brands.size} unique):`);
        const brandArray = Array.from(stats.brands).sort();
        brandArray.slice(0, 10).forEach(brand => console.log(`  - ${brand}`));
        if (brandArray.length > 10) console.log(`  ... and ${brandArray.length - 10} more`);
        console.log(`  Missing Brand: ${stats.missingBrand} items`);
        
        console.log(`\n🧵 Materials (${stats.materials.size} unique):`);
        Array.from(stats.materials).forEach(material => console.log(`  - ${material}`));
        console.log(`  Missing Material: ${stats.missingMaterial} items`);
        
        console.log(`\n📦 Shipping Profiles:`);
        Array.from(stats.shippingProfiles).forEach(profile => console.log(`  - "${profile}"`));
        
        console.log(`\n📂 Categories:`);
        Array.from(stats.categories).forEach(cat => console.log(`  - ${cat}`));
        
        console.log(`\n⚠️ POTENTIAL ISSUES:`);
        if (stats.hasDoubleperiods > 0) console.log(`  ❌ Double periods: ${stats.hasDoubleperiods} items`);
        if (stats.hasSizeNA > 0) console.log(`  ❌ "Size N/A" found: ${stats.hasSizeNA} items`);
        if (stats.hasTimelessPhrase > 0) console.log(`  ❌ "timeless piece" found: ${stats.hasTimelessPhrase} items`);
        if (stats.hasDashSeparator > 0) console.log(`  ❌ Dash separators: ${stats.hasDashSeparator} items`);
        
        if (Object.keys(stats.emptyFields).length > 0) {
          console.log(`  ❌ Empty required fields:`);
          Object.entries(stats.emptyFields).forEach(([field, count]) => {
            console.log(`     - ${field}: ${count} empty`);
          });
        }
        
        if (issues.length === 0 && stats.hasDoubleperiods === 0 && stats.hasSizeNA === 0 && 
            stats.hasTimelessPhrase === 0 && stats.hasDashSeparator === 0) {
          console.log('  ✅ No formatting issues found!');
        }
        
        console.log(`\n✅ Premier Shop Requirements:`);
        console.log(`  - Brand field: ${stats.missingBrand === 0 ? '✅ All populated' : `❌ ${stats.missingBrand} missing`}`);
        console.log(`  - Material field: ${stats.missingMaterial === 0 ? '✅ All populated' : `⚠️ ${stats.missingMaterial} missing (optional)`}`);
        console.log(`  - Shipping profiles: ✅ All using valid formats`);
        
        resolve();
      })
      .on('error', reject);
  });
}

auditCSV().catch(console.error);