# 3D Platformer Game - Circuit Board City

A 3D platformer game built with Three.js, React, and TypeScript featuring a colorful parrot character navigating through a futuristic circuit board city.

## Features

- 🎮 Third-person 3D platformer gameplay
- 🦜 Playable parrot character (Papagayo)
- 🏙️ Circuit board-themed city environment
- 🎯 Collectibles and scoring system
- ❤️ Health system
- 📱 Mobile-friendly controls
- 🎨 Neon cyberpunk aesthetic

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **3D Engine**: Three.js + React Three Fiber
- **Styling**: Tailwind CSS
- **Build Tool**: Vite
- **Backend**: Express.js
- **Database**: PostgreSQL with Drizzle ORM

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd 2Dlanerun_new
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to:
```
http://localhost:5173
```

## Game Controls

### Desktop
- **W / Arrow Up**: Move forward
- **S / Arrow Down**: Move backward
- **A / Arrow Left**: Move left
- **D / Arrow Right**: Move right
- **Space**: Jump

### Mobile
- On-screen joystick for movement
- Jump button for jumping

## Project Structure

```
├── client/                 # Frontend React application
│   ├── public/
│   │   └── models/        # 3D models (.glb files)
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── 3D/       # Three.js 3D components
│   │   │   ├── World/    # Game world components
│   │   │   └── ui/       # UI components
│   │   ├── lib/          # Utilities and stores
│   │   └── hooks/        # Custom React hooks
│   └── index.html
├── server/                # Backend Express server
│   └── index.ts
├── shared/                # Shared types and utilities
└── package.json

```

## Game Architecture

### Core Systems

1. **Player Controller** (`client/src/components/3D/PlayerController.tsx`)
   - Character movement and physics
   - Input handling
   - Animation system

2. **Camera Controller** (`client/src/components/3D/CameraController.tsx`)
   - Third-person camera follow
   - Smooth camera transitions

3. **World Manager** (`client/src/components/World/WorldManager.tsx`)
   - Level generation
   - Platform spawning
   - Collectible management

4. **Game State** (`client/src/lib/stores/useGame.ts`)
   - Score tracking
   - Health management
   - Game state (menu, playing, game over)

### 3D Models

The game uses GLTF/GLB format for 3D models:
- **papagayo_10.glb**: Main character model (15 MB)
- Located in `client/public/models/`

## Development

### Running in Development Mode

```bash
# Start both frontend and backend
npm run dev
```

The frontend will be available at `http://localhost:5173` and the backend at `http://localhost:5000`.

### Building for Production

```bash
npm run build
```

This will create optimized production builds in:
- Frontend: `client/dist/`
- Backend: `dist/`

## Performance Optimization

The game is optimized for web performance:
- Efficient 3D rendering with Three.js
- Responsive design for mobile devices
- Optimized asset loading
- Frame-rate independent physics

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

WebGL 2.0 support required.

## Known Issues

- Mixamo skeletal animations don't render properly (use object-level animations instead)
- Some mobile devices may experience performance issues with high polygon counts

## Future Enhancements

- [ ] Add more levels
- [ ] Implement skeletal character animation
- [ ] Add sound effects and music
- [ ] Multiplayer support
- [ ] Leaderboard system
- [ ] More collectible types
- [ ] Power-ups and abilities

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.

## Credits

- Character Model: Custom Papagayo model
- Built with Three.js and React Three Fiber
- Inspired by classic 3D platformers

## Support

For issues and questions, please open an issue on GitHub.

---

**Enjoy the game!** 🎮🦜
