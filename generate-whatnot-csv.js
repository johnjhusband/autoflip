#!/usr/bin/env node

// Autoflip - Whatnot CSV Generator CLI
// Generates daily CSV files for bulk upload to Whatnot

require('dotenv').config();
const WhatnotCSVGenerator = require('./src/whatnot-csv-generator');
const path = require('path');

async function main() {
  console.log('\n🅑 Boca Belle Autoflip - Whatnot CSV Generator\n');
  
  // Check for required API key
  if (!process.env.IMGBB_API_KEY) {
    console.error('❌ Error: IMGBB_API_KEY not found in environment');
    console.log('\nTo get started:');
    console.log('1. Copy .env.example to .env');
    console.log('2. Get free API key from https://api.imgbb.com');
    console.log('3. Add your key to .env file\n');
    process.exit(1);
  }
  
  // Configure paths
  const config = {
    imgbbApiKey: process.env.IMGBB_API_KEY,
    inputDir: process.env.INPUT_DIR || path.join(__dirname, 'input'),
    completedDir: process.env.COMPLETED_DIR || path.join(__dirname, 'completed'),
    outputDir: process.env.OUTPUT_DIR || __dirname,
    fotoflipDir: process.env.FOTOFLIP_DIR || '/Users/flippi/Desktop/fotoflip/processed',
    brandPrefix: process.env.BRAND_PREFIX || 'BB'
  };
  
  // Initialize generator
  const generator = new WhatnotCSVGenerator(config);
  
  try {
    console.log('📂 Input folder:', config.inputDir);
    console.log('📂 Completed folder:', config.completedDir);
    console.log('📂 Output folder:', config.outputDir);
    console.log('🏷️  Brand prefix:', config.brandPrefix);
    console.log('');
    
    // Process photos
    const result = await generator.processPhotos();
    
    if (result) {
      console.log('\n✨ Done! Your CSV is ready for Whatnot upload.');
      console.log(`\n📊 Summary:`);
      console.log(`   - Items processed: ${result.itemCount}`);
      console.log(`   - CSV location: ${result.csvPath}`);
      console.log(`   - Labels: ${result.labelsPath}`);
      console.log(`\n📝 Next steps:`);
      console.log(`   1. Open the CSV and review the data`);
      console.log(`   2. Open ${path.basename(result.labelsPath)} in browser`);
      console.log(`   3. Print labels on 4x6 thermal printer (no margins, 100% scale)`);
      console.log(`   4. Stick labels on bags`);
      console.log(`   5. Upload CSV to Whatnot\n`);
    } else {
      console.log('\n📭 No photos found in input folder.');
      console.log('   Drag photos from fotoflip/processed to autoflip/input\n');
    }
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.stack) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}

// Show usage
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('Usage: node generate-whatnot-csv.js [options]');
  console.log('\nOptions:');
  console.log('  --date=YYYY-MM-DD    Generate CSV for specific date');
  console.log('  --help, -h           Show this help message');
  console.log('\nExamples:');
  console.log('  node generate-whatnot-csv.js');
  console.log('  node generate-whatnot-csv.js --date=2025-08-22');
  process.exit(0);
}

// Run the generator
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});