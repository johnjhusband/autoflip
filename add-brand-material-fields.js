const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

async function addBrandMaterialFields() {
  const inputPath = path.join(__dirname, 'CSV', 'whatnot-CLEANED-2025-08-23.csv');
  const outputPath = path.join(__dirname, 'CSV', 'whatnot-PREMIER-READY-2025-08-23.csv');
  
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
        console.log(`📊 Processing ${data.length} items to add Brand and Material fields...\n`);
        
        // Process each item to extract brand and material
        const updatedData = data.map((item, index) => {
          // Extract brand from title
          let brand = '';
          const titleParts = item.Title.split('|').map(p => p.trim());
          
          // Brand is typically the first part after 🅑
          if (titleParts[0] === '🅑' && titleParts[1]) {
            const potentialBrand = titleParts[1];
            // Check if it's a known brand (not style like "Handbag")
            const styles = ['Handbag', 'Tote', 'Crossbody', 'Clutch', 'Wallet', 'Shoulder Bag', 'Backpack'];
            if (!styles.includes(potentialBrand)) {
              brand = potentialBrand;
            }
          }
          
          // If no brand in title, try to extract from description
          if (!brand) {
            const descLower = item.Description.toLowerCase();
            if (descLower.includes('coach')) brand = 'Coach';
            else if (descLower.includes('kate spade')) brand = 'Kate Spade';
            else if (descLower.includes('michael kors')) brand = 'Michael Kors';
            else if (descLower.includes('dooney')) brand = 'Dooney & Bourke';
            else if (descLower.includes('vera bradley')) brand = 'Vera Bradley';
            else if (descLower.includes('betsey johnson')) brand = 'Betsey Johnson';
            else if (descLower.includes('ralph lauren')) brand = 'Ralph Lauren';
            else if (descLower.includes('gucci')) brand = 'Gucci';
            else if (descLower.includes('hobo')) brand = 'HOBO';
            else if (descLower.includes('valentina')) brand = 'Valentina';
          }
          
          // Extract material
          let material = '';
          
          // Check title for material
          const titleLower = item.Title.toLowerCase();
          if (titleLower.includes('leather')) material = 'Leather';
          else if (titleLower.includes('canvas')) material = 'Canvas';
          else if (titleLower.includes('nylon')) material = 'Nylon';
          else if (titleLower.includes('vegan')) material = 'Vegan Leather';
          
          // If not in title, check description
          if (!material) {
            const descLower = item.Description.toLowerCase();
            if (descLower.includes('patent leather')) material = 'Patent Leather';
            else if (descLower.includes('leather')) material = 'Leather';
            else if (descLower.includes('canvas')) material = 'Canvas';
            else if (descLower.includes('nylon')) material = 'Nylon';
            else if (descLower.includes('fabric')) material = 'Fabric';
            else if (descLower.includes('synthetic')) material = 'Synthetic';
          }
          
          // Create new object with Brand and Material fields after Sub Category
          const newItem = {
            'Category': item['Category'],
            'Sub Category': item['Sub Category'],
            'Brand': brand,
            'Material': material,
            'Title': item['Title'],
            'Description': item['Description'],
            'Quantity': item['Quantity'],
            'Type': item['Type'],
            'Price': item['Price'],
            'Shipping Profile': item['Shipping Profile'],
            'Offerable': item['Offerable'],
            'Hazmat': item['Hazmat'],
            'Condition': item['Condition'],
            'Cost Per Item': item['Cost Per Item'],
            'SKU': item['SKU'],
            'Image URL 1': item['Image URL 1'],
            'Image URL 2': item['Image URL 2'],
            'Image URL 3': item['Image URL 3'],
            'Image URL 4': item['Image URL 4'],
            'Image URL 5': item['Image URL 5'],
            'Image URL 6': item['Image URL 6'],
            'Image URL 7': item['Image URL 7'],
            'Image URL 8': item['Image URL 8']
          };
          
          return newItem;
        });
        
        // Define headers with new fields
        const headers = [
          { id: 'Category', title: 'Category' },
          { id: 'Sub Category', title: 'Sub Category' },
          { id: 'Brand', title: 'Brand' },
          { id: 'Material', title: 'Material' },
          { id: 'Title', title: 'Title' },
          { id: 'Description', title: 'Description' },
          { id: 'Quantity', title: 'Quantity' },
          { id: 'Type', title: 'Type' },
          { id: 'Price', title: 'Price' },
          { id: 'Shipping Profile', title: 'Shipping Profile' },
          { id: 'Offerable', title: 'Offerable' },
          { id: 'Hazmat', title: 'Hazmat' },
          { id: 'Condition', title: 'Condition' },
          { id: 'Cost Per Item', title: 'Cost Per Item' },
          { id: 'SKU', title: 'SKU' },
          { id: 'Image URL 1', title: 'Image URL 1' },
          { id: 'Image URL 2', title: 'Image URL 2' },
          { id: 'Image URL 3', title: 'Image URL 3' },
          { id: 'Image URL 4', title: 'Image URL 4' },
          { id: 'Image URL 5', title: 'Image URL 5' },
          { id: 'Image URL 6', title: 'Image URL 6' },
          { id: 'Image URL 7', title: 'Image URL 7' },
          { id: 'Image URL 8', title: 'Image URL 8' }
        ];
        
        // Write updated CSV
        const csvWriter = createCsvWriter({
          path: outputPath,
          header: headers
        });
        
        await csvWriter.writeRecords(updatedData);
        console.log(`✅ CSV with Brand and Material fields saved to: ${outputPath}\n`);
        
        // Show summary of brands found
        const brandCounts = {};
        updatedData.forEach(item => {
          const b = item.Brand || 'No Brand';
          brandCounts[b] = (brandCounts[b] || 0) + 1;
        });
        
        console.log('📊 Brand Distribution:');
        Object.entries(brandCounts).sort((a, b) => b[1] - a[1]).forEach(([brand, count]) => {
          console.log(`  ${brand}: ${count} items`);
        });
        
        // Show summary of materials
        const materialCounts = {};
        updatedData.forEach(item => {
          const m = item.Material || 'No Material';
          materialCounts[m] = (materialCounts[m] || 0) + 1;
        });
        
        console.log('\n📊 Material Distribution:');
        Object.entries(materialCounts).sort((a, b) => b[1] - a[1]).forEach(([material, count]) => {
          console.log(`  ${material}: ${count} items`);
        });
        
        resolve();
      })
      .on('error', reject);
  });
}

addBrandMaterialFields().catch(console.error);