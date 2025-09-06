// Brand to Whatnot category/subcategory mappings
// Used to automatically categorize items based on extracted brand

const BRAND_MAPPINGS = {
  // Luxury Handbag Brands
  "hermès|hermes|birkin|kelly": {
    category: "Bags & Accessories",
    subcategory: "Luxury Bags & Accessories",
    keywords: ["birkin", "kelly", "constance", "evelyne", "garden party"]
  },
  
  "louis vuitton|lv|vuitton": {
    category: "Bags & Accessories",
    subcategory: "Luxury Bags & Accessories",
    keywords: ["speedy", "neverfull", "alma", "pochette", "keepall"]
  },
  
  "chanel": {
    category: "Bags & Accessories",
    subcategory: "Luxury Bags & Accessories",
    keywords: ["flap", "boy bag", "gabrielle", "2.55", "classic"]
  },
  
  "gucci": {
    category: "Bags & Accessories",
    subcategory: "Luxury Bags & Accessories",
    keywords: ["marmont", "dionysus", "ophidia", "jackie", "bamboo"]
  },
  
  "prada": {
    category: "Bags & Accessories",
    subcategory: "Luxury Bags & Accessories",
    keywords: ["galleria", "cahier", "re-edition", "cleo", "nylon"]
  },
  
  "fendi": {
    category: "Bags & Accessories",
    subcategory: "Luxury Bags & Accessories",
    keywords: ["baguette", "peekaboo", "sunshine", "first", "mon tresor"]
  },
  
  "dior|christian dior": {
    category: "Bags & Accessories",
    subcategory: "Luxury Bags & Accessories",
    keywords: ["lady dior", "book tote", "saddle", "montaigne", "bobby"]
  },
  
  "ysl|yves saint laurent|saint laurent": {
    category: "Bags & Accessories",
    subcategory: "Luxury Bags & Accessories",
    keywords: ["lou", "kate", "loulou", "envelope", "sac de jour"]
  },
  
  "celine|céline": {
    category: "Bags & Accessories",
    subcategory: "Luxury Bags & Accessories",
    keywords: ["luggage", "belt bag", "triomphe", "cabas", "nano"]
  },
  
  "balenciaga": {
    category: "Bags & Accessories",
    subcategory: "Luxury Bags & Accessories",
    keywords: ["city", "hourglass", "le cagole", "neo classic"]
  },
  
  // Mid-range Handbag Brands
  "coach": {
    category: "Bags & Accessories",
    subcategory: "Midrange & Fashion Bags",
    keywords: ["signature", "rogue", "parker", "prairie", "tabby"]
  },
  
  "michael kors|mk": {
    category: "Bags & Accessories",
    subcategory: "Midrange & Fashion Bags",
    keywords: ["jet set", "selma", "hamilton", "mercer"]
  },
  
  "kate spade": {
    category: "Bags & Accessories",
    subcategory: "Midrange & Fashion Bags",
    keywords: ["margaux", "nicola", "cameron", "molly"]
  },
  
  "marc jacobs": {
    category: "Bags & Accessories",
    subcategory: "Midrange & Fashion Bags",
    keywords: ["snapshot", "softshot", "groove", "tote bag"]
  },
  
  "tory burch": {
    category: "Bags & Accessories",
    subcategory: "Midrange & Fashion Bags",
    keywords: ["fleming", "mcgraw", "robinson", "ella"]
  },
  
  // Sneaker Brands
  "nike|jordan|air jordan": {
    category: "Sneakers & Streetwear",
    subcategory: "Sneakers",
    keywords: ["air max", "dunk", "blazer", "air force", "jordan"]
  },
  
  "adidas": {
    category: "Sneakers & Streetwear",
    subcategory: "Sneakers",
    keywords: ["yeezy", "ultraboost", "nmd", "stan smith", "superstar"]
  },
  
  "new balance": {
    category: "Sneakers & Streetwear",
    subcategory: "Sneakers",
    keywords: ["550", "990", "2002r", "327"]
  },
  
  // Luxury Shoe Brands
  "christian louboutin|louboutin": {
    category: "Women's Fashion",
    subcategory: "Women's Shoes",
    keywords: ["red sole", "pigalle", "so kate", "decollete"]
  },
  
  "jimmy choo": {
    category: "Women's Fashion",
    subcategory: "Women's Shoes",
    keywords: ["romy", "bing", "saeda", "love"]
  },
  
  "manolo blahnik": {
    category: "Women's Fashion",
    subcategory: "Women's Shoes",
    keywords: ["hangisi", "bb", "campari", "chaos"]
  },
  
  // Jewelry Brands
  "tiffany|tiffany & co": {
    category: "Jewelry",
    subcategory: "Fine & Precious Metals",
    keywords: ["return to", "atlas", "love", "bone cuff"]
  },
  
  "cartier": {
    category: "Jewelry",
    subcategory: "Fine & Precious Metals",
    keywords: ["love bracelet", "juste un clou", "trinity", "panthère"]
  },
  
  "david yurman": {
    category: "Jewelry",
    subcategory: "Fine & Precious Metals",
    keywords: ["cable", "albion", "chatelaine", "renaissance"]
  }
};

// Function to find category based on brand
function getCategoryFromBrand(brandText) {
  const lowerBrand = brandText.toLowerCase();
  
  for (const [pattern, mapping] of Object.entries(BRAND_MAPPINGS)) {
    const patterns = pattern.split('|');
    for (const p of patterns) {
      if (lowerBrand.includes(p)) {
        return {
          category: mapping.category,
          subCategory: mapping.subcategory,
          brandInfo: mapping
        };
      }
    }
  }
  
  return null;
}

// Function to enhance title with model keywords
function enhanceTitle(brand, model, description) {
  const brandMapping = getCategoryFromBrand(brand);
  if (!brandMapping) return `${brand} ${model}`.trim();
  
  const lowerDesc = description.toLowerCase();
  const keywords = brandMapping.brandInfo.keywords || [];
  
  // Find matching keywords in description
  const foundKeywords = keywords.filter(kw => lowerDesc.includes(kw.toLowerCase()));
  
  if (foundKeywords.length > 0) {
    return `${brand} ${foundKeywords[0]} ${model}`.trim();
  }
  
  return `${brand} ${model}`.trim();
}

module.exports = {
  BRAND_MAPPINGS,
  getCategoryFromBrand,
  enhanceTitle
};