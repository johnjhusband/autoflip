const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-parser');
const { parse } = require('json2csv');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const { getCustomerVibe } = require('./src/config/customer-vibe');
const { toTitleCase } = require('./src/utils/title-case');

async function reprocessCSV() {
  const inputPath = path.join(__dirname, 'CSV', 'whatnot-reviewed-2025-08-23 - 327.csv');
  const outputPath = path.join(__dirname, 'CSV', 'whatnot-reprocessed-2025-08-23.csv');
  
  // Read existing CSV
  const data = [];
  const stream = require('fs').createReadStream(inputPath);
  
  return new Promise((resolve, reject) => {
    stream
      .pipe(csv())
      .on('data', (row) => {
        data.push(row);
      })
      .on('end', async () => {
        console.log(`📊 Processing ${data.length} items...\n`);
        
        // Reprocess each item with new algorithm
        const reprocessedData = data.map((item, index) => {
          // Extract info from existing data
          const sku = item.SKU;
          
          // Parse brand from title - handle various formats
          let brand = '';
          const titleAfterB = item.Title.replace('🅑', '').trim();
          
          // Check for Coach variations
          if (titleAfterB.toLowerCase().includes('coach')) {
            brand = 'Coach';
          } else if (titleAfterB.toLowerCase().includes('kate spade')) {
            brand = 'Kate Spade';
          } else if (titleAfterB.toLowerCase().includes('michael kors') || titleAfterB.includes('MK ')) {
            brand = 'Michael Kors';
          } else if (titleAfterB.toLowerCase().includes('dooney')) {
            brand = 'Dooney & Bourke';
          } else if (titleAfterB.toLowerCase().includes('vera bradley')) {
            brand = 'Vera Bradley';
          } else if (titleAfterB.toLowerCase().includes('betsey johnson')) {
            brand = 'Betsey Johnson';
          } else if (titleAfterB.toLowerCase().includes('ralph lauren')) {
            brand = 'Ralph Lauren';
          } else if (titleAfterB.toLowerCase().includes('gucci')) {
            brand = 'Gucci';
          } else if (titleAfterB.toLowerCase().includes('hobo')) {
            brand = 'HOBO';
          } else if (titleAfterB.toLowerCase().includes('valentina')) {
            brand = 'Valentina';
          }
          
          // Parse material from title or description
          let material = '';
          if (titleAfterB.toLowerCase().includes('leather')) {
            material = 'leather';
          } else if (titleAfterB.toLowerCase().includes('canvas')) {
            material = 'canvas';
          } else if (titleAfterB.toLowerCase().includes('nylon')) {
            material = 'nylon';
          } else if (item.Description.toLowerCase().includes('synthetic')) {
            material = 'synthetic leather';
          } else if (item.Description.toLowerCase().includes('leather')) {
            material = 'leather';
          } else if (item.Description.toLowerCase().includes('canvas')) {
            material = 'canvas';
          }
          
          const condition = item.Condition;
          
          // Get category from SKU
          const categoryMatch = sku.match(/BB-([A-Z]+)-/);
          const categoryCode = categoryMatch ? categoryMatch[1] : '';
          const categoryMap = {
            'HBG': 'Handbag',
            'TOT': 'Tote',
            'CRB': 'Crossbody',
            'CLT': 'Clutch',
            'WLT': 'Wallet',
            'SHL': 'Shoulder Bag',
            'BCK': 'Backpack'
          };
          const style = categoryMap[categoryCode] || '';
          
          // Get color from description
          let color = '';
          const descLower = item.Description.toLowerCase();
          if (descLower.includes('black')) color = 'Black';
          else if (descLower.includes('yellow')) color = 'Yellow';
          else if (descLower.includes('white')) color = 'White';
          else if (descLower.includes('floral')) color = 'Floral';
          else if (descLower.includes('leopard')) color = 'Leopard Print';
          
          // Apply new title format
          let newTitleParts = [];
          
          // Brand
          if (brand && !brand.toLowerCase().includes("boca")) {
            newTitleParts.push(toTitleCase(brand));
          }
          
          // Style
          if (style) {
            newTitleParts.push(style);
          }
          
          // Material
          if (material && material.toLowerCase() !== 'leather') {
            let displayMaterial = material;
            if (material.toLowerCase().includes('synthetic')) {
              displayMaterial = 'Vegan';
            }
            newTitleParts.push(toTitleCase(displayMaterial));
          }
          
          // Color (if not black)
          if (color && color.toLowerCase() !== 'black') {
            newTitleParts.push(toTitleCase(color));
          }
          
          // Customer Vibe
          const vibe = getCustomerVibe(brand, sku, style);
          if (vibe) {
            newTitleParts.push(vibe);
          }
          
          // Build title with pipes
          let title = '🅑 | ' + newTitleParts.join(' | ');
          
          // Add callout code and recycle emoji
          const calloutMatch = sku.match(/-(\d{3})$/);
          if (calloutMatch) {
            const sequenceNum = parseInt(calloutMatch[1]);
            const categoryLetter = categoryCode.charAt(0) || 'B';
            const calloutCode = `[${categoryLetter}${sequenceNum.toString().padStart(2, '0')}]`;
            title += ` ${calloutCode} ♻️`;
          }
          
          // Ensure title doesn't exceed 80 characters
          if (title.length > 80) {
            // Remove vibe first, then color, then style if needed
            newTitleParts = newTitleParts.filter(part => part !== vibe);
            title = '🅑 | ' + newTitleParts.join(' | ');
            if (calloutMatch) {
              const sequenceNum = parseInt(calloutMatch[1]);
              const categoryLetter = categoryCode.charAt(0) || 'B';
              const calloutCode = `[${categoryLetter}${sequenceNum.toString().padStart(2, '0')}]`;
              title += ` ${calloutCode} ♻️`;
            }
          }
          
          return {
            ...item,
            Title: title
          };
        });
        
        // Write reprocessed CSV
        const csvWriter = createCsvWriter({
          path: outputPath,
          header: Object.keys(reprocessedData[0]).map(key => ({ id: key, title: key }))
        });
        
        await csvWriter.writeRecords(reprocessedData);
        console.log(`✅ Reprocessed CSV saved to: ${outputPath}\n`);
        
        // Show sample of changes
        console.log('📝 Sample of title changes:');
        for (let i = 0; i < Math.min(5, data.length); i++) {
          console.log(`\nOriginal: ${data[i].Title}`);
          console.log(`New:      ${reprocessedData[i].Title}`);
        }
        
        resolve();
      })
      .on('error', reject);
  });
}

reprocessCSV().catch(console.error);