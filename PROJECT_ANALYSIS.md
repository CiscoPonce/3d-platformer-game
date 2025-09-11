# Arch Underrails - Project Analysis

## Project Overview

**Arch Underrails** is a 3D side‑scrolling platformer built with modern web technologies. The player auto‑runs across procedurally generated platforms, can jump and crawl to traverse gaps or low tunnels, and collects pickups while a parallax cyberpunk city rolls by in the background. The project is structured as a full‑stack web application with a React/Three.js client and an Express server scaffold.

## Technology Stack

### Frontend Technologies

#### Core Frameworks & Libraries
- **React 18.3.1** - Primary UI framework with modern hooks and concurrent features
- **TypeScript 5.6.3** - Type-safe development environment
- **Vite 5.4.19** - Fast build tool and development server
- **Tailwind CSS 3.4.14** - Utility-first CSS framework with custom animations

#### 3D Graphics & Game Engine
- **Three.js 0.170.0** - Core 3D graphics library
- **React Three Fiber 8.18.0** - React renderer for Three.js
- **React Three Drei 9.122.0** - Helpful abstractions and components for R3F
- **GLSL Shader Support** - Custom shader capabilities via `vite-plugin-glsl`

#### State Management & Data Flow
- **Zustand 5.0.3** - Lightweight game state (phases, player, platforms, collectibles)
- **TanStack React Query 5.60.5** - Included but not actively used yet

#### UI Component Library
- **Radix UI** - Comprehensive set of accessible, unstyled components:
  - Accordion, Alert Dialog, Avatar, Button, Card, Dialog
  - Dropdown Menu, Form, Input, Label, Navigation Menu
  - Progress, Radio Group, Select, Slider, Switch, Tabs
  - Tooltip, and many more
- **Lucide React 0.453.0** - Modern icon library
- **Framer Motion 11.13.1** - Advanced animations and gestures

#### Audio & Media
- **Howler.js 2.2.4** - Cross-platform audio library for web
- **React Confetti 6.4.0** - Celebration effects

#### Physics & Animations
- **GSAP 3.12.5** - Professional animation library
- **Matter.js 0.20.0** - 2D physics engine capabilities
- **GL Matrix 3.4.3** - Matrix and vector math for WebGL

### Backend Technologies

#### Server Framework
- **Express.js 4.21.2** - Web application framework for Node.js
- **Node.js** - JavaScript runtime environment

#### Database & ORM
- **Drizzle ORM 0.39.1** - Type-safe SQL ORM
- **Neon Database** - Serverless PostgreSQL database
- **PostgreSQL** - Relational database system

#### Authentication & Session Management
- **Passport.js 0.7.0** - Authentication middleware
- **Passport Local 1.0.0** - Username/password authentication strategy
- **Express Session 1.18.1** - Session middleware
- **Memory Store 1.6.7** - Session storage

#### Development & Build Tools
- **tsx 4.19.1** - TypeScript execution environment
- **esbuild 0.25.0** - Fast JavaScript bundler for production
- **Drizzle Kit 0.30.4** - Database migration and management

## Project Structure

```
ArchUnderrails/
├── client/                 # Frontend application
│   ├── public/            # Static assets
│   │   ├── fonts/         # Font files
│   │   ├── geometries/    # 3D model files (.gltf)
│   │   ├── sounds/        # Audio files (.mp3)
│   │   └── textures/      # Texture images (.png, .jpg)
│   └── src/               # Source code
│       ├── components/    # React components
│       ├── lib/           # Utilities and stores
│       ├── pages/         # Page components
│       └── hooks/         # Custom React hooks
├── server/                # Backend application
├── shared/                # Shared types and schemas
└── Configuration files    # Build, styling, and project config
```

## Game Architecture & Mechanics

### Core Game Loop

The game follows a side‑scroller platformer loop with the following systems:

#### 1. **Scene Management** (`Scene.tsx`)
- **World Setup**: Lighting, procedural ground platforms, parallax background
- **Orchestration**: Player, collectibles, and scoring
- **Scoring**: +1 point per second survived while playing

#### 2. **Player System** (`Player.tsx`)
- **Model**: GLB character (`/models/Geko.glb`)
- **Movement**: Constant forward motion along X; jump, crawl, fall states
- **Physics**: Gravity‑based jump/fall; player follows platform height
- **Controls**: Keyboard (W/↑/Space jump, S/↓ crawl) and touch swipes

#### 3. **Platforms/Ground** (`Ground.tsx`)
- **Procedural Generation**: Spawns platforms with controlled gaps ("holes")
- **PBR Materials**: Asphalt texture set with displacement for detail
- **Culling**: Despawns platforms that are far behind the player

#### 4. **Collectibles** (`CollectibleSpawner.tsx` / `Collectible.tsx`)
- **Spawning**: Periodic collectibles placed on upcoming platforms
- **Pickup Logic**: Distance check; plays success sound and increments counter

#### 5. **Obstacle & Collision (Scaffolded)**
- Components exist (`ObstacleSpawner.tsx`, `Obstacle.tsx`, `CollisionDetector.tsx`) but are not mounted in the scene yet. Current gameplay challenge is from platform gaps; obstacle collisions are not active.

#### 6. **Touch Controls** (`TouchControls.tsx`)
- **Mobile‑friendly**: Vertical swipe gestures for jump and crawl
- **Prevents Scrolling** during gameplay

### State Management Architecture

#### Game State (`useGame.tsx`)
Centralised Zustand store managing:
- **Phases**: `ready` → `playing` → `gameOver`
- **Player State & Physics**: `running`/`jumping`/`crawling`/`falling`
- **World Entities**: `platforms`, `collectibles`, optional `obstacles`
- **Scoring**: Score and collectibles counters; speed scalar

#### Audio State (`useAudio.tsx`)
- **Sound Management**: Background music, hit effects, success sounds
- **Mute Functionality**: User-controlled audio toggle
- **Web Audio Handling**: Manages browser audio policies and restrictions

### Visual & Audio Design

#### 3D Graphics
- **Lighting**: Ambient + directional with shadows and accent lights
- **Background**: Parallax cyberpunk city (`Background_4.png`) on tiled planes
- **Materials**: Physically based (roughness/metalness, displacement)
- **Performance**: Efficient geometry and culling; stats overlay for dev

#### User Interface
- **Game States**: Clean transitions between ready, playing, and game over screens
- **Responsive Design**: Adapts controls instructions for mobile/desktop
- **Visual Feedback**: Real-time score display and control hints
- **Accessibility**: High contrast colours and clear typography

## Development Features

### Development Environment
- **Hot Module Replacement**: Instant code updates during development
- **Runtime Error Overlay**: Visual error reporting in browser
- **Performance Monitoring**: Built-in stats display for debugging
- **TypeScript Integration**: Full type safety across the entire codebase

### Build & Deployment
- **Production Optimisation**: Efficient bundling with Vite and esbuild
- **Asset Management**: Automatic handling of 3D models, textures, and audio
- **Environment Configuration**: Separate development and production settings
- **Static Hosting Ready**: Compiled output suitable for static deployment

### Backend Infrastructure
While the game runs fully client‑side today, the backend scaffold provides:
- **API Framework**: Express.js setup (no `/api` routes implemented yet)
- **Storage Layer**: In‑memory storage interface; shared Drizzle schema for future Postgres integration

## Key Technical Decisions

### Why React Three Fiber?
- **React Integration**: Seamless component-based 3D development
- **Performance**: Efficient rendering with React's reconciliation
- **Ecosystem**: Rich library of components and abstractions
- **Developer Experience**: Declarative 3D scene composition

### Why Zustand for State Management?
- **Simplicity**: Minimal boilerplate compared to Redux
- **TypeScript Support**: Excellent type inference and safety
- **Performance**: Selective subscriptions prevent unnecessary re-renders
- **Flexibility**: Easy to integrate with React Three Fiber's render loop

### Why Express.js + PostgreSQL?
- **Scalability**: Proven stack for handling growing user bases
- **Type Safety**: Drizzle ORM provides end-to-end TypeScript integration
- **Modern Patterns**: Clean separation between frontend and backend
- **Future-proofing**: Architecture supports adding multiplayer, leaderboards, etc.

## Game Flow Summary

1. **Initialisation**: Scene loads with player on a starting platform
2. **Start**: Click Start to begin auto‑running
3. **Play**: Jump/crawl to navigate platform gaps and low tunnels; collect pickups; score increases over time
4. **Fail Condition**: Falling below the world or future obstacle collisions → game over
5. **Restart**: Reset to `ready` state with fresh world and counters

## Future Enhancement Opportunities

- **Mount obstacle & collision systems**; add difficulty scaling
- **Audio UI**: Background music init on user gesture; mute toggle in HUD
- **Persistence**: Scores/leaderboards via Express + Postgres
- **Visual polish**: Post‑processing effects; particles; additional environments
- **Types**: Strong typings for `platforms` and `collectibles`

This architecture provides a solid foundation for a modern web‑based 3D platformer while maintaining great performance and UX across devices.
