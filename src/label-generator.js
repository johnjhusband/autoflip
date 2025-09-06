/**
 * Label Generator for 4x6 Thermal Printer
 * Creates individual labels for each item with all details
 */

const fs = require('fs').promises;
const path = require('path');

class LabelGenerator {
  constructor() {
    // 4x6 inch label at 203 DPI (typical thermal printer)
    // But we'll use CSS inches for simplicity
    this.labelWidth = '4in';
    this.labelHeight = '6in';
  }

  /**
   * Generate HTML file with printable labels
   */
  async generateLabels(items, outputPath = 'labels.html') {
    const labelsHtml = items.map(item => this.createLabel(item)).join('');
    const fullHtml = this.wrapInTemplate(labelsHtml);
    
    await fs.writeFile(outputPath, fullHtml);
    console.log(`✅ Generated ${items.length} labels: ${outputPath}`);
    console.log('📄 Open in browser and print (no margins, 100% scale)');
    
    return outputPath;
  }

  /**
   * Create a single label for an item
   */
  createLabel(item) {
    // Determine category type for the label
    const categoryType = this.getCategoryType(item);
    
    // Clean up title - remove emoji and extra spaces
    const cleanTitle = (item.Title || '').replace('🅑', '').trim();
    
    // Truncate description to fit on label
    const shortDesc = this.truncateText(item.Description || '', 180);
    
    return `
      <div class="label">
        <div class="header">
          <div class="callout">${item.calloutCode || this.extractCalloutCode(item.Title)}</div>
          <div class="category">${categoryType}</div>
        </div>
        <div class="sku">${item.SKU || ''}</div>
        <div class="title">${cleanTitle}</div>
        <div class="details">
          <div class="detail-item">
            <span class="detail-label">Condition:</span>
            <span class="detail-value">${item.Condition || 'Good'}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Price:</span>
            <span class="detail-value">$${item.Price || '0'}</span>
          </div>
        </div>
        <div class="description">${shortDesc}</div>
        <div class="footer">
          <div class="bin-location">Bin: ___________</div>
          <div class="notes">Notes: ___________</div>
        </div>
      </div>
    `;
  }

  /**
   * Determine category type from item data
   */
  getCategoryType(item) {
    const title = (item.Title || '').toLowerCase();
    const category = (item.Category || '').toLowerCase();
    const subCategory = (item['Sub Category'] || '').toLowerCase();
    
    // Check for PROJECT bags
    if (title.includes('project')) {
      return 'PROJECT';
    }
    
    // Check for specific types
    if (category.includes('wallet') || title.includes('wallet')) {
      return 'Wallet';
    }
    if (title.includes('crossbody')) {
      return 'Crossbody';
    }
    if (title.includes('clutch')) {
      return 'Clutch';
    }
    if (title.includes('tote')) {
      return 'Tote';
    }
    
    // Check for Artisanal
    if (title.includes('artisanal') || title.includes("boca's")) {
      return 'Artisanal';
    }
    
    // Default to general category
    return 'Bag';
  }

  /**
   * Extract callout code from title
   */
  extractCalloutCode(title) {
    const match = title.match(/\[([A-Z]\d{2})\]/);
    return match ? match[1] : 'XXX';
  }

  /**
   * Truncate text to fit on label
   */
  truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  }

  /**
   * Wrap labels in HTML template with print styles
   */
  wrapInTemplate(labelsHtml) {
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Inventory Labels - 4x6 Thermal Printer</title>
  <style>
    /* Reset and base styles */
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: Arial, Helvetica, sans-serif;
      background: #f0f0f0;
    }
    
    /* Label styles - each label is exactly 4x6 inches */
    .label {
      width: 4in;
      height: 6in;
      background: white;
      border: 1px solid #ccc;
      padding: 0.25in;
      page-break-after: always;
      page-break-inside: avoid;
      position: relative;
      display: flex;
      flex-direction: column;
      margin-bottom: 0.5in; /* For screen viewing */
    }
    
    /* Header with callout code and category */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 0.2in;
      border-bottom: 3px solid black;
      padding-bottom: 0.1in;
    }
    
    .callout {
      font-size: 48pt;
      font-weight: bold;
      line-height: 1;
    }
    
    .category {
      font-size: 16pt;
      font-weight: bold;
      text-align: right;
      margin-top: 0.1in;
      background: #000;
      color: white;
      padding: 5px 10px;
      border-radius: 5px;
    }
    
    /* SKU */
    .sku {
      font-size: 10pt;
      color: #666;
      margin-bottom: 0.15in;
    }
    
    /* Title */
    .title {
      font-size: 14pt;
      font-weight: bold;
      line-height: 1.2;
      margin-bottom: 0.15in;
      word-wrap: break-word;
    }
    
    /* Details grid */
    .details {
      display: flex;
      gap: 0.5in;
      margin-bottom: 0.15in;
    }
    
    .detail-item {
      font-size: 12pt;
    }
    
    .detail-label {
      font-weight: bold;
    }
    
    .detail-value {
      margin-left: 5px;
    }
    
    /* Description */
    .description {
      font-size: 10pt;
      line-height: 1.3;
      flex-grow: 1;
      margin-bottom: 0.15in;
      overflow: hidden;
    }
    
    /* Footer with write-in fields */
    .footer {
      border-top: 1px solid #ccc;
      padding-top: 0.1in;
      font-size: 11pt;
    }
    
    .bin-location,
    .notes {
      margin-bottom: 0.1in;
      display: flex;
      align-items: baseline;
    }
    
    .bin-location::before {
      content: "";
      flex: 1;
      border-bottom: 1px solid #999;
      margin-left: 0.1in;
    }
    
    .notes::before {
      content: "";
      flex: 1;
      border-bottom: 1px solid #999;
      margin-left: 0.1in;
    }
    
    /* Print styles */
    @media print {
      body {
        background: white;
      }
      
      .label {
        margin: 0;
        border: none;
        box-shadow: none;
      }
      
      /* Hide everything except labels */
      .no-print {
        display: none;
      }
    }
    
    /* Screen preview helpers */
    @media screen {
      body {
        padding: 1in;
      }
      
      .instructions {
        background: #fffbdd;
        border: 2px solid #f0d000;
        padding: 20px;
        margin-bottom: 30px;
        border-radius: 10px;
      }
      
      .instructions h1 {
        margin-bottom: 10px;
      }
      
      .instructions ul {
        margin-left: 20px;
      }
    }
  </style>
</head>
<body>
  <div class="instructions no-print">
    <h1>🏷️ Thermal Printer Labels (4x6)</h1>
    <p><strong>Printing Instructions:</strong></p>
    <ul>
      <li>Use 4x6 thermal labels</li>
      <li>Print settings: No margins, 100% scale, Portrait orientation</li>
      <li>Select your thermal printer (Munbyn, Rollo, etc.)</li>
      <li>Each item prints on its own label</li>
    </ul>
    <p><strong>Label Contents:</strong> Callout code, category, title, condition, price, and description</p>
  </div>
  
  ${labelsHtml}
</body>
</html>`;
  }
}

module.exports = LabelGenerator;