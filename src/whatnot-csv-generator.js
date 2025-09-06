// Whatnot CSV Generator
// Processes fotoflip images and generates Whatnot-ready CSV

const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-writer');
const { ImgBBUploader } = require('./services/imgbb-uploader');
const { getCategoryFromBrand } = require('./config/brand-mappings');
const { estimateShippingWeight } = require('./config/item-weights');
const { TaxonomyGenerator } = require('./config/taxonomy');
const WHATNOT_CONFIG = require('./config/whatnot-config');
const { toTitleCase } = require('./utils/title-case');
const { getCustomerVibe } = require('./config/customer-vibe');
const LabelGenerator = require('./label-generator');

class WhatnotCSVGenerator {
  constructor(config) {
    this.imgbbUploader = new ImgBBUploader(config.imgbbApiKey);
    this.inputDir = config.inputDir || path.join(process.cwd(), 'input');
    this.completedDir = config.completedDir || path.join(process.cwd(), 'completed');
    this.outputDir = config.outputDir || process.cwd();
    this.fotoflipDir = config.fotoflipDir || '/Users/flippi/Desktop/fotoflip/processed';
    this.taxonomyGen = new TaxonomyGenerator();
    this.brandPrefix = config.brandPrefix || 'BB'; // Boca Belle default
  }

  /**
   * Main process: scan input folder, generate CSV, move to completed
   * @returns {Promise<Object>} Result with CSV path and item count
   */
  async processPhotos() {
    console.log(`\n📦 Starting Whatnot CSV generation\n`);

    try {
      // 1. Ensure directories exist
      await this.ensureDirectories();

      // 2. Scan input folder
      const photos = await this.scanInputFolder();
      console.log(`Found ${photos.length} photos in input folder\n`);

      if (photos.length === 0) {
        console.log('No photos to process');
        return null;
      }

      // 3. Process each photo
      const rows = [];
      for (const photo of photos) {
        console.log(`Processing ${photo.filename}...`);
        
        try {
          // Upload to ImgBB
          const uploadResult = await this.imgbbUploader.uploadImage(photo.path, photo.filename);
          
          // Generate CSV row
          const row = await this.createCSVRow(photo, uploadResult.url);
          rows.push(row);
          
          console.log(`✓ ${photo.filename} processed successfully\n`);
          
        } catch (error) {
          console.error(`✗ Error processing ${photo.filename}:`, error.message);
        }
      }

      // 4. Generate CSV
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const csvPath = path.join(this.outputDir, `whatnot-${timestamp}.csv`);
      await this.saveCSV(rows, csvPath);
      
      // 5. Move processed photos to completed
      await this.moveToCompleted(photos);

      // 6. Generate labels for thermal printer
      const labelGenerator = new LabelGenerator();
      const labelsPath = path.join(this.outputDir, `labels-${timestamp}.html`);
      
      // Add callout codes to rows for labels
      const rowsWithCallouts = rows.map(row => ({
        ...row,
        calloutCode: this.extractCalloutCode(row.Title)
      }));
      
      await labelGenerator.generateLabels(rowsWithCallouts, labelsPath);

      console.log(`\n✅ CSV generated successfully!`);
      console.log(`📄 CSV: ${csvPath}`);
      console.log(`🏷️  Labels: ${labelsPath}`);
      console.log(`📋 Processed ${rows.length} items`);
      console.log(`📁 Photos moved to completed folder\n`);

      return {
        csvPath,
        labelsPath,
        itemCount: rows.length
      };

    } catch (error) {
      console.error('Error generating CSV:', error);
      throw error;
    }
  }

  /**
   * Ensure required directories exist
   */
  async ensureDirectories() {
    await fs.mkdir(this.inputDir, { recursive: true });
    await fs.mkdir(this.completedDir, { recursive: true });
    await fs.mkdir(this.outputDir, { recursive: true });
  }

  /**
   * Scan input folder for photos and load their metadata
   */
  async scanInputFolder() {
    const photos = [];
    
    try {
      const files = await fs.readdir(this.inputDir);
      
      for (const file of files) {
        if (file.match(/\.(jpg|jpeg|png)$/i)) {
          const fullPath = path.join(this.inputDir, file);
          const stats = await fs.stat(fullPath);
          
          // Extract base name to match with fotoflip metadata
          const baseName = file.replace(/_processed\.(jpg|jpeg|png)$/i, '');
          
          photos.push({
            filename: file,
            path: fullPath,
            size: stats.size,
            baseName,
            metadata: await this.loadMetadata(baseName)
          });
        }
      }
      
    } catch (error) {
      console.error('Error reading input directory:', error);
    }
    
    return photos;
  }

  /**
   * Load metadata for photo from fotoflip processing
   */
  async loadMetadata(baseName) {
    try {
      // Query the fotoflip database to find the photo ID
      const sqlite3 = require('sqlite3').verbose();
      const dbPath = path.join(process.env.HOME, 'Library/Application Support/fotoflip/fotoflip.db');
      
      return new Promise((resolve, reject) => {
        const db = new sqlite3.Database(dbPath);
        
        // Look up photo by name (e.g., IMG_8205 from IMG_8205_processed)
        const photoName = baseName + '.jpeg';
        const photoNameAlt = baseName + '.jpg';
        const photoNameAlt2 = baseName + '.png';
        
        db.get(
          `SELECT id FROM photos WHERE name IN (?, ?, ?) ORDER BY id DESC LIMIT 1`,
          [photoName, photoNameAlt, photoNameAlt2],
          async (err, row) => {
            db.close();
            
            if (err || !row) {
              console.log(`No database entry found for ${baseName}`);
              resolve(this.getDefaultMetadata());
              return;
            }
            
            // Now look for metadata in photo_{id}_* directory
            const photoId = row.id;
            const dirs = await fs.readdir(this.fotoflipDir);
            
            for (const dir of dirs) {
              if (dir.startsWith(`photo_${photoId}_`)) {
                const metadataPath = path.join(this.fotoflipDir, dir, 'metadata.json');
                
                try {
                  const metadata = JSON.parse(await fs.readFile(metadataPath, 'utf8'));
                  console.log(`Found metadata for ${baseName} (ID: ${photoId}) in ${dir}`);
                  resolve(metadata);
                  return;
                } catch (e) {
                  // Continue
                }
              }
            }
            
            console.log(`No metadata directory found for ${baseName} (ID: ${photoId})`);
            resolve(this.getDefaultMetadata());
          }
        );
      });
    } catch (error) {
      console.log(`Error loading metadata for ${baseName}:`, error);
      return this.getDefaultMetadata();
    }
  }
  
  getDefaultMetadata() {
    return {
      brand: 'Unknown',
      model: '',
      color: '',
      material: '',
      condition: '5',
      conditionText: 'Good',
      category: 'bag',
      suggestedPrice: '50'
    };
  }

  /**
   * Create CSV row for Whatnot with Boca Belle taxonomy
   */
  async createCSVRow(photo, imageUrl) {
    const metadata = photo.metadata;
    
    // Generate SKU using taxonomy
    const sku = this.taxonomyGen.generateSKU(metadata, this.brandPrefix);
    const calloutCode = this.taxonomyGen.getCalloutCode(sku);
    
    // Determine Whatnot category
    const whatnotCategory = this.mapToWhatnotCategory(metadata);
    
    // Generate title with Boca Belle format
    const title = this.generateBocaBelleTitle(metadata, calloutCode, sku);
    
    // Map condition
    const condition = this.mapToWhatnotCondition(metadata);
    
    // Determine shipping
    const shippingProfile = this.determineShipping(metadata);
    
    // Calculate price
    const price = this.calculatePrice(metadata);
    
    // Generate description
    const description = this.generateDescription(metadata);
    
    // Extract brand and material for separate fields
    let brandField = metadata.brand;
    if (!brandField || brandField === 'Unknown' || brandField === 'unknown') {
      brandField = 'TBD'; // Use TBD instead of empty
    }
    
    let materialField = metadata.material;
    if (materialField && materialField !== 'not specified') {
      materialField = materialField.replace(/synthetic leather/gi, 'Synthetic');
    } else {
      materialField = 'TBD'; // Use TBD instead of empty
    }
    
    return {
      'Category': whatnotCategory.category,
      'Sub Category': whatnotCategory.subCategory,
      'Brand': brandField,
      'Material': materialField,
      'Title': title,
      'Description': description,
      'Quantity': '1',
      'Type': 'Buy it Now',
      'Price': price.toString(), // Buy Now Price (no markup)
      'Shipping Profile': shippingProfile,
      'Offerable': 'TRUE',
      'Hazmat': 'Not Hazmat',
      'Condition': condition,
      'Cost Per Item': price.toString(), // Same as suggested price (market -15%)
      'SKU': sku,
      'Image URL 1': imageUrl,
      'Image URL 2': '',
      'Image URL 3': '',
      'Image URL 4': '',
      'Image URL 5': '',
      'Image URL 6': '',
      'Image URL 7': '',
      'Image URL 8': ''
    };
  }

  /**
   * Map to Whatnot category based on metadata
   */
  mapToWhatnotCategory(metadata) {
    const brand = (metadata.brand || '').toLowerCase();
    const category = (metadata.category || '').toLowerCase();
    
    // Check brand mappings first
    const brandMapping = getCategoryFromBrand(metadata.brand);
    if (brandMapping) {
      return brandMapping;
    }
    
    // Default mappings based on item type
    if (category.includes('wallet')) {
      return { category: 'Bags & Accessories', subCategory: 'Midrange & Fashion Bags' };
    } else if (category.includes('shoe')) {
      return { category: 'Women\'s Fashion', subCategory: 'Shoes' };
    } else if (category.includes('jewelry')) {
      return { category: 'Jewelry', subCategory: 'Fashion Jewelry' };
    }
    
    // Default to midrange & fashion bags
    return { category: 'Bags & Accessories', subCategory: 'Midrange & Fashion Bags' };
  }

  /**
   * Generate Boca Belle formatted title
   */
  generateBocaBelleTitle(metadata, calloutCode, sku) {
    let { brand, material, color, category, model } = metadata;
    
    // Check if this is a PROJECT bag
    const isProject = this.isProjectBag(metadata);
    
    // Use Boca's if no brand or if brand is Unknown
    const displayBrand = (!brand || brand === 'Unknown' || brand === 'unknown') 
      ? "Boca's" 
      : brand;
    
    // Process material for display (don't show "Synthetic" in title)
    let displayMaterial = material;
    if (material) {
      // Replace synthetic leather with vegan
      displayMaterial = material.replace(/synthetic leather/gi, 'vegan');
      // Don't show "Synthetic" alone in titles
      if (displayMaterial.toLowerCase() === 'synthetic') {
        displayMaterial = null;
      }
    }
    
    // Determine style (model or category)
    const modelLower = (model || '').toLowerCase();
    const shouldUseModel = model && 
                          modelLower !== 'not specified' && 
                          modelLower !== 'n/a' && 
                          modelLower !== 'na' &&
                          model !== brand;
    const style = shouldUseModel ? model : category || 'Bag';
    
    // Prepare suffix (callout code) first to know its length
    let suffix = '';
    if (calloutCode) {
      // Only add recycle emoji for PROJECT bags
      if (isProject) {
        suffix = ` [${calloutCode}] ♻️`;
      } else {
        suffix = ` [${calloutCode}]`;
      }
    }
    
    // Calculate max length for main title (80 minus suffix length)
    const maxMainLength = 80 - suffix.length;
    
    // Build title parts with priority (keep these in order of removal if too long)
    const coreParts = [];
    const optionalParts = [];
    
    coreParts.push('🅑');
    
    // Add PROJECT if this is a project bag
    if (isProject) {
      coreParts.push('PROJECT');
    }
    
    // Add brand and style with title case (core part)
    coreParts.push(toTitleCase(displayBrand) + ' ' + toTitleCase(style));
    
    // Add optional parts (will be removed if title too long)
    // Add material if present and not just "Synthetic"
    const materialLower = (displayMaterial || '').toLowerCase();
    if (displayMaterial && 
        materialLower !== 'not specified' && 
        materialLower !== 'not visible' &&
        materialLower !== 'n/a') {
      optionalParts.push(toTitleCase(displayMaterial));
    }
    
    // Add color if present
    const colorLower = (color || '').toLowerCase();
    if (color && 
        colorLower !== 'not specified' && 
        colorLower !== 'not visible' &&
        colorLower !== 'n/a') {
      optionalParts.push(toTitleCase(color));
    }
    
    // Get customer vibe (skip for PROJECT bags)
    if (!isProject) {
      const vibe = getCustomerVibe(brand, sku, category);
      if (vibe) {
        optionalParts.push(vibe);
      }
    }
    
    // Start with core parts
    let title = coreParts.join(' | ');
    
    // Add optional parts as long as they fit
    for (const part of optionalParts) {
      const testTitle = title + ' | ' + part;
      if (testTitle.length <= maxMainLength) {
        title = testTitle;
      } else {
        // Stop adding parts once we exceed the limit
        break;
      }
    }
    
    // If even core parts are too long, truncate intelligently
    if (title.length > maxMainLength) {
      // Never truncate in middle of callout code
      title = title.substring(0, maxMainLength);
      // Clean up any partial pipe at the end
      if (title.endsWith(' |') || title.endsWith(' | ')) {
        title = title.substring(0, title.lastIndexOf(' |')).trim();
      }
    }
    
    // Add the suffix (callout code) - this always fits
    title += suffix;
    
    return title;
  }

  /**
   * Get condition abbreviation
   */
  getConditionAbbreviation(conditionText) {
    const abbreviations = {
      'New With Tags': 'NWT',
      'New Without Tags': 'NWOT',
      'Excellent': 'EXC',
      'Very Good': 'VG',
      'Good': 'GOOD',
      'Fair': 'FAIR',
      'Poor': 'POOR'
    };
    
    return abbreviations[conditionText] || '';
  }

  /**
   * Map to Whatnot condition values
   */
  mapToWhatnotCondition(metadata) {
    // Check if this is a PROJECT bag
    const isProject = this.isProjectBag(metadata);
    if (isProject) {
      return 'Fair'; // All PROJECT bags are Fair condition
    }
    
    const conditionNum = parseInt(metadata.condition || '5');
    
    // Cap all conditions at Good (per user requirement - all bags are preloved)
    // Even NWT bags can have issues from storage (garages, peeling, etc.)
    if (conditionNum >= 5) return 'Good';  // Max condition is Good
    else if (conditionNum >= 3) return 'Fair';
    else return 'Poor';
  }

  /**
   * Check if this is a PROJECT bag based on condition
   */
  isProjectBag(metadata) {
    const conditionNum = parseInt(metadata.condition || '5');
    const notes = (metadata.conditionNotes || '').toLowerCase();
    
    // PROJECT bags: condition <= 2 OR has keywords like severe damage, missing parts, etc.
    return conditionNum <= 2 || 
           notes.includes('missing') || 
           notes.includes('broken') || 
           notes.includes('severe') ||
           notes.includes('project') ||
           notes.includes('repair');
  }

  /**
   * Determine shipping profile
   */
  determineShipping(metadata) {
    const category = (metadata.category || '').toLowerCase();
    const model = (metadata.model || '').toLowerCase();
    
    // Use weight mappings
    const shippingMap = {
      'wallet': '4-7 oz',
      'card': '4-7 oz',
      'pouch': '4-7 oz',
      'crossbody': '4-7 oz',
      'clutch': '8-11 oz',
      'shoulder': '8-11 oz',
      'satchel': '1-2 lbs',
      'tote': '1-2 lbs',
      'backpack': '1-2 lbs',
      'duffle': '3-5 lbs',
      'luggage': '3-5 lbs'
    };
    
    // Check each pattern
    for (const [pattern, profile] of Object.entries(shippingMap)) {
      if (category.includes(pattern) || model.includes(pattern)) {
        return profile;
      }
    }
    
    return '1 lb'; // Default - fixed format without 's'
  }

  /**
   * Calculate suggested price
   */
  calculatePrice(metadata) {
    // Use the AI-suggested price directly (already calculated at market -15%)
    const suggestedPrice = parseFloat(metadata.suggestedPrice) || 50;
    
    // Round to nearest $5 for cleaner pricing
    return Math.round(suggestedPrice / 5) * 5;
  }

  /**
   * Normalize brand names
   */
  normalizeBrand(brand) {
    const normalizations = {
      'louis vuitton': 'Louis Vuitton',
      'lv': 'Louis Vuitton',
      'coach': 'Coach',
      'michael kors': 'Michael Kors',
      'mk': 'Michael Kors',
      'kate spade': 'Kate Spade',
      'tory burch': 'Tory Burch',
      'gucci': 'Gucci',
      'prada': 'Prada',
      'chanel': 'Chanel',
      'ysl': 'YSL',
      'saint laurent': 'Saint Laurent',
      'fendi': 'Fendi',
      'dior': 'Dior',
      'hermes': 'Hermès',
      'hermès': 'Hermès'
    };
    
    const lower = (brand || '').toLowerCase();
    return normalizations[lower] || brand;
  }

  /**
   * Generate item description
   */
  generateDescription(metadata) {
    // Check if this is a PROJECT bag
    const isProject = this.isProjectBag(metadata);
    
    // PROJECT bags get special description
    if (isProject) {
      return "Projects are fun to fix up. Please ask your questions. No returns.";
    }
    
    // Regular description for non-PROJECT bags
    const parts = [];
    
    // Start with "The Story Behind"
    let description = "The Story Behind: ";
    
    // Add brand and model (don't show "Unknown" in description)
    const displayBrand = (!metadata.brand || metadata.brand === 'Unknown' || metadata.brand === 'unknown') 
      ? "Boca's" 
      : metadata.brand;
    
    const modelLowerDesc = (metadata.model || '').toLowerCase();
    const shouldIncludeModel = metadata.model && 
                              metadata.model !== displayBrand && 
                              modelLowerDesc !== 'not specified' &&
                              modelLowerDesc !== 'n/a' &&
                              modelLowerDesc !== 'na';
    
    if (shouldIncludeModel) {
      parts.push(`${displayBrand} ${metadata.model}`);
    } else {
      parts.push(displayBrand);
    }
    
    // Add material - replace synthetic leather with vegan, skip if just "Synthetic"
    const matLower = (metadata.material || '').toLowerCase();
    if (metadata.material && 
        matLower !== 'not specified' && 
        matLower !== 'not visible' &&
        matLower !== 'n/a') {
      let displayMaterial = metadata.material.replace(/synthetic leather/gi, 'vegan');
      // Don't show "Synthetic" alone in descriptions
      if (displayMaterial.toLowerCase() !== 'synthetic') {
        parts.push(displayMaterial);
      }
    }
    
    // Size section - only include if not N/A
    const sizeLower = (metadata.size || '').toLowerCase();
    if (metadata.size && 
        sizeLower !== 'not specified' && 
        sizeLower !== 'not visible' &&
        sizeLower !== 'unknown' && 
        sizeLower !== 'n/a') {
      parts.push(`Size ${metadata.size}`);
    }
    
    // Condition notes
    const condNotesLower = (metadata.conditionNotes || '').toLowerCase();
    if (metadata.conditionNotes && 
        condNotesLower !== 'not specified' &&
        condNotesLower !== 'not visible' &&
        condNotesLower !== 'n/a') {
      parts.push(metadata.conditionNotes);
    }
    
    // Add "let's review together" for heavy wear or fair condition
    const conditionNum = parseInt(metadata.condition || '5');
    if (conditionNum <= 5 || metadata.conditionText === 'Fair' || 
        (metadata.conditionNotes && metadata.conditionNotes.toLowerCase().includes('heavy wear'))) {
      parts.push("let's review together");
    }
    
    // Join parts with pipe separator (like titles)
    description += parts.join(' | ');
    
    // Add MSRP if available
    if (metadata.msrp && metadata.msrp !== 'unknown') {
      description += ` | MSRP $${metadata.msrp}`;
    }
    
    // Add footer text (removed "timeless piece" phrase)
    description += '. I\'m here for any questions. Enjoy 20 free flips at flippi.ai 🖤';
    
    // Clean up any double periods
    description = description.replace(/\.\.+/g, '.');
    
    return description;
  }

  /**
   * Save rows as CSV using Whatnot format
   */
  async saveCSV(rows, csvPath) {
    if (rows.length === 0) {
      throw new Error('No rows to save');
    }
    
    const csvWriter = csv.createObjectCsvWriter({
      path: csvPath,
      header: [
        { id: 'Category', title: 'Category' },
        { id: 'Sub Category', title: 'Sub Category' },
        { id: 'Brand', title: 'Brand' },
        { id: 'Material', title: 'Material' },
        { id: 'Title', title: 'Title' },
        { id: 'Description', title: 'Description' },
        { id: 'Quantity', title: 'Quantity' },
        { id: 'Type', title: 'Type' },
        { id: 'Price', title: 'Price' },
        { id: 'Shipping Profile', title: 'Shipping Profile' },
        { id: 'Offerable', title: 'Offerable' },
        { id: 'Hazmat', title: 'Hazmat' },
        { id: 'Condition', title: 'Condition' },
        { id: 'Cost Per Item', title: 'Cost Per Item' },
        { id: 'SKU', title: 'SKU' },
        { id: 'Image URL 1', title: 'Image URL 1' },
        { id: 'Image URL 2', title: 'Image URL 2' },
        { id: 'Image URL 3', title: 'Image URL 3' },
        { id: 'Image URL 4', title: 'Image URL 4' },
        { id: 'Image URL 5', title: 'Image URL 5' },
        { id: 'Image URL 6', title: 'Image URL 6' },
        { id: 'Image URL 7', title: 'Image URL 7' },
        { id: 'Image URL 8', title: 'Image URL 8' }
      ]
    });
    
    await csvWriter.writeRecords(rows);
  }

  /**
   * Extract callout code from title
   */
  extractCalloutCode(title) {
    const match = (title || '').match(/\[([A-Z]\d{2})\]/);
    return match ? match[1] : 'XXX';
  }

  /**
   * Move processed photos to completed folder
   */
  async moveToCompleted(photos) {
    for (const photo of photos) {
      const destPath = path.join(this.completedDir, photo.filename);
      await fs.rename(photo.path, destPath);
    }
  }
}

module.exports = WhatnotCSVGenerator;