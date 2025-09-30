# SmartHemo AI - Medical Test Strip Analysis System

## Overview

SmartHemo is an AI-powered medical diagnostic application that analyzes test strips (primarily glucose test strips) using computer vision and machine learning. The system captures images through a device camera, processes them using TensorFlow.js models, and provides real-time analysis of color intensity and test results. The application features calibration capabilities to improve accuracy under varying environmental conditions and lighting sources.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 19 with TypeScript, built using Vite for fast development and optimized production builds.

**UI Components**: 
- Shadcn UI component library built on Radix UI primitives
- Tailwind CSS for styling with custom design tokens
- Component composition pattern with reusable Card, Button, and form elements
- Custom icon components for consistent visual language

**State Management**:
- TanStack Query (React Query) for server state management and data fetching
- Local component state using React hooks
- No global state management library - state is lifted to the App component level
- Screen-based navigation using an enum-driven approach

**Key Design Patterns**:
- **Custom Hooks**: Separated business logic into reusable hooks:
  - `use-camera.ts`: Manages camera operations, streaming, and image capture
  - `use-color-analysis.ts`: Handles AI-powered color analysis and test result processing
  - `use-mobile.tsx`: Responsive design breakpoint detection
- **Screen-based Architecture**: Application uses a screen enum to manage navigation between different views (Splash, Home, Patient Details, Camera, Analysis, Results, Report, Settings)
- **Component Composition**: Reusable components like Card, BottomNav, and various icon components

**Camera Integration**:
- Uses browser MediaDevices API for camera access
- Configurable camera settings (resolution, facing mode, focus, exposure)
- Real-time video streaming with canvas-based image capture
- Support for different light conditions (LED, Daylight, Fluorescent, Incandescent)

### Backend Architecture

**Framework**: Express.js with TypeScript running on Node.js

**API Design**: RESTful API with the following endpoints:
- `GET/POST /api/calibration-samples` - Manage calibration data for color accuracy
- `GET/POST /api/test-results` - Store and retrieve test analysis results
- `GET/POST /api/environment/current` - Environmental readings (temperature, humidity, light intensity)
- `GET /api/calibration/accuracy` - Retrieve calibration accuracy metrics
- `GET /api/model/metrics` - ML model performance metrics (precision, recall, F1 score, MSE)

**Storage Strategy**:
- **Current**: In-memory storage using Map data structures via `MemStorage` class
- **Design**: Interface-based storage (`IStorage`) allowing easy migration to persistent database
- **Rationale**: Enables rapid prototyping while maintaining clean architecture for future database integration

**Development Setup**:
- Vite middleware integration for HMR (Hot Module Replacement)
- Custom logging middleware for API request tracking
- Error handling with proper HTTP status codes

### Machine Learning & AI

**TensorFlow.js Integration**:
- Client-side ML models for real-time analysis
- Three primary models:
  - **Color Intensity Model**: Analyzes color intensity from captured images
  - **Strip Detection Model**: YOLO-based model to detect and locate test strips in images
  - **Light Condition Classifier**: Determines environmental lighting conditions

**Color Analysis Pipeline**:
1. Extract colors from captured image data
2. Detect test strip location using YOLO model
3. Classify light conditions
4. Match detected colors against calibration dataset
5. Calculate intensity and confidence scores
6. Predict glucose levels based on color matching

**Calibration System**:
- Pre-loaded calibration dataset with known color values
- Stores true color, detected color, light source, and intensity
- Uses Euclidean distance in RGB color space for color matching
- Supports multiple light conditions for improved accuracy

### Data Storage Solutions

**Current Implementation**:
- In-memory storage using JavaScript Map objects
- Pre-initialized with sample calibration data
- Three main data stores:
  - Calibration samples (color reference data)
  - Test results (analysis outcomes)
  - Environment readings (temperature, humidity, light)

**Database Schema** (Configured for PostgreSQL via Drizzle ORM):
- `calibration_samples`: Stores color calibration data with true/detected values
- `test_results`: Stores analysis results with detected colors, glucose predictions, and confidence
- `environment_readings`: Environmental condition data

**Migration Path**:
- Drizzle ORM configured and ready for PostgreSQL
- Schema defined in `shared/schema.ts` with Zod validation
- Storage interface allows swapping MemStorage for database implementation without code changes

## External Dependencies

**Frontend Libraries**:
- **React & React DOM** (v19.1.1): UI framework
- **TanStack Query** (v5.60.5): Server state management and data fetching
- **TensorFlow.js** (v4.22.0): Machine learning in the browser
- **Radix UI**: Headless UI component primitives (accordion, dialog, dropdown, etc.)
- **Tailwind CSS**: Utility-first styling framework
- **date-fns** (v3.6.0): Date formatting and manipulation
- **Wouter**: Lightweight routing library

**Backend Libraries**:
- **Express.js**: Web server framework
- **Drizzle ORM** (v0.39.1): TypeScript ORM with PostgreSQL support
- **@neondatabase/serverless** (v0.10.4): Serverless PostgreSQL driver
- **Zod**: Schema validation for API requests and database operations
- **connect-pg-simple** (v10.0.0): PostgreSQL session store for Express

**Development Tools**:
- **Vite**: Build tool and dev server
- **TypeScript**: Type-safe development
- **esbuild**: Fast JavaScript bundler for production
- **tsx**: TypeScript execution for development

**Database**:
- **PostgreSQL**: Primary database (configured via Neon serverless)
- **Connection**: Via DATABASE_URL environment variable
- **Migrations**: Drizzle Kit for schema migrations in `./migrations` directory

**Asset Storage**:
- Calibration dataset stored as JSON in `attached_assets/`
- Base64-encoded images stored within database records
- Support for future cloud storage integration for images