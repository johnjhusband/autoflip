const LabelGenerator = require('./src/label-generator');

// Test label generation
async function test() {
  const generator = new LabelGenerator();
  
  const testItems = [
    {
      Title: '🅑 Coach Tote | Leather | Black [T01]',
      SKU: 'BB-TOT-2508-001',
      Category: 'Bags & Accessories',
      'Sub Category': 'Midrange & Fashion Bags',
      Condition: 'Good',
      Price: '125',
      Description: 'The Story Behind: Coach Tote | Leather | Black | Minimal wear on corners'
    },
    {
      Title: '🅑 PROJECT Louis Vuitton Bag | Canvas [P01] ♻️',
      SKU: 'BB-BAG-2508-002',
      Category: 'Bags & Accessories',
      'Sub Category': 'Midrange & Fashion Bags', 
      Condition: 'Fair',
      Price: '45',
      Description: 'Projects are fun to fix up. Please ask your questions. No returns.'
    },
    {
      Title: '🅑 Kate Spade Wallet | Saffiano | Pink | Trending for Fall [W01]',
      SKU: 'BB-WLT-2508-003',
      Category: 'Bags & Accessories',
      'Sub Category': 'Other Bags & Accessories',
      Condition: 'Very Good',
      Price: '65',
      Description: 'The Story Behind: Kate Spade Wallet | Pink saffiano leather | Card slots intact'
    },
    {
      Title: '🅑 Boca\'s Clutch | Artisanal [C01]',
      SKU: 'BB-CLT-2508-004',
      Category: 'Bags & Accessories', 
      'Sub Category': 'Midrange & Fashion Bags',
      Condition: 'Good',
      Price: '35',
      Description: 'The Story Behind: Boca\'s Clutch | Vintage style | Perfect for evening'
    }
  ];
  
  await generator.generateLabels(testItems, 'test-labels.html');
  console.log('✅ Test labels created: test-labels.html');
  console.log('📄 Open in browser to preview 4x6 thermal labels');
}

test().catch(console.error);