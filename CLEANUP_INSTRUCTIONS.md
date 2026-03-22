# Repository Cleanup Instructions

## Quick Start

To clean up the repository and prepare it for commit, run:

```bash
./prepare-repo.sh
```

This will automatically remove all unnecessary files and prepare the repository.

## Manual Cleanup (Alternative)

If you prefer to clean up manually, follow these steps:

### Step 1: Remove Documentation Files

```bash
rm -f *_*.md  # Removes all development documentation
```

Keep only:
- README.md
- REPOSITORY_CONTENTS.md (optional)

### Step 2: Remove Blender Files

```bash
rm -f *.blend *.blend1 *.blend2 *.fbx
rm -f "Standard Walk.fbx"
rm -f papagayo_10_for_mixamo.fbx
```

### Step 3: Clean Up Models Directory

```bash
cd client/public/models/
# Keep only papagayo_10.glb
rm -f papagallo_walking.glb
rm -f papagayo_bobbing.glb
rm -f papagayo_dynamic.glb
rm -f papagayo_final.glb
rm -f papagayo_mixamo*.glb
rm -f papagayo_resized.glb
rm -f papagayo_webp.glb
rm -f *.fbx
rm -f *.obj
cd ../../..
```

### Step 4: Remove Temporary Files

```bash
rm -rf exports/
rm -rf lods/
rm -rf task1/
rm -rf task2/
rm -rf Images/
rm -rf blender-mcp/
rm -f scale-gltf.js
rm -f prelude_worls.tsx
```

### Step 5: Remove Images

```bash
rm -f *.png *.jpg *.jpeg *.svg
rm -f Geko.glb
```

### Step 6: Remove Replit Files

```bash
rm -f .replit
rm -f replit.md
```

## Verify Cleanup

After cleanup, your repository should contain:

```
✅ Essential Files:
├── client/                    # Frontend application
│   ├── public/models/
│   │   └── papagayo_10.glb   # Only this model
│   └── src/                   # All source code
├── server/                    # Backend
├── shared/                    # Shared types
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.ts
├── .gitignore
└── README.md
```

Check with:
```bash
git status
```

## Commit to Repository

Once cleaned up:

```bash
# Stage all changes
git add .

# Commit
git commit -m "Initial commit: 3D Platformer Game - Circuit Board City

Features:
- Third-person 3D platformer gameplay
- Circuit board city environment
- Collectibles and scoring system
- Health system
- Mobile-friendly controls
- Neon cyberpunk aesthetic"

# Push to remote
git push origin main
```

## What Gets Removed

### Documentation (50+ files)
- ANIMATION_*.md
- BLENDER_*.md
- IMPLEMENTATION_*.md
- MIXAMO_*.md
- PROJECT_*.md
- And many more...

### Blender Files
- *.blend, *.blend1, *.blend2
- *.fbx files
- Experimental exports

### Temporary Files
- exports/, lods/, task1/, task2/
- Images/
- blender-mcp/
- *.png, *.jpg (root level)

### AI/Development Tools
- .agents/
- .kiro/
- .local/
- .amazonq/

## What Gets Kept

### Source Code
- All TypeScript/React files in client/src/
- Server code in server/
- Shared types in shared/

### Assets
- papagayo_10.glb (main character)
- Any images in client/public/

### Configuration
- package.json
- tsconfig.json
- vite.config.ts
- tailwind.config.ts
- .gitignore

### Documentation
- README.md (essential)
- REPOSITORY_CONTENTS.md (optional, can remove)

## Repository Size

**Before cleanup**: ~500 MB (with all Blender files, docs, experiments)
**After cleanup**: ~15.5 MB (just the game)

## Troubleshooting

### If prepare-repo.sh doesn't run:
```bash
chmod +x prepare-repo.sh
./prepare-repo.sh
```

### If you want to keep some documentation:
Edit `prepare-repo.sh` and comment out the files you want to keep.

### If you accidentally delete something:
```bash
git checkout -- <filename>  # Restore from git
```

## Final Checklist

Before pushing to GitHub:

- [ ] Run cleanup script or manual cleanup
- [ ] Verify only essential files remain
- [ ] Test the game still works (`npm run dev`)
- [ ] Update README.md if needed
- [ ] Commit all changes
- [ ] Push to remote repository

## After Pushing

Your repository will be clean and ready for:
- ✅ Sharing with others
- ✅ Deployment
- ✅ Collaboration
- ✅ Portfolio showcase

---

**Ready to clean up?** Run `./prepare-repo.sh` now!
