// Customer vibe mappings and celebrity phrases

const CELEB_PHRASES = [
  "Trending for Fall",     // 0
  "High Resale",          // 1
  "Top Searched Bag",     // 2
  "Trending Resale Pick", // 3
  "Flips Well"            // 4
];

// Brand to CustomerVibe mappings
const CUSTOMER_VIBE_MAP = {
  "vera bradley": "Boho-Prep",
  "betsey johnson": "Everyday Avant-Garde",
  "frye": "Quiet Luxury",
  "lucky": "Quiet Luxury",
  "lucky brand": "Quiet Luxury",
  "banana republic": "Quiet Luxury",
  "cuyana": "Quiet Luxury",
  "everlane": "Quiet Luxury",
  "jw pei": "Trend Piece",
  "zara": "Trend Piece",
  "mango": "Trend Piece",
  "target": "Trend Piece"
};

// Brands that use rotating celebrity phrases
const CELEB_BRANDS = ["coach", "kate spade", "michael kors", "tory burch", "mk"];

function getCelebPhrase(sku, brand) {
  const brandLower = (brand || '').toLowerCase();
  if (!CELEB_BRANDS.includes(brandLower)) return "";

  // deterministic rotation so same SKU always maps to same phrase
  // Use the last number in SKU for better distribution
  const skuMatch = sku.match(/(\d+)$/);
  const skuNumber = skuMatch ? parseInt(skuMatch[1]) : 0;
  return CELEB_PHRASES[skuNumber % CELEB_PHRASES.length];
}

function getCustomerVibe(brand, sku, category) {
  const brandLower = (brand || '').toLowerCase();
  
  // Check if it's a celebrity brand
  const celebPhrase = getCelebPhrase(sku, brand);
  if (celebPhrase) return celebPhrase;
  
  // Check customer vibe map
  if (CUSTOMER_VIBE_MAP[brandLower]) {
    return CUSTOMER_VIBE_MAP[brandLower];
  }
  
  // Check for vintage clutches or boutique items
  if (category && (category.toLowerCase().includes('clutch') || category.toLowerCase().includes('vintage'))) {
    return "Artisanal";
  }
  
  // Default for unknown/Boca's
  if (!brand || brandLower === 'unknown' || brandLower === "boca's" || brandLower === "boca's boutique") {
    return "Artisanal";
  }
  
  return "";
}

module.exports = {
  CELEB_PHRASES,
  CUSTOMER_VIBE_MAP,
  getCelebPhrase,
  getCustomerVibe
};