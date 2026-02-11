#!/bin/bash
# Build script for Render deployment

echo "Installing dependencies..."
pip install -r requirements.txt

echo "Creating database tables..."
python -m backend.seed_data || echo "Database seeding skipped or failed"

echo "Build complete!"
