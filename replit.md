# Overview

This is a full-stack web application featuring a 3D interactive game built with React Three Fiber on the frontend and Express.js on the backend. The application combines modern web technologies to create an immersive 3D experience with real-time rendering, audio controls, and game state management. The frontend displays animated 3D scenes with rotating cubes, lighting effects, and interactive controls, while the backend provides REST API capabilities and user management functionality.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type-safe component development
- **3D Rendering**: React Three Fiber (@react-three/fiber) as the primary 3D rendering engine
- **3D Utilities**: React Three Drei (@react-three/drei) for common 3D components and helpers
- **Post-processing**: React Three Postprocessing for visual effects and enhancements
- **Styling**: Tailwind CSS with custom design system using CSS variables for theming
- **UI Components**: Radix UI primitives for accessible, unstyled components
- **State Management**: Zustand for lightweight, flexible state management with stores for game state and audio controls
- **Data Fetching**: TanStack Query (React Query) for server state management and caching
- **Build Tool**: Vite with React plugin, GLSL shader support, and optimized asset handling

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful API design with `/api` prefix routing
- **Middleware**: JSON parsing, URL encoding, and comprehensive request/response logging
- **Error Handling**: Centralized error handling middleware with proper status codes
- **Development**: Hot module replacement via Vite integration in development mode
- **Build Process**: ESBuild for production bundling with external package optimization

## Data Storage
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon Database serverless driver
- **Schema Management**: Centralized schema definition in shared directory for both client and server
- **Migrations**: Drizzle Kit for database migrations and schema management
- **Session Storage**: PostgreSQL-based session storage using connect-pg-simple
- **Development Storage**: In-memory storage implementation for development/testing

## Game System Architecture
- **Game State**: Phase-based state machine (ready, playing, ended) managed through Zustand
- **Audio System**: Centralized audio management with mute controls and sound effect triggers
- **3D Scene**: Modular component architecture with separate lighting, ground, and object components
- **Controls**: Keyboard and mouse interaction handling for game controls
- **Performance**: Optimized rendering with Suspense boundaries and frame-based animations

## Authentication & Authorization
- **User Management**: Basic user schema with username/password authentication
- **Session Handling**: Express sessions with PostgreSQL storage
- **Validation**: Zod schema validation for user input and API requests
- **Security**: Environment-based configuration for sensitive data

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL database with connection pooling
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL dialect support

## Development Tools
- **Replit**: Platform integration with runtime error overlay for development
- **Vite**: Fast development server and build tool with HMR support
- **ESBuild**: High-performance bundler for production builds

## UI & Design System
- **Radix UI**: Comprehensive collection of accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide React**: Icon library for consistent iconography
- **Fontsource**: Self-hosted web font management

## 3D Graphics & Assets
- **Three.js**: Core 3D library (via React Three Fiber)
- **GLSL**: Shader language support for custom visual effects
- **3D Model Support**: GLTF/GLB model loading capabilities
- **Audio Assets**: MP3/OGG/WAV audio file support for game sounds

## State & Data Management
- **TanStack Query**: Server state synchronization and caching
- **Zustand**: Client-side state management with subscription support
- **React Hook Form**: Form handling with validation integration

## Utilities & Helpers
- **Date-fns**: Date manipulation and formatting utilities
- **Class Variance Authority**: Type-safe variant-based component styling
- **CLSX**: Conditional class name utilities
- **Nanoid**: URL-safe unique ID generation