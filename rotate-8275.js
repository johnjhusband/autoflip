const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');

async function rotate8275() {
  const processedDir = '/Users/flippi/Desktop/fotoflip/processed';
  const photo = 'IMG_8275_processed.png';
  const filepath = path.join(processedDir, photo);
  const backupPath = filepath + '.backup';
  
  console.log('🔄 Rotating IMG_8275 upside down...\n');
  
  try {
    // Create backup
    await fs.copyFile(filepath, backupPath);
    console.log(`✅ Backup created: ${photo}.backup`);
    
    // Read and rotate image 180 degrees
    const buffer = await fs.readFile(filepath);
    const rotated = await sharp(buffer)
      .rotate(180)
      .toBuffer();
    
    // Save rotated image
    await fs.writeFile(filepath, rotated);
    console.log(`✅ Rotated ${photo} (180° - upside down)\n`);
    
  } catch (error) {
    console.error(`❌ Error with ${photo}:`, error.message);
  }
}

rotate8275().catch(console.error);