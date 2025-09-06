const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');

async function rotateSpecificPhotos() {
  const processedDir = '/Users/flippi/Desktop/fotoflip/processed';
  
  const rotations = [
    { photo: 'IMG_8306_processed.png', angle: 180, description: 'upside down' },
    { photo: 'IMG_8310_processed.png', angle: -90, description: 'rotate left' }
  ];
  
  console.log('🔄 Rotating specific photos...\n');
  
  for (const { photo, angle, description } of rotations) {
    const filepath = path.join(processedDir, photo);
    const backupPath = filepath + '.backup-2';
    
    try {
      // Create backup
      await fs.copyFile(filepath, backupPath);
      console.log(`✅ Backup created: ${photo}.backup-2`);
      
      // Read and rotate image
      const buffer = await fs.readFile(filepath);
      const rotated = await sharp(buffer)
        .rotate(angle)
        .toBuffer();
      
      // Save rotated image
      await fs.writeFile(filepath, rotated);
      console.log(`✅ Rotated ${photo} (${angle}° - ${description})\n`);
      
    } catch (error) {
      console.error(`❌ Error with ${photo}:`, error.message);
    }
  }
  
  console.log('✨ Rotations complete!');
}

rotateSpecificPhotos().catch(console.error);