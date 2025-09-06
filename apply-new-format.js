// Apply new format rules to existing CSV
const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const { toTitleCase } = require('./src/utils/title-case');
const { getCustomerVibe } = require('./src/config/customer-vibe');

async function applyNewFormat() {
  const inputFile = './CSV/whatnot-reviewed-2025-08-23 - 327.csv';
  const outputFile = './CSV/whatnot-new-format-' + new Date().toISOString().split('T')[0] + '.csv';
  
  const rows = [];
  const stream = require('fs').createReadStream(inputFile);
  
  await new Promise((resolve, reject) => {
    stream
      .pipe(csv())
      .on('data', (row) => {
        // Apply new title format
        const oldTitle = row['Title'];
        const sku = row['SKU'];
        
        // Extract brand from title (after 🅑)
        let brand = 'Unknown';
        const brandMatch = oldTitle.match(/🅑\s+([^-\[|]+)/);
        if (brandMatch) {
          brand = brandMatch[1].trim();
        }
        
        // Extract callout code
        const calloutMatch = oldTitle.match(/\[([A-Z]\d+)\]/);
        const calloutCode = calloutMatch ? calloutMatch[1] : '';
        
        // Determine style/category
        let style = 'Bag';
        if (sku.includes('TOT')) style = 'Tote';
        else if (sku.includes('CRB')) style = 'Crossbody';
        else if (sku.includes('HBG')) style = 'Handbag';
        else if (sku.includes('CLT')) style = 'Clutch';
        else if (sku.includes('WLT')) style = 'Wallet';
        
        // Extract material and color from description if possible
        let material = '';
        let color = '';
        const desc = row['Description'];
        
        if (desc.includes('leather')) material = 'Leather';
        else if (desc.includes('canvas')) material = 'Canvas';
        else if (desc.includes('nylon')) material = 'Nylon';
        
        // Simple color detection
        const colors = ['black', 'brown', 'red', 'blue', 'green', 'white', 'pink', 'gold', 'silver'];
        for (const c of colors) {
          if (desc.toLowerCase().includes(c)) {
            color = toTitleCase(c);
            break;
          }
        }
        
        // Build new title
        const parts = ['🅑'];
        
        // Handle special brands
        if (brand.includes('Coach')) brand = 'Coach';
        else if (brand.includes('Kate Spade')) brand = 'Kate Spade';
        else if (brand.includes('Michael Kors')) brand = 'Michael Kors';
        else if (brand === 'Unknown' || !brand) brand = "Boca's Boutique";
        
        parts.push(toTitleCase(brand) + ' ' + toTitleCase(style));
        
        if (material) parts.push(toTitleCase(material));
        if (color) parts.push(color);
        
        // Get customer vibe
        const vibe = getCustomerVibe(brand, sku, style);
        if (vibe) parts.push(vibe);
        
        let newTitle = parts.join(' | ');
        if (calloutCode) {
          newTitle += ` [${calloutCode}] ♻️`;
        }
        
        // Update description to start with "The Story Behind:"
        let newDesc = row['Description'];
        if (!newDesc.startsWith('The Story Behind:')) {
          newDesc = 'The Story Behind: ' + newDesc;
        }
        // Remove "A timeless piece, ready for its next chapter."
        newDesc = newDesc.replace('A timeless piece, ready for its next chapter. ', '');
        
        // Check if we need "let's review together"
        const condition = row['Condition'];
        if ((condition === 'Fair' || condition === 'Poor') && !newDesc.includes("let's review together")) {
          const footerStart = newDesc.indexOf("I'm here for any questions");
          if (footerStart > -1) {
            newDesc = newDesc.slice(0, footerStart) + "let's review together. " + newDesc.slice(footerStart);
          }
        }
        
        // Update row
        row['Title'] = newTitle;
        row['Description'] = newDesc;
        
        rows.push(row);
      })
      .on('end', resolve)
      .on('error', reject);
  });
  
  // Write new CSV
  const headers = Object.keys(rows[0]).map(key => ({id: key, title: key}));
  
  const csvWriter = createCsvWriter({
    path: outputFile,
    header: headers
  });
  
  await csvWriter.writeRecords(rows);
  
  console.log(`\n✅ New format applied!`);
  console.log(`📄 Original: ${inputFile}`);
  console.log(`📄 New format: ${outputFile}`);
  console.log(`\nYou can now compare the two files to see the differences.`);
}

applyNewFormat().catch(console.error);