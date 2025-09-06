# 🅑 Autoflip - Whatnot CSV Generator

Automated CSV generation for Whatnot bulk uploads with AI-powered metadata extraction and Boca Belle taxonomy.

## 🚀 Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up ImgBB API key**
   - Copy `.env.example` to `.env`
   - Get free API key from https://api.imgbb.com
   - Add key to `.env` file

3. **Process photos**
   - Drag photos from `fotoflip/processed` to `autoflip/input`
   - Run: `npm start`
   - Review generated CSV
   - Photos move to `completed` folder

## 📁 Workflow

```
fotoflip/processed/    →    autoflip/input/    →    autoflip/completed/
   (beautified)         (drag selected)         (after CSV generation)
                                ↓
                        whatnot-2025-08-22.csv
```

## 🏷️ Boca Belle Taxonomy

### SKU Format
`BB-[Category]-[YYMM]-[Seq]`
- Example: `BB-TOT-2508-001` (Tote, Aug 2025, #001)

### Title Format
`🅑 [Brand] [Material] [Condition] [Callout]`
- Example: `🅑 Louis Vuitton Canvas GOOD [T01]`

### Category Codes
- TOT = Tote
- CRB = Crossbody
- WLT = Wallet
- CLT = Clutch
- SHL = Shoulder Bag
- ... (see taxonomy.js for full list)

## 📊 Features

- **AI Metadata Extraction**: Brand, model, color, condition, price
- **Smart Categorization**: Maps to Whatnot categories
- **Price Suggestions**: Market average -15%
- **Image Hosting**: Automatic upload to ImgBB
- **Batch Processing**: Handle multiple items at once
- **SKU Generation**: Date-based tracking

## ⚙️ Configuration

Edit `.env` file:
```env
# Required
IMGBB_API_KEY=your_api_key_here

# Optional paths
INPUT_DIR=./input
COMPLETED_DIR=./completed
OUTPUT_DIR=./
FOTOFLIP_DIR=/Users/flippi/Desktop/fotoflip/processed

# Brand prefix (BB = Boca Belle)
BRAND_PREFIX=BB
```

## 📝 CSV Fields

The generated CSV includes:
- Item Title (🅑 format)
- SKU (BB-XXX-YYMM-###)
- Brand (normalized)
- Description
- Starting Bid (AI suggested)
- Buy Now Price (1.5x bid)
- Shipping Profile (weight-based)
- Category & Sub Category
- Condition
- Image URL (ImgBB hosted)

## 🎯 Usage Tips

1. **Photo Selection**: Choose your best shots from fotoflip
2. **Price Review**: AI suggests prices, but always review
3. **Cost Per Item**: Add manually in CSV before upload
4. **Batch Size**: Process 20-50 items at a time

## 🔧 Troubleshooting

- **No photos found**: Check `input` folder has images
- **ImgBB error**: Verify API key in `.env`
- **Missing metadata**: Photos need fotoflip processing first
- **CSV not opening**: Use Excel/Numbers, not TextEdit

## 📈 Time Savings

- Manual upload: 5 min/item × 50 items = 4+ hours
- Autoflip: 5 min total (98% time saved!)

## 🤝 Support

Created by flippi.ai for Boca Belle inventory management.