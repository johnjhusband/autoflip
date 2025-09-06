const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');

async function rotateFotoflipPhotos() {
  const photoNumbers = ['8306', '8307', '8311', '8320', '8332', '8361', '8367', '8381', '8382', '8386', '8387'];
  const processedDir = '/Users/flippi/Desktop/fotoflip/processed';
  const angle = -90; // Counter-clockwise rotation
  
  console.log(`🔄 Rotating ${photoNumbers.length} photos in fotoflip/processed...\n`);
  
  for (const num of photoNumbers) {
    const filename = `IMG_${num}_processed.png`;
    const filepath = path.join(processedDir, filename);
    const backupPath = filepath + '.backup';
    
    try {
      // Create backup
      await fs.copyFile(filepath, backupPath);
      console.log(`✅ Backup created: ${filename}.backup`);
      
      // Read and rotate image
      const buffer = await fs.readFile(filepath);
      const rotated = await sharp(buffer)
        .rotate(angle)
        .toBuffer();
      
      // Save rotated image
      await fs.writeFile(filepath, rotated);
      console.log(`✅ Rotated: ${filename} (${angle}°)`);
      
    } catch (error) {
      console.error(`❌ Error with ${filename}:`, error.message);
    }
  }
  
  console.log('\n✨ Rotation complete!');
  console.log('Note: Backups saved with .backup extension');
}

rotateFotoflipPhotos().catch(console.error);