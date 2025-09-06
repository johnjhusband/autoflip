const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m'
};

async function runQATests() {
  // Test specific CSV or find latest
  const csvDir = path.join(__dirname, 'CSV');
  let csvPath;
  
  // Check if specific file provided as argument
  if (process.argv[2]) {
    csvPath = path.join(csvDir, process.argv[2]);
  } else {
    // Default to TBD-updated CSV
    csvPath = path.join(csvDir, 'whatnot-TBD-UPDATED-2025-08-24.csv');
  }
  
  if (!fs.existsSync(csvPath)) {
    console.log(`${colors.red}❌ CSV file not found: ${csvPath}${colors.reset}`);
    return;
  }
  
  const latestCSV = path.basename(csvPath);
  
  console.log(`${colors.blue}📋 AUTOFLIP QA TEST SUITE${colors.reset}\n`);
  console.log(`Testing: ${latestCSV}\n`);
  
  const tests = {
    passed: 0,
    failed: 0,
    warnings: 0
  };
  
  const issues = [];
  let rowCount = 0;
  
  // Valid Whatnot values
  const validShippingProfiles = [
    "0-1 oz", "1-3 oz", "4-7 oz", "8-11 oz", "12-15 oz",
    "1 lb", "1-2 lbs", "2-3 lbs", "3-4 lbs", "4-6 lbs", "10-14 lbs"
  ];
  
  return new Promise((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => {
        rowCount++;
        const rowIssues = [];
        
        // Test 1: Brand field populated
        if (!row.Brand || row.Brand.trim() === '') {
          rowIssues.push('Missing Brand field');
          tests.failed++;
        } else {
          tests.passed++;
        }
        
        // Test 2: Material field populated
        if (!row.Material || row.Material.trim() === '') {
          rowIssues.push('Missing Material field');
          tests.failed++;
        } else {
          tests.passed++;
        }
        
        // Test 3: Title format
        const title = row.Title;
        if (!title.startsWith('🅑')) {
          rowIssues.push('Title missing 🅑 prefix');
          tests.failed++;
        } else {
          tests.passed++;
        }
        
        if (!title.includes('|')) {
          rowIssues.push('Title missing pipe separators');
          tests.failed++;
        } else {
          tests.passed++;
        }
        
        if (!title.includes('♻️')) {
          rowIssues.push('Title missing ♻️ emoji');
          tests.failed++;
        } else {
          tests.passed++;
        }
        
        if (title.length > 80) {
          rowIssues.push(`Title too long (${title.length} chars)`);
          tests.failed++;
        } else {
          tests.passed++;
        }
        
        // Test 4: Description format
        const desc = row.Description;
        if (!desc.startsWith('The Story Behind:')) {
          rowIssues.push('Description missing "The Story Behind:" prefix');
          tests.failed++;
        } else {
          tests.passed++;
        }
        
        if (desc.includes('Size N/A')) {
          rowIssues.push('Description contains "Size N/A"');
          tests.failed++;
        } else {
          tests.passed++;
        }
        
        if (desc.includes('timeless piece')) {
          rowIssues.push('Description contains "timeless piece"');
          tests.failed++;
        } else {
          tests.passed++;
        }
        
        if (desc.includes('..')) {
          rowIssues.push('Description has double periods');
          tests.failed++;
        } else {
          tests.passed++;
        }
        
        if (desc.includes(' — ')) {
          rowIssues.push('Description using dash instead of pipe');
          tests.failed++;
        } else {
          tests.passed++;
        }
        
        // Test 5: Shipping profile
        const shipping = row['Shipping Profile'];
        if (!validShippingProfiles.includes(shipping)) {
          rowIssues.push(`Invalid shipping profile: "${shipping}"`);
          tests.failed++;
        } else {
          tests.passed++;
        }
        
        // Test 6: SKU format
        const sku = row.SKU;
        if (!sku.match(/^BB-[A-Z]{3}-\d{4}-\d{3}$/)) {
          rowIssues.push(`Invalid SKU format: ${sku}`);
          tests.warnings++;
        }
        
        // Test 7: Required fields
        const requiredFields = ['Category', 'Sub Category', 'Title', 'Description', 
                               'Quantity', 'Type', 'Price', 'SKU', 'Image URL 1'];
        requiredFields.forEach(field => {
          if (!row[field] || row[field].trim() === '') {
            rowIssues.push(`Missing required field: ${field}`);
            tests.failed++;
          }
        });
        
        // Test 8: Image URL
        if (row['Image URL 1'] && !row['Image URL 1'].includes('i.ibb.co')) {
          rowIssues.push('Image URL not from ImgBB');
          tests.warnings++;
        }
        
        // Log issues for first few rows
        if (rowIssues.length > 0 && issues.length < 10) {
          issues.push({ row: rowCount, issues: rowIssues });
        }
      })
      .on('end', () => {
        console.log(`${colors.blue}📊 TEST RESULTS${colors.reset}\n`);
        console.log(`Total Rows Tested: ${rowCount}`);
        console.log(`${colors.green}✅ Passed: ${tests.passed}${colors.reset}`);
        console.log(`${colors.red}❌ Failed: ${tests.failed}${colors.reset}`);
        console.log(`${colors.yellow}⚠️  Warnings: ${tests.warnings}${colors.reset}`);
        
        const passRate = ((tests.passed / (tests.passed + tests.failed)) * 100).toFixed(1);
        console.log(`\nPass Rate: ${passRate}%`);
        
        if (issues.length > 0) {
          console.log(`\n${colors.red}🔍 SAMPLE ISSUES (first 10):${colors.reset}`);
          issues.forEach(({ row, issues }) => {
            console.log(`\nRow ${row}:`);
            issues.forEach(issue => console.log(`  - ${issue}`));
          });
          
          if (issues.length === 10) {
            console.log('\n... and more issues in remaining rows');
          }
        }
        
        // Summary
        console.log(`\n${colors.blue}📋 SUMMARY${colors.reset}`);
        if (tests.failed === 0) {
          console.log(`${colors.green}✅ All critical tests passed!${colors.reset}`);
          console.log('CSV is ready for Whatnot upload.');
        } else {
          console.log(`${colors.red}❌ Critical issues found that need fixing.${colors.reset}`);
          console.log('Please review and fix the issues before uploading.');
        }
        
        if (tests.warnings > 0) {
          console.log(`${colors.yellow}⚠️  ${tests.warnings} warnings that should be reviewed.${colors.reset}`);
        }
        
        // Premier Shop readiness
        console.log(`\n${colors.blue}🏆 PREMIER SHOP READINESS${colors.reset}`);
        const brandComplete = issues.filter(i => i.issues.some(iss => iss.includes('Missing Brand'))).length === 0;
        const materialComplete = issues.filter(i => i.issues.some(iss => iss.includes('Missing Material'))).length === 0;
        
        console.log(`Brand Field: ${brandComplete ? '✅ Complete' : '❌ Has empty values'}`);
        console.log(`Material Field: ${materialComplete ? '✅ Complete' : '❌ Has empty values'}`);
        console.log(`Shipping Profiles: ${tests.failed === 0 ? '✅ All valid' : '❌ Has invalid values'}`);
        
        resolve();
      })
      .on('error', reject);
  });
}

// Run the tests
runQATests().catch(console.error);