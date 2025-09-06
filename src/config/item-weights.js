// Updated weight mappings for Whatnot shipping profiles
// Based on user-provided weight updates

const ITEM_WEIGHTS = {
  // Bags
  "clutch|wallet|card holder": "4-7 oz",
  "small bag|crossbody|mini": "4-7 oz",  // Updated from 8-11 oz
  "medium bag|shoulder bag|tote": "8-11 oz",  // Updated from 1-2 lbs
  "large bag|travel|duffle": "1-2 lbs",
  
  // Shoes  
  "sandals|flats|heels": "1 lb",
  "sneakers|boots": "1-2 lbs",
  
  // Clothing
  "shirt|top|blouse": "4-7 oz",
  "dress|jacket": "8-11 oz",
  "coat|heavy jacket": "1-2 lbs",
  
  // Jewelry
  "jewelry|necklace|bracelet|ring": "0-1 oz",
  "watch": "4-7 oz",
  
  // Additional categories for luxury items
  "scarf|belt|tie": "4-7 oz",
  "sunglasses|glasses": "4-7 oz",
  "hat|cap": "4-7 oz",
  "gloves": "4-7 oz"
};

// Function to estimate shipping weight based on item description
function estimateShippingWeight(itemType, description) {
  const lowerDesc = description.toLowerCase();
  
  // Check each pattern
  for (const [pattern, weight] of Object.entries(ITEM_WEIGHTS)) {
    const patterns = pattern.split('|');
    for (const p of patterns) {
      if (lowerDesc.includes(p)) {
        return weight;
      }
    }
  }
  
  // Default weights by category
  if (itemType === 'bag') return "8-11 oz";
  if (itemType === 'shoes') return "1 lb";
  if (itemType === 'clothing') return "4-7 oz";
  if (itemType === 'jewelry') return "0-1 oz";
  
  // Safe default
  return "8-11 oz";
}

module.exports = {
  ITEM_WEIGHTS,
  estimateShippingWeight
};