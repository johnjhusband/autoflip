const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

async function calculateInventoryValue() {
  const csvPath = path.join(__dirname, 'CSV', 'whatnot-reprocessed-2025-08-23.csv');
  
  let totalValue = 0;
  let itemCount = 0;
  let prices = [];
  let items = [];
  
  return new Promise((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => {
        const price = parseFloat(row.Price);
        if (!isNaN(price)) {
          totalValue += price;
          itemCount++;
          prices.push(price);
          items.push({
            title: row.Title,
            price: price,
            sku: row.SKU
          });
        }
      })
      .on('end', () => {
        // Sort to find highest and lowest
        items.sort((a, b) => b.price - a.price);
        
        console.log('📊 Inventory Analysis\n');
        console.log(`Total Items: ${itemCount}`);
        console.log(`Total Inventory Value: $${totalValue.toFixed(2)}`);
        console.log(`Average Price per Item: $${(totalValue / itemCount).toFixed(2)}`);
        console.log(`\nHighest Priced Item: $${items[0].price}`);
        console.log(`  ${items[0].title}`);
        console.log(`\nLowest Priced Item: $${items[items.length - 1].price}`);
        console.log(`  ${items[items.length - 1].title}`);
        
        // Price distribution
        console.log('\n💰 Price Distribution:');
        const priceRanges = {
          '$10-20': 0,
          '$21-30': 0,
          '$31-40': 0,
          '$41-50': 0,
          '$51-70': 0,
          '$70+': 0
        };
        
        prices.forEach(price => {
          if (price <= 20) priceRanges['$10-20']++;
          else if (price <= 30) priceRanges['$21-30']++;
          else if (price <= 40) priceRanges['$31-40']++;
          else if (price <= 50) priceRanges['$41-50']++;
          else if (price <= 70) priceRanges['$51-70']++;
          else priceRanges['$70+']++;
        });
        
        Object.entries(priceRanges).forEach(([range, count]) => {
          if (count > 0) {
            console.log(`  ${range}: ${count} items`);
          }
        });
        
        resolve();
      })
      .on('error', reject);
  });
}

calculateInventoryValue().catch(console.error);