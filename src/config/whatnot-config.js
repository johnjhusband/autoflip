// Complete Whatnot configuration
// These values MUST match exactly or CSV will be rejected

const WHATNOT_CONFIG = {
  // Main categories (from Values tab)
  categories: [
    "Action Figures",
    "Antiques, Vintage & Ephemera",
    "Arts & Handmade",
    "Baby & Kids",
    "Bags & Accessories",
    "Beauty",
    "Books",
    "Candles & Aromatherapy",
    "Car Parts",
    "Case Packs & Bundles",
    "Coins & Money",
    "Comics & Manga",
    "Disneyana",
    "Electronics",
    "Estate Sales & Storage Units",
    "Food & Drink",
    "Home & Garden",
    "Jewelry",
    "Knives & Hunting",
    "Men's Fashion",
    "Movies",
    "Music",
    "Outdoor Gear",
    "Pallets",
    "Pet Supplies",
    "Rocks & Crystals",
    "Sneakers & Streetwear",
    "Sporting Gear",
    "Sports Cards",
    "Sports Memorabilia",
    "Stickers",
    "Toys & Hobbies",
    "Trading Card Games",
    "Video Games",
    "Watches",
    "Women's Fashion",
    "and Whatnot"
  ],

  // Shipping profiles (exact values from template)
  shippingProfiles: [
    "0-1 oz",
    "1-3 oz",
    "4-7 oz",
    "8-11 oz",
    "12-15 oz",
    "1 lb",
    "1-2 lbs",
    "2-3 lbs",
    "3-4 lbs",
    "4-6 lbs",
    "10-14 lbs"
  ],

  // Fixed values
  types: ["Buy it Now", "Auction", "Giveaway"],
  hazmat: ["Not Hazmat", "Hazmat - Standard", "Hazmat - Lithium Battery"],
  
  // Category-specific conditions
  getConditionsForCategory(category, subcategory) {
    // Luxury Bags & Accessories
    if (subcategory === "Luxury Bags & Accessories") {
      return [
        "New With Tags",
        "Excellent",
        "Very Good",
        "Good",
        "Fair",
        "Poor"
      ];
    }
    
    // Fashion categories
    if (category === "Women's Fashion" || category === "Men's Fashion" || 
        subcategory === "Midrange & Fashion Bags") {
      return [
        "New With Tags",
        "New without Tags",
        "New with Defects",
        "Pre-owned - Excellent",
        "Pre-owned - Good",
        "Pre-owned - Fair",
        "Pre-owned - Damaged"
      ];
    }
    
    // Jewelry
    if (category === "Jewelry") {
      return [
        "New",
        "New with defects",
        "Pre-owned - Excellent",
        "Pre-owned - Good",
        "Pre-owned - Fair",
        "Pre-owned - Damaged"
      ];
    }
    
    // Sneakers
    if (subcategory === "Sneakers") {
      return [
        "New",
        "New With Defects",
        "Used",
        "Not Specified"
      ];
    }
    
    // Default conditions
    return [
      "New with box",
      "New without box",
      "New with defects",
      "Pre-owned - Excellent",
      "Pre-owned - Good",
      "Pre-owned - Fair",
      "Pre-owned - Damaged"
    ];
  },
  
  // Get subcategories for a category
  getSubcategories(category) {
    const subcategoryMap = {
      "Bags & Accessories": [
        "Luxury Bags & Accessories",
        "Midrange & Fashion Bags",
        "Other Accessories"
      ],
      "Women's Fashion": [
        "Other Women's Fashion",
        "Women's Activewear",
        "Women's Contemporary",
        "Women's Shoes",
        "Women's True Vintage",
        "Y2K"
      ],
      "Men's Fashion": [
        "Men's Modern",
        "Men's Vintage Clothing",
        "Other Men's Fashion",
        "Sports Jerseys"
      ],
      "Jewelry": [
        "Contemporary Costume",
        "Fine & Precious Metals",
        "Handcrafted & Artisan Jewelry",
        "Men's Jewelry",
        "Vintage & Antique Jewelry"
      ],
      "Sneakers & Streetwear": [
        "Sneakers",
        "Streetwear"
      ]
    };
    
    return subcategoryMap[category] || [];
  }
};

module.exports = WHATNOT_CONFIG;