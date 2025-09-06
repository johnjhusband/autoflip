#!/bin/bash

echo "🚀 Setting up Autoflip..."
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Create .env if it doesn't exist
if [ ! -f .env ]; then
  echo "📝 Creating .env file..."
  cp .env.example .env
  echo "✅ Created .env file - Please add your API keys!"
else
  echo "✅ .env file already exists"
fi

# Create output directory
OUTPUT_DIR="${OUTPUT_DIR:-/Users/flippi/Desktop/whatnot-uploads}"
echo "📁 Creating output directory: $OUTPUT_DIR"
mkdir -p "$OUTPUT_DIR"

echo ""
echo "✨ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env and add your IMGBB_API_KEY"
echo "2. Run: npm start"
echo ""