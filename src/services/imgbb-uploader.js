// ImgBB upload service for Whatnot images
const fetch = require('node-fetch');
const fs = require('fs').promises;
const FormData = require('form-data');

class ImgBBUploader {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://api.imgbb.com/1/upload';
  }

  /**
   * Upload image to ImgBB
   * @param {string} imagePath - Path to image file
   * @param {string} name - Optional name for the image
   * @returns {Promise<Object>} Upload response with URL
   */
  async uploadImage(imagePath, name = null) {
    try {
      // Read image file
      const imageBuffer = await fs.readFile(imagePath);
      const base64Image = imageBuffer.toString('base64');
      
      // Prepare form data
      const formData = new FormData();
      formData.append('key', this.apiKey);
      formData.append('image', base64Image);
      
      if (name) {
        formData.append('name', name);
      }
      
      // Upload to ImgBB
      console.log(`Uploading ${imagePath} to ImgBB...`);
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(`ImgBB upload failed: ${result.error?.message || 'Unknown error'}`);
      }
      
      console.log(`✓ Uploaded successfully: ${result.data.url}`);
      
      return {
        url: result.data.url,
        displayUrl: result.data.display_url,
        deleteUrl: result.data.delete_url,
        size: result.data.size,
        name: result.data.title,
        imgbbData: result.data
      };
      
    } catch (error) {
      console.error('ImgBB upload error:', error);
      throw error;
    }
  }

  /**
   * Upload multiple images in batch
   * @param {Array<string>} imagePaths - Array of image paths
   * @returns {Promise<Array>} Array of upload results
   */
  async uploadBatch(imagePaths) {
    const results = [];
    
    // Upload sequentially to respect rate limits
    for (const imagePath of imagePaths) {
      try {
        const result = await this.uploadImage(imagePath);
        results.push({
          success: true,
          imagePath,
          ...result
        });
        
        // Small delay to avoid rate limits (free tier)
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (error) {
        results.push({
          success: false,
          imagePath,
          error: error.message
        });
      }
    }
    
    return results;
  }
}

// Helper function to set up ImgBB
async function setupImgBB() {
  // Check for API key in environment or config
  const apiKey = process.env.IMGBB_API_KEY || '';
  
  if (!apiKey) {
    console.log('\n⚠️  ImgBB API Key Required');
    console.log('1. Go to https://imgbb.com');
    console.log('2. Sign up for free account');
    console.log('3. Go to https://api.imgbb.com');
    console.log('4. Get your API key');
    console.log('5. Set IMGBB_API_KEY in your .env file\n');
    return null;
  }
  
  return new ImgBBUploader(apiKey);
}

module.exports = {
  ImgBBUploader,
  setupImgBB
};