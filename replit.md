# Vision Training - Dichoptic Target Practice

## Overview

This is a vision training web application designed for dichoptic target practice exercises. The app presents stereoscopic visual targets using red/cyan or red/green color separation to train eye convergence and divergence. Users can configure training parameters like prism demand, target size, color mode, and session duration, then practice hitting moving targets while the system tracks accuracy metrics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite with custom configuration for GLSL shaders and 3D assets
- **Styling**: Tailwind CSS with shadcn/ui component library (Radix UI primitives)
- **State Management**: Zustand with selector subscriptions for reactive game state
- **Routing**: Single-page application without client-side routing (game-focused interface)

### Key Frontend Patterns
- **Component Structure**: Game components in `client/src/components/game/`, UI primitives in `client/src/components/ui/`
- **State Stores**: Located in `client/src/lib/stores/` - separate stores for game logic (`useVisionGame`), audio (`useAudio`), and generic game phases (`useGame`)
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **Development**: tsx for TypeScript execution, Vite dev server integration
- **Production Build**: esbuild bundles server code, Vite builds client assets

### Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` - shared between frontend and backend
- **Current Storage**: In-memory storage implementation (`MemStorage` class) with interface for future database migration
- **Database Config**: `drizzle.config.ts` configured for PostgreSQL via `DATABASE_URL` environment variable

### Game Architecture
- **Canvas Rendering**: Native HTML5 Canvas 2D API (not Three.js despite dependencies)
- **Game Loop**: requestAnimationFrame-based rendering in `VisionCanvas.tsx`
- **Dichoptic Display**: Renders offset red and cyan/green targets based on prism demand settings
- **Collision Detection**: Hit detection based on mouse position relative to target center

## External Dependencies

### Core Dependencies
- **PostgreSQL**: Database (accessed via `DATABASE_URL` environment variable)
- **Drizzle ORM**: Database queries and schema management with `drizzle-kit` for migrations

### UI Framework
- **Radix UI**: Full suite of accessible UI primitives (dialog, select, slider, tabs, etc.)
- **shadcn/ui**: Pre-built component variants using Radix + Tailwind
- **Lucide React**: Icon library

### Audio
- **External Audio Files**: Game sounds loaded from `/sounds/` directory (hit.mp3, success.mp3)

### 3D Libraries (Present but Unused)
- **@react-three/fiber, @react-three/drei, @react-three/postprocessing**: Three.js React bindings (included but not actively used in current vision training implementation)

### State & Data
- **Zustand**: Lightweight state management
- **TanStack Query**: Server state management for API requests
- **Zod**: Schema validation with `drizzle-zod` integration

### Build & Development
- **Vite**: Frontend bundling with HMR
- **esbuild**: Server bundling for production
- **vite-plugin-glsl**: GLSL shader file support