// Fix sideways photos that were processed without EXIF rotation
const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');

async function fixRotatedPhotos() {
  const processedDir = '/Users/flippi/Desktop/fotoflip/processed';
  const completedDir = '/Users/flippi/Desktop/autoflip/completed';
  
  console.log('🔄 Checking for sideways photos...\n');
  
  // Get all processed photos
  const files = await fs.readdir(completedDir);
  const processedPhotos = files.filter(f => f.endsWith('_processed.png'));
  
  console.log(`Found ${processedPhotos.length} processed photos to check\n`);
  
  for (const photo of processedPhotos) {
    const photoPath = path.join(completedDir, photo);
    
    try {
      // Read image metadata
      const metadata = await sharp(photoPath).metadata();
      
      // Check if image appears to be sideways (width > height for portrait photos)
      // This is a simple heuristic - you might need to manually specify which ones
      console.log(`${photo}: ${metadata.width}x${metadata.height}`);
      
      // For now, I'll create a manual rotation function
      // You can specify which photos need rotation
      
    } catch (error) {
      console.error(`Error checking ${photo}:`, error.message);
    }
  }
  
  // Manual rotation function
  console.log('\n📝 To rotate specific photos, use:');
  console.log('node fix-rotated-photos.js rotate IMG_XXXX_processed.png [angle]');
  console.log('Angles: 90 (clockwise), -90 (counter-clockwise), 180\n');
}

// Handle command line arguments
async function main() {
  const args = process.argv.slice(2);
  
  if (args[0] === 'rotate' && args[1]) {
    const filename = args[1];
    const angle = parseInt(args[2]) || 90;
    
    const completedPath = path.join('/Users/flippi/Desktop/autoflip/completed', filename);
    const backupPath = path.join('/Users/flippi/Desktop/autoflip/completed', filename + '.backup');
    
    try {
      // Create backup
      await fs.copyFile(completedPath, backupPath);
      console.log(`✅ Created backup: ${filename}.backup`);
      
      // Rotate image
      const buffer = await fs.readFile(completedPath);
      const rotated = await sharp(buffer)
        .rotate(angle)
        .toBuffer();
      
      await fs.writeFile(completedPath, rotated);
      console.log(`✅ Rotated ${filename} by ${angle} degrees`);
      
      // Also check if it exists in fotoflip processed folder
      const fotoflipPath = path.join('/Users/flippi/Desktop/fotoflip/processed', filename);
      try {
        await fs.access(fotoflipPath);
        await fs.writeFile(fotoflipPath, rotated);
        console.log(`✅ Also updated in fotoflip/processed folder`);
      } catch (e) {
        // File doesn't exist in fotoflip folder
      }
      
    } catch (error) {
      console.error(`❌ Error rotating ${filename}:`, error.message);
    }
  } else if (args[0] === 'batch-rotate') {
    // Rotate multiple files
    console.log('\n🔄 Batch rotation mode\n');
    console.log('Which photos are sideways? (Enter photo numbers separated by commas)');
    console.log('Example: 8205,8210,8215\n');
    
    // List all photos with numbers
    const completedDir = '/Users/flippi/Desktop/autoflip/completed';
    const files = await fs.readdir(completedDir);
    const photos = files.filter(f => f.endsWith('_processed.png')).sort();
    
    photos.forEach(photo => {
      const num = photo.match(/IMG_(\d+)/)?.[1];
      if (num) console.log(`  ${num}: ${photo}`);
    });
    
  } else {
    // Default: show all photos and their dimensions
    await fixRotatedPhotos();
  }
}

main().catch(console.error);