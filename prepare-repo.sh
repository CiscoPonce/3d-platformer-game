#!/bin/bash
# Script to prepare the repository for clean commit

echo "🧹 Cleaning up repository..."

# Remove unnecessary documentation files
echo "Removing documentation files..."
rm -f ANIMATION_*.md
rm -f BLENDER_*.md
rm -f CIRCUIT_*.md
rm -f CITY_*.md
rm -f COLLISION_*.md
rm -f DETAILED_*.md
rm -f ELEMENT_*.md
rm -f FINAL_*.md
rm -f FIX_*.md
rm -f GAME_*.md
rm -f IMPLEMENTATION_*.md
rm -f IMPORT_*.md
rm -f IMPROVEMENTS_*.md
rm -f INSTALL_*.md
rm -f LAYOUT_*.md
rm -f MIXAMO_*.md
rm -f PAPAGALLO_*.md
rm -f PAPAGAYO_*.md
rm -f PERFORMANCE_*.md
rm -f POSITIONING_*.md
rm -f PRELUDE_*.md
rm -f PROJECT_*.md
rm -f QUICK_*.md
rm -f SPAWN_*.md
rm -f STAGE_*.md
rm -f TEST_*.md
rm -f UNITY_*.md
rm -f VISUAL_*.md

# Remove Blender files
echo "Removing Blender files..."
rm -f *.blend
rm -f *.blend1
rm -f *.blend2
rm -f *.fbx
rm -f papagayo_10_for_mixamo.fbx
rm -f "Standard Walk.fbx"

# Remove unnecessary model files (keep only papagayo_10.glb)
echo "Cleaning up model files..."
cd client/public/models/
rm -f papagallo_walking.glb
rm -f papagayo_bobbing.glb
rm -f papagayo_dynamic.glb
rm -f papagayo_final.glb
rm -f papagayo_mixamo.glb
rm -f papagayo_mixamo_fixed.glb
rm -f papagayo_mixamo_scaled.glb
rm -f papagayo_mixamo_textured.glb
rm -f papagayo_resized.glb
rm -f papagayo_webp.glb
rm -f papagayo_10_animated.fbx
rm -f papagayo_improved_v2.fbx
rm -f papagallo.obj
cd ../../..

# Remove image files (except those in client/public)
echo "Removing unnecessary images..."
rm -f *.png
rm -f *.jpg
rm -f *.jpeg
rm -f *.svg
rm -f Geko.glb

# Remove temporary directories
echo "Removing temporary directories..."
rm -rf exports/
rm -rf lods/
rm -rf task1/
rm -rf task2/
rm -rf Images/
rm -rf blender-mcp/

# Remove scripts
rm -f scale-gltf.js
rm -f prelude_worls.tsx

# Remove Replit files
rm -f .replit
rm -f replit.md

# Git operations
echo "📦 Preparing git repository..."

# Add all changes
git add .

# Show status
echo ""
echo "✅ Repository cleaned! Current status:"
git status --short

echo ""
echo "📝 Files ready to commit:"
echo "  - Essential game code (client/, server/, shared/)"
echo "  - Main character model (papagayo_10.glb)"
echo "  - Configuration files"
echo "  - README.md"
echo ""
echo "To commit, run:"
echo "  git commit -m 'Initial commit: 3D Platformer Game - Circuit Board City'"
echo "  git push origin main"
