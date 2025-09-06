// Boca/Flippi Date-style Taxonomy (Coach-inspired)
// SKU Pattern: [BrandPrefix]-[CategoryCode]-[YYMM]-[Seq]

const TAXONOMY_CONFIG = {
  // Brand Prefixes
  brandPrefixes: {
    'BB': 'Boca Belle',
    'FP': 'Flippi'
  },
  
  // Category Codes
  categoryCodes: {
    'TOT': 'Tote',
    'CRB': 'Crossbody', 
    'WLT': 'Wallet',
    'CLT': 'Clutch',
    'BCK': 'Backpack',
    'SHL': 'Shoulder Bag',
    'SAT': 'Satchel',
    'HBG': 'Handbag',
    'EVE': 'Evening Bag',
    'BKT': 'Bucket Bag',
    'DUF': 'Duffle',
    'TRV': 'Travel Bag',
    'PCH': 'Pouch',
    'CRD': 'Card Holder',
    'BLT': 'Belt',
    'SCF': 'Scarf',
    'ACC': 'Accessory',
    'SHO': 'Shoes',
    'JWL': 'Jewelry',
    'WCH': 'Watch'
  },
  
  // Keywords that map to category codes
  categoryKeywords: {
    'tote|shopper|carryall': 'TOT',
    'crossbody|cross body|messenger': 'CRB',
    'wallet|billfold': 'WLT',
    'clutch|wristlet|envelope': 'CLT',
    'backpack|rucksack': 'BCK',
    'shoulder|hobo': 'SHL',
    'satchel|doctor bag|bowler': 'SAT',
    'handbag|purse|bag': 'HBG',
    'evening|minaudiere': 'EVE',
    'bucket': 'BKT',
    'duffle|duffel|weekender': 'DUF',
    'travel|luggage|carry-on': 'TRV',
    'pouch|cosmetic|makeup': 'PCH',
    'card case|card holder': 'CRD',
    'belt': 'BLT',
    'scarf|shawl|wrap': 'SCF',
    'charm|keychain|strap': 'ACC',
    'shoe|heel|boot|sandal|sneaker': 'SHO',
    'necklace|bracelet|ring|earring': 'JWL',
    'watch': 'WCH'
  },
  
  // Title format patterns by brand
  titleFormats: {
    'luxury': '{brand} {model} {size} {color} {material}',
    'designer': '{brand} {style} {color} {category}',
    'contemporary': '{brand} {color} {category} {model}',
    'vintage': 'Vintage {brand} {model} {era}',
    'default': '{brand} {category} {color}'
  }
};

class TaxonomyGenerator {
  constructor() {
    this.dailySequence = new Map(); // Track sequences by date
  }
  
  /**
   * Generate SKU based on taxonomy pattern
   * @param {Object} itemData - Item metadata
   * @param {string} brandPrefix - BB or FP
   * @returns {string} Generated SKU
   */
  generateSKU(itemData, brandPrefix = 'FP') {
    // Get category code
    const categoryCode = this.detectCategoryCode(itemData);
    
    // Get current YYMM
    const now = new Date();
    const yy = now.getFullYear().toString().slice(-2);
    const mm = (now.getMonth() + 1).toString().padStart(2, '0');
    const yymm = yy + mm;
    
    // Get sequence number
    const dateKey = now.toISOString().split('T')[0];
    const currentSeq = this.dailySequence.get(dateKey) || 0;
    const seq = (currentSeq + 1).toString().padStart(3, '0');
    this.dailySequence.set(dateKey, currentSeq + 1);
    
    return `${brandPrefix}-${categoryCode}-${yymm}-${seq}`;
  }
  
  /**
   * Generate callout code from SKU
   * @param {string} sku - Full SKU
   * @returns {string} Callout code (e.g., T01, C45)
   */
  getCalloutCode(sku) {
    const parts = sku.split('-');
    if (parts.length < 4) return '';
    
    const categoryCode = parts[1];
    const seq = parts[3];
    
    // Get first letter of category
    const categoryInitial = TAXONOMY_CONFIG.categoryCodes[categoryCode]?.[0] || 'X';
    
    // Get last 2 digits of sequence
    const seqDigits = seq.slice(-2);
    
    return `${categoryInitial}${seqDigits}`;
  }
  
  /**
   * Detect category code from item metadata
   */
  detectCategoryCode(itemData) {
    const searchText = `${itemData.model} ${itemData.description} ${itemData.category}`.toLowerCase();
    
    // Check keywords
    for (const [keywords, code] of Object.entries(TAXONOMY_CONFIG.categoryKeywords)) {
      const keywordList = keywords.split('|');
      for (const keyword of keywordList) {
        if (searchText.includes(keyword)) {
          return code;
        }
      }
    }
    
    // Default to HBG (handbag) if no match
    return 'HBG';
  }
  
  /**
   * Generate formatted title based on brand and taxonomy
   */
  generateTitle(itemData, sku) {
    const { brand, model, color, size, material, category } = itemData;
    
    // Determine format based on brand
    let format = TAXONOMY_CONFIG.titleFormats.default;
    
    if (this.isLuxuryBrand(brand)) {
      format = TAXONOMY_CONFIG.titleFormats.luxury;
    } else if (this.isVintage(itemData)) {
      format = TAXONOMY_CONFIG.titleFormats.vintage;
    }
    
    // Build title from format
    let title = format;
    const replacements = {
      '{brand}': brand || '',
      '{model}': model || '',
      '{size}': size || '',
      '{color}': color || '',
      '{material}': material || '',
      '{category}': this.getCategoryName(sku),
      '{style}': model || category || '',
      '{era}': this.detectEra(itemData.description)
    };
    
    for (const [placeholder, value] of Object.entries(replacements)) {
      title = title.replace(placeholder, value);
    }
    
    // Clean up extra spaces and trim
    title = title.replace(/\s+/g, ' ').trim();
    
    // Add callout code if space allows
    const callout = this.getCalloutCode(sku);
    if (callout && title.length + callout.length + 3 <= 80) {
      title = `${title} [${callout}]`;
    }
    
    // Ensure max 80 chars
    return title.substring(0, 80);
  }
  
  /**
   * Get category name from SKU
   */
  getCategoryName(sku) {
    const parts = sku.split('-');
    const code = parts[1];
    return TAXONOMY_CONFIG.categoryCodes[code] || 'Bag';
  }
  
  /**
   * Check if brand is luxury
   */
  isLuxuryBrand(brand) {
    const luxuryBrands = [
      'hermès', 'hermes', 'chanel', 'louis vuitton', 'gucci', 'prada',
      'fendi', 'dior', 'saint laurent', 'ysl', 'celine', 'balenciaga',
      'bottega veneta', 'valentino', 'givenchy', 'loewe'
    ];
    
    return luxuryBrands.some(lb => brand.toLowerCase().includes(lb));
  }
  
  /**
   * Check if item is vintage
   */
  isVintage(itemData) {
    const desc = (itemData.description || '').toLowerCase();
    return desc.includes('vintage') || desc.includes('retro') || 
           desc.includes('1950') || desc.includes('1960') || 
           desc.includes('1970') || desc.includes('1980') ||
           desc.includes('1990');
  }
  
  /**
   * Detect era from description
   */
  detectEra(description) {
    const desc = (description || '').toLowerCase();
    const eras = {
      '1950s': ['1950', '50s', 'fifties'],
      '1960s': ['1960', '60s', 'sixties', 'mod'],
      '1970s': ['1970', '70s', 'seventies', 'disco'],
      '1980s': ['1980', '80s', 'eighties'],
      '1990s': ['1990', '90s', 'nineties', 'y2k'],
      '2000s': ['2000', '00s', 'millennium']
    };
    
    for (const [era, keywords] of Object.entries(eras)) {
      if (keywords.some(kw => desc.includes(kw))) {
        return era;
      }
    }
    
    return '';
  }
}

module.exports = {
  TAXONOMY_CONFIG,
  TaxonomyGenerator
};