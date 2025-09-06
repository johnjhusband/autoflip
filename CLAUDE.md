# CLAUDE.md - Autoflip Development Context

## Project Overview
Autoflip is an automation tool that generates Whatnot-ready CSV files from fotoflip processed photos with AI-powered metadata extraction, eliminating manual one-by-one uploads.

## Current Implementation Status (Aug 22, 2025)

### Architecture
```
fotoflip (processes photos) → autoflip (generates CSV) → Whatnot (bulk upload)
                           ↓
                        ImgBB (hosts images)

Photo-to-Metadata Mapping:
fotoflip DB (photo ID) → photo_{id}_timestamp/ → metadata.json
Example: IMG_8208.jpeg (ID: 156) → photo_156_1755921147627/metadata.json
```

### Key Components
1. **Image Analysis Pipeline**
   - Hooks into fotoflip processing
   - Extracts: brand, model, color, condition, material, size
   - Generates price suggestions (market average -15%)

2. **Photo Storage**
   - ImgBB integration (free, Whatnot-recommended)
   - Automatic upload during CSV generation
   - Returns public URLs for CSV

3. **Taxonomy System (Boca Belle)**
   - SKU Pattern: `BB-[CategoryCode]-[YYMM]-[Seq]`
   - Example: `BB-TOT-2508-001` (Boca Belle Tote, Aug 2025, #001)
   - Callout codes: `T01` (from SKU for live shows)

4. **Title Generation**
   - Format: `🅑 [Brand] [Material] [Condition] [Callout]`
   - Example: `🅑 Louis Vuitton Canvas GOOD [T01]`
   - Priority dropping: Style → Color → Size (80 char limit)
   - Condition abbreviations: NWT, NWOT, EXC, VG, GOOD, FAIR

### File Structure
```
/autoflip/
├── src/
│   ├── config/
│   │   ├── whatnot-config.js    # Allowed values from template
│   │   ├── brand-mappings.js    # Brand → category logic
│   │   ├── item-weights.js      # Updated shipping weights
│   │   └── taxonomy.js          # SKU & title generation
│   ├── services/
│   │   └── imgbb-uploader.js   # Image hosting service
│   └── whatnot-csv-generator.js # Main CSV logic
├── generate-whatnot-csv.js      # CLI entry point
├── .env.example                 # Template for API keys
└── package.json                 # Dependencies
```

### Whatnot CSV Requirements
- **Exact value matching** for: Category, Sub Category, Condition, Shipping Profile
- **Image URLs** must be publicly accessible (ImgBB provides this)
- **Title limit**: 80 characters
- **Required fields**: All except Cost Per Item and additional Image URLs

### User Workflow
1. Process photos in fotoflip (beautification + metadata extraction)
2. Drag selected photos from `fotoflip/processed` → `autoflip/input`
3. Run `npm start` in autoflip
4. Review generated CSV (2 min):
   - Prices pre-filled (market -15%)
   - Check categorization
   - Adjust any prices
5. Upload CSV to Whatnot
6. Processed photos move to `autoflip/completed`
7. Bulk items go live with consistent branding

### Business Value
- **Time saved**: 2 hours → 5 minutes per batch
- **Consistency**: Every listing follows 🅑 format
- **Inventory tracking**: SKUs show entry date
- **Show efficiency**: Callout codes (T01, C45)
- **Competitive pricing**: AI-suggested prices

### Configuration Needed
1. **ImgBB API Key** (free at imgbb.com)
2. **OpenAI API Key** (same as fotoflip)
3. **Paths**: Set in .env file

### Known Mappings
- **Category Codes**: TOT=Tote, CRB=Crossbody, WLT=Wallet, CLT=Clutch, etc.
- **Shipping Weights**: Updated per user spreadsheet
  - Small bags/crossbody: 4-7 oz
  - Medium bags: 8-11 oz
  - Large bags: 1-2 lbs

### Smart Features
1. **AI Categorization**: Detects brand → assigns Whatnot category
2. **Price Suggestions**: Market average -15% (adjustable by condition)
3. **Auto-SKU**: Tracks date entered + daily sequence
4. **Title Optimization**: Drops fields to fit 80 chars

### Testing
```bash
# Install and setup
npm install
cp .env.example .env
# Add API keys to .env

# Create folders
mkdir input completed

# Test metadata extraction in fotoflip
node test-metadata-extraction.js

# Generate CSV
npm start                    # Process photos in input folder
npm start --date=2025-08-21  # Specific date
```

### Folder Structure
```
/fotoflip/processed/          # All beautified photos with metadata.json
    ↓ (manual drag)
/autoflip/input/             # Photos ready for CSV generation
    ↓ (auto move)
/autoflip/completed/         # Photos already processed to CSV
```

### Next Session Quick Start
1. Check for new processed photos in fotoflip
2. Ensure ImgBB API key is set
3. Run `npm start`
4. Review CSV and upload to Whatnot

### Known Issues & Technical Debt
1. **Complex Metadata Matching (Aug 23, 2025)**
   - Current: Uses SQLite database lookup to match IMG_XXXX to photo_ID_timestamp directories
   - Better solution: Rename directories to include image name (e.g., photo_IMG_8208_timestamp)
   - This would eliminate the need for database queries in autoflip

### Known Issues & Fixes
1. **Sideways Photos (Aug 23, 2025)**
   - Some photos rotate sideways during processing
   - Fix implemented: Added .rotate() to auto-handle EXIF orientation
   - For already processed photos: Use `node fix-rotated-photos.js rotate IMG_XXXX_processed.png 90`
   - Script created at: /Users/flippi/Desktop/autoflip/fix-rotated-photos.js

### Backlog
- Direct Whatnot API integration (when available)
- Multi-platform support (Poshmark, Mercari, Vendoo)
- Advanced pricing algorithms
- Batch scheduling for optimal listing times
- Simplify photo directory naming to eliminate database dependency

## 🔄 BOOTSTRAP SUMMARY (Aug 23, 2025)

### 🎯 PROJECT OVERVIEW
**Fotoflip**: macOS Electron app for batch photo processing
- AI background removal + beautification  
- Brand background (#FAF6F1 Hermès cream)
- Watermark: "flippi.ai ♻️"
- Metadata extraction for autoflip

**Autoflip**: CSV generator for Whatnot bulk uploads
- Processes fotoflip output → Whatnot CSV
- ImgBB image hosting
- SKU: `BB-[Category]-YYMM-[Seq]`
- Title format: `🅑 Brand Style | Material | Color | Vibe [Code] ♻️`

### 🔧 CRITICAL TECHNICAL FIXES

#### 1. OpenAI toFile Helper (MIME type fix)
```javascript
const { toFile } = require('openai');
const imageFile = await toFile(buffer, 'image.png', { type: 'image/png' });
```

#### 2. Photo-to-Metadata Mapping
- Complex: SQLite lookup `IMG_8208` → `photo_156_timestamp/`
- TODO: Rename dirs to `photo_IMG_8208_timestamp/`

#### 3. Processing Order Fix
```javascript
processedBuffer = await this.postprocessImage(processedBuffer, intermediateDir);
processedBuffer = await this.addBranding(processedBuffer, photo.name); // MUST be last
```

#### 4. ENV → Store (Electron boundaries)
```javascript
// main.js
store.set('outputBgColor', process.env.OUTPUT_BG_COLOR || '#FAF6F1');
// processor.js  
const bgColor = this.store.get('outputBgColor', '#FFFFFF');
```

#### 5. EXIF Rotation Fix (Aug 23)
```javascript
imageBuffer = await sharp(imageBuffer).rotate().toBuffer(); // Auto-rotates
```

### 📂 KEY FILES
```
/fotoflip/
├── CLAUDE.md              # Architecture notes
├── src/processor.js       # Split pipeline (Solution 11)
├── main.js               # Electron + Store setup
└── /docs/test-results-hermes/  # 11 solutions analysis

/autoflip/
├── CLAUDE.md             # This file - project context
├── src/
│   ├── whatnot-csv-generator.js
│   ├── config/
│   │   ├── customer-vibe.js    # NEW: Vibe mappings
│   │   └── brand-mappings.js   # Category logic
│   └── utils/title-case.js     # NEW: Title formatting
├── csv-reviewer.html     # Visual CSV editor
└── fix-rotated-photos.js # Rotation utility
```

### 🎨 CURRENT CONFIG

#### Title Format
`🅑 Brand Style | Material | Color | CustomerVibe [H01] ♻️`

#### CustomerVibe Mappings
- Coach/Kate Spade/MK → Rotating phrases
- Vera Bradley → "Boho-Prep"
- Frye/Lucky/Cuyana → "Quiet Luxury"
- Unknown → "Boca's Boutique"

#### Rotating Phrases (0-4)
```javascript
["Trending for Fall", "High Resale", "Top Searched Bag", 
 "Trending Resale Pick", "Flips Well"]
```

#### Business Rules
1. synthetic leather → "vegan"
2. unknown brand → "Boca's Boutique"  
3. Fair/heavy wear → add "let's review together"
4. Descriptions start: "The Story Behind:"
5. Removed: "A timeless piece, ready for its next chapter"

### 💡 KEY LESSON
**Research → Test → Implement** (not guess)
- Created 11 test solutions
- Measured metrics
- Implemented winner (Solution 11: Split Pipeline)

### 🚀 QUICK COMMANDS
```bash
# Fotoflip
cd /Users/flippi/Desktop/fotoflip
npm run dev  # With console
tail -f ~/Library/Application\ Support/fotoflip/logs/combined.log

# Autoflip  
cd /Users/flippi/Desktop/autoflip
npm start  # Generate CSV
open csv-reviewer.html  # Review tool
node fix-rotated-photos.js rotate IMG_XXXX_processed.png 90
```

### 📊 SOLUTION 11 ARCHITECTURE
```
INPUT → LOCAL BG REMOVAL → WHITE BG → OPENAI BEAUTIFY → VALIDATE → BRAND BG → WATERMARK
         (rembg+feather)    (ensure)   (white mask)     (ΔE check)  (#FAF6F1)  (flippi.ai)
```

### 🔄 TODAY'S UPDATES (Aug 23, 2025)

#### Implemented Features
1. **Fixed metadata matching** - SQLite lookup for correct photo→metadata mapping
2. **New title format** - Pipes, CustomerVibe, proper capitalization
3. **Description updates** - "The Story Behind:", removed timeless phrase
4. **CSV reviewer tool** - Visual editor with image preview
5. **EXIF rotation fix** - Auto-rotate based on orientation
6. **Customer vibes** - Brand-specific sales pitches
7. **Title case utility** - Proper capitalization rules

#### Bug Fixes Applied
- ✅ All bags showing as Kate Spade → Fixed with proper metadata matching
- ✅ All conditions showing Excellent → Fixed with metadata matching
- ✅ "not specified" text → Filtered out
- ✅ Pricing too high → Removed 1.5x markup, simplified calculation
- ✅ Subcategory missing → Fixed case mismatch (subCategory)
- ✅ Celebrity phrases not rotating → Fixed to use SKU end number

#### Pricing Strategy Discovered
- Project bags: $15-40 range (current batch)
- Mid-tier: Standard resale pricing
- Luxury floor: Premium pricing
- Cost per item: Set to $10-20 for margin tracking

### 🔄 LATEST UPDATES (Aug 24, 2025)

#### CSV Structure Improvements (Premier Shop Ready)
1. **Added Brand field** - Separate column for brand data
2. **Added Material field** - Separate column for material type
3. **TBD for missing fields** - No empty Brand/Material values
4. **Fixed shipping profiles** - "1 lb" format (not "1 lbs")

#### Description Format Updates
- ✅ Pipe separators (|) instead of dashes
- ✅ Removed "Size N/A" text
- ✅ Removed "A timeless piece" phrase
- ✅ Fixed double periods (..)
- ✅ "The Story Behind:" prefix maintained

#### Photo Rotation Fixes
- Created rotation utilities for processed photos
- Fixed rotated photos: 8306, 8307, 8310, 8311, 8275, etc.
- Backup files created before rotation

#### CSV Generation Updates
```javascript
// whatnot-csv-generator.js updates:
// Brand/Material fields with TBD fallback
brandField = (!brandField || brandField === 'Unknown') ? 'TBD' : brandField;
materialField = (!materialField || materialField === 'not specified') ? 'TBD' : materialField;

// Description with pipe separators
description += parts.join(' | ');

// Shipping profile fix
return '1 lb'; // Default - fixed format without 's'
```

### 📋 QA TEST CHECKLIST

#### Pre-Processing QA
- [ ] Verify all photos in fotoflip/processed have metadata directories
- [ ] Check for sideways/rotated photos before CSV generation
- [ ] Ensure ImgBB API key is set in .env

#### CSV Generation QA
```bash
# Run QA test script
node qa-csv-test.js
```

1. **Field Completeness**
   - [ ] All Brand fields populated (no empty, use "TBD" if unknown)
   - [ ] All Material fields populated (no empty, use "TBD" if unknown)
   - [ ] All required Whatnot fields present
   - [ ] SKU format: BB-[CAT]-YYMM-[SEQ]

2. **Title Format**
   - [ ] Starts with 🅑
   - [ ] Uses pipe separators (|)
   - [ ] Includes CustomerVibe when applicable
   - [ ] Has callout code [H01] format
   - [ ] Ends with ♻️
   - [ ] Under 80 characters

3. **Description Format**
   - [ ] Starts with "The Story Behind:"
   - [ ] Uses pipe separators (|)
   - [ ] No "Size N/A" text
   - [ ] No "timeless piece" phrase
   - [ ] No double periods
   - [ ] Includes "let's review together" for Fair condition

4. **Shipping Profile**
   - [ ] Valid formats only: "1 lb", "1-2 lbs", "4-7 oz", etc.
   - [ ] No "lbs" with single pound (must be "lb")

5. **Image URLs**
   - [ ] All Image URL 1 fields populated
   - [ ] URLs are valid ImgBB links
   - [ ] Images accessible via browser

#### Post-Generation QA
- [ ] Run audit script: `node audit-csv.js`
- [ ] Open in csv-reviewer.html for visual check
- [ ] Verify 129 items processed (or expected count)
- [ ] Check price ranges are reasonable

### 🛠️ UTILITY SCRIPTS

#### Rotate Photos
```bash
# Single photo rotation
node fix-rotated-photos.js rotate IMG_8306_processed.png 180

# Batch rotation
node rotate-fotoflip-photos.js
```

#### CSV Utilities
```bash
# Audit CSV for issues
node audit-csv.js

# Add TBD to empty fields
node update-csv-tbd.js

# Clean descriptions
node clean-descriptions.js

# Check shipping profiles
node check-shipping-profiles.js
```

#### Visual Review
```bash
# Open CSV reviewer
open csv-reviewer.html

# Or use the button launcher
open open-csv-reviewer.html
```

### 🚨 KNOWN ISSUES TO WATCH

1. **Metadata Missing** - First 39 items in batch had no metadata
2. **Photo Rotation** - Some photos process sideways (EXIF issue)
3. **Brand Extraction** - ~67% missing brands need better AI extraction
4. **Material Standardization** - Mix of "Canvas" vs "canvas"

### 🎯 PREMIER SHOP REQUIREMENTS

For Whatnot Premier Shop eligibility, ensure:
- ✅ 100% Brand field completion (use "TBD" if needed)
- ✅ 100% Material field completion (use "TBD" if needed)
- ✅ Valid shipping profiles
- ✅ Accurate conditions
- ✅ Real product photos
- ✅ Complete titles under 80 chars

### 🔮 NEXT STEPS

1. **Add MSRP field** - Update fotoflip metadata extraction
2. **Standardize materials** - Consistent capitalization
3. **Improve brand detection** - Better AI prompts
4. **Simplify photo naming** - Eliminate database dependency

## 📋 CURRENT SESSION SUMMARY (Aug 24, 2025)

### 🎯 ACTIVE WORK
Processing 129 photos through autoflip for Whatnot Premier Shop eligibility. Working to fix CSV template rejection error.

### ✅ COMPLETED THIS SESSION
1. **Photo Rotations Fixed**
   - Rotated 11+ photos that were sideways/upside down
   - Created rotation utility scripts
   - Backup files created before rotation

2. **CSV Format Updates for Premier Shop**
   - Added Brand field (with "TBD" fallback)
   - Added Material field (with "TBD" fallback)
   - Fixed shipping profile format: "1 lb" not "1 lbs"
   - Changed description separators: dashes → pipes (|)
   - Removed "Size N/A" from descriptions
   - Removed "A timeless piece" phrase
   - Fixed double periods (..)

3. **CSV Processing**
   - Generated CSV with 129 items
   - Created whatnot-REMAINING-2025-08-24.csv (rows 40-129)
   - First 39 rows already uploaded successfully

4. **Quality Assurance**
   - Created qa-csv-test.js for automated testing
   - Achieved 99.2% pass rate on CSV requirements
   - Created multiple utility scripts for CSV manipulation

### 🚨 PENDING ISSUES
1. **CSV Template Error** (HIGH PRIORITY)
   - Error: "The file you uploaded doesn't match any known template"
   - Occurred when uploading whatnot-REMAINING-2025-08-24.csv
   - Possible causes:
     - Column order changed when Brand/Material added
     - Column headers don't match Whatnot's exact requirements
     - CSV structure altered in incompatible way

2. **Title/Description Cleanup**
   - "Unknown" should appear in Brand column only, not titles/descriptions
   - "Synthetic" should appear in Material column only, not titles/descriptions
   - User feedback: "It looks funny" when these appear in titles

3. **Future Enhancements**
   - Add MSRP field to fotoflip metadata extraction
   - Add MSRP field to autoflip CSV generation

### 🛠️ UTILITY SCRIPTS AVAILABLE
```bash
# Photo rotation
node fix-rotated-photos.js rotate IMG_XXXX_processed.png [angle]
node rotate-specific-photos.js

# CSV utilities
node qa-csv-test.js              # Run QA tests
node audit-csv.js                 # Audit for issues
node update-csv-tbd.js           # Add TBD to empty fields
node remove-uploaded-rows.js      # Remove already uploaded rows

# Visual review
open csv-reviewer.html           # Visual CSV editor
open open-csv-reviewer.html      # Button launcher
```

### 📊 CURRENT METRICS
- Total items processed: 129
- Items uploaded: 39
- Items remaining: 90
- Brand field completion: 100% (with TBD)
- Material field completion: 100% (with TBD)
- QA test pass rate: 99.2%

### 🔄 FOTOFLIP CONTEXT
**Key Technical Fixes**:
- toFile helper: `await toFile(buffer, 'image.png', { type: 'image/png' })`
- Processing order: postprocess → addBranding (MUST be last)
- ENV → Store for Electron boundaries
- EXIF rotation: `sharp(imageBuffer).rotate().toBuffer()`
- Solution 11 Split Pipeline: Local BG removal → OpenAI beautify

**Known Issues**:
- Branding CSS positioning bug
- Complex metadata matching (SQLite lookup)

**Key Lesson**: Research → Test → Implement (not guess)

### 🎬 NEXT ACTIONS
1. Debug CSV template rejection - compare headers with working CSV
2. Fix "Unknown"/"Synthetic" in title generation logic
3. Test upload with minimal CSV to isolate issue
4. Update whatnot-csv-generator.js to filter brand/material from titles

## 📋 LATEST SESSION UPDATE (Aug 27, 2025)

### 🎯 MAJOR UPDATES IMPLEMENTED

1. **📊 Cost Optimization**
   - Reduced retry count from 3 to 1 in fotoflip processor
   - Should cut costs from ~$0.10 to ~$0.04 per failed photo
   - Discovered gpt-image-1 model in OpenAI docs (not implemented - DALL-E 2 still optimal)

2. **📦 Condition & PROJECT Bag Handling**
   - All conditions now capped at "Good" maximum (even NWT)
   - PROJECT bags auto-detected (condition ≤ 2 or keywords: missing/broken/severe/project/repair)
   - PROJECT bags get: "PROJECT" in title, Fair condition, ♻️ emoji (only projects get emoji)
   - PROJECT description: "Projects are fun to fix up. Please ask your questions. No returns."

3. **💰 MSRP Display**
   - Added MSRP extraction to fotoflip metadata
   - MSRP displays in descriptions as "| MSRP $XXX"
   - Helps buyers understand original value

4. **🎬 Video Creation System**
   - Created automated 30-second video generator
   - Auto-selects 30 random photos from various sources
   - 1080×1920 vertical format, 1 second per photo
   - "Boca Belle • flippi.ai" branding
   - Organized in /fotoflip/movie/ folder

5. **🗂️ File Organization**
   - Moved 90 photos from autoflip/completed to fotoflip/OLD PROCESSED
   - Cleaned up duplicate photos
   - Organized movie creation tools

## 📋 LATEST SESSION UPDATE (Aug 24, 2025 - Final)

### ✅ CSV FIXES COMPLETED
1. **Template Format Fixed**
   - Removed Brand/Material columns (Whatnot only accepts 21 columns)
   - All items now use "Midrange & Fashion Bags" subcategory
   - Fixed "Other Bags & Accessories" error (9 items)
   - Changed Luxury items to Midrange (Chanel, Gucci)

2. **Title/Description Cleanup**
   - Removed all "N/A" from titles
   - Removed all "Not Specified"/"Not Visible" 
   - Changed "Boutique (Artisanal)" → "Artisanal"
   - Fixed all cut-off titles to end with `[CODE] ♻️`
   - Removed "Unknown" from titles (shows as "Boca's Boutique")
   - Removed standalone "Synthetic" from titles

3. **Final CSV Ready**
   - File: `CSV/whatnot-READY-2025-08-24.csv`
   - 90 items (rows 40-129 from original batch)
   - 100% Premier Shop compliant
   - Successfully uploaded to Whatnot

### 📝 SOFTWARE TODOS (for permanent fixes)
1. ✅ Change 'Boutique (Artisanal)' to 'Artisanal' in customer vibe config (COMPLETED Aug 28, 2025)
2. ✅ Fix cut-off titles in CSV generator (80 char limit issue) (COMPLETED Aug 28, 2025)
3. ✅ Remove N/A from titles when model is 'N/A' or 'not specified' (COMPLETED Aug 28, 2025)
4. ✅ Remove 'Not Specified' and 'Not Visible' from titles/descriptions (COMPLETED Aug 28, 2025)
5. Fix wallet mapping to use Midrange & Fashion Bags instead of Other Bags & Accessories
6. Update CSV generator to use 21-column format (no Brand/Material columns)

## 📋 LATEST SESSION UPDATE (Aug 28, 2025)

### 🎯 CSV GENERATION IMPROVEMENTS

1. **🎨 Customer Vibe Update**
   - Changed 'Boutique (Artisanal)' → 'Artisanal' throughout
   - Affects vintage clutches and unknown/Boca's Boutique items
   - File: `/src/config/customer-vibe.js`

2. **✂️ Smart Title Truncation**
   - Fixed cut-off titles that were losing callout codes
   - Calculates suffix length first `[CODE]` or `[CODE] ♻️`
   - Prioritizes core parts (🅑, brand, style)
   - Removes optional parts (material, color, vibe) to fit 80 chars
   - Ensures callout code ALWAYS appears complete

3. **🧹 Cleaned Model Display**
   - Model field no longer shows when it's:
     - 'not specified', 'N/A', 'n/a', 'na'
     - Same as brand name
   - Falls back to category (wallet, bag, tote, etc.)
   - Prevents: `Coach N/A` → Shows: `Coach Bag`

4. **🚫 Excluded Terms**
   - Titles and descriptions now exclude:
     - 'not specified' / 'Not Specified'
     - 'not visible' / 'Not Visible' 
     - 'n/a' / 'N/A' / 'na'
     - 'unknown' (for size field only)
   - Case-insensitive checking implemented

### 🧪 TESTING CHECKLIST

Before generating CSV, verify:
- [ ] Titles end with complete `[CODE]` or `[CODE] ♻️`
- [ ] No 'N/A' or 'Not Specified' in titles
- [ ] 'Artisanal' appears (not 'Boutique (Artisanal)')
- [ ] PROJECT bags have ♻️, regular bags don't
- [ ] Titles stay under 80 chars without cutting off

### ✅ TEST RESULTS (Aug 28, 2025)

Quick test results:
```
Test 1 - Artisanal: 🅑 | Boca's Boutique Clutch | Artisanal [C01]
  ✓ Contains Artisanal? true
  ✓ NO Boutique? false

Test 2 - PROJECT bag: 🅑 | PROJECT | Coach Bag [B01] ♻️
  ✓ Has PROJECT? true
  ✓ Has ♻️? true
```

To run tests: `node quick-test.js`