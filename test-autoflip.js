// Test autoflip setup
const fs = require('fs').promises;
const path = require('path');

async function testAutoflip() {
  console.log('🧪 Testing autoflip setup...\n');
  
  try {
    // 1. Check directories
    console.log('📁 Checking directories...');
    const dirs = ['input', 'completed', 'logs'];
    for (const dir of dirs) {
      const dirPath = path.join(__dirname, dir);
      try {
        await fs.access(dirPath);
        console.log(`  ✓ ${dir}/ exists`);
      } catch {
        await fs.mkdir(dirPath, { recursive: true });
        console.log(`  ✓ ${dir}/ created`);
      }
    }
    
    // 2. Check .env
    console.log('\n🔑 Checking environment...');
    try {
      await fs.access('.env');
      console.log('  ✓ .env file exists');
      
      require('dotenv').config();
      if (process.env.IMGBB_API_KEY) {
        console.log('  ✓ IMGBB_API_KEY is set');
      } else {
        console.log('  ❌ IMGBB_API_KEY not found in .env');
      }
    } catch {
      console.log('  ❌ .env file not found');
      console.log('\n  Creating .env.example...');
      await fs.writeFile('.env.example', `# Autoflip Configuration

# Required: Get free API key from https://api.imgbb.com
IMGBB_API_KEY=your_api_key_here

# Optional: Customize paths
INPUT_DIR=./input
COMPLETED_DIR=./completed
OUTPUT_DIR=./
FOTOFLIP_DIR=/Users/flippi/Desktop/fotoflip/processed

# Optional: Brand prefix (BB = Boca Belle, FP = Flippi)
BRAND_PREFIX=BB
`);
      console.log('  ✓ Created .env.example - copy to .env and add your API key');
    }
    
    // 3. Check dependencies
    console.log('\n📦 Checking dependencies...');
    const requiredModules = ['csv-writer', 'dotenv', 'form-data', 'winston'];
    let allInstalled = true;
    
    for (const mod of requiredModules) {
      try {
        require.resolve(mod);
        console.log(`  ✓ ${mod} installed`);
      } catch {
        console.log(`  ❌ ${mod} not installed`);
        allInstalled = false;
      }
    }
    
    if (!allInstalled) {
      console.log('\n  Run: npm install');
    }
    
    // 4. Check fotoflip connection
    console.log('\n🔗 Checking fotoflip connection...');
    const fotoflipDir = process.env.FOTOFLIP_DIR || '/Users/flippi/Desktop/fotoflip/processed';
    try {
      await fs.access(fotoflipDir);
      const files = await fs.readdir(fotoflipDir);
      const processedPhotos = files.filter(f => f.endsWith('_processed.png')).length;
      console.log(`  ✓ Found fotoflip directory`);
      console.log(`  ✓ ${processedPhotos} processed photos available`);
    } catch {
      console.log(`  ❌ Cannot access fotoflip directory: ${fotoflipDir}`);
    }
    
    // 5. Summary
    console.log('\n📋 Summary:');
    console.log('  1. Drag processed photos from fotoflip to autoflip/input');
    console.log('  2. Run: npm start');
    console.log('  3. Review generated CSV');
    console.log('  4. Upload to Whatnot\n');
    
  } catch (error) {
    console.error('Error:', error);
  }
}

testAutoflip();