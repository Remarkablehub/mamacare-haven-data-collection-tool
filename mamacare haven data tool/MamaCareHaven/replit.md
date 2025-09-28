# MamaCare Haven Data Collection Tool

## Overview

MamaCare Haven is a field data collection tool designed for maternal and women's health providers. The application serves as a comprehensive platform for Health Information Management students to capture structured, verifiable evidence from OB-GYNs, maternity clinics, and women's health facilities. The system operates with offline-first capabilities, enabling data collection in areas with limited internet connectivity, and provides robust data management through a modern web interface.

The application follows a full-stack architecture with React frontend, Express.js backend, and PostgreSQL database, designed to handle facility submissions, user authentication, and data synchronization across online and offline environments.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built with React 18 and TypeScript, utilizing Vite as the build tool for fast development and optimized production builds. The UI is constructed using shadcn/ui components with Radix UI primitives, providing accessible and consistent design patterns. TailwindCSS handles styling with a custom design system including CSS variables for theming.

The application implements client-side routing using Wouter for lightweight navigation between the home page, dashboard, and authentication flows. State management is handled through React Context for authentication and language preferences, while server state is managed via TanStack Query for efficient data fetching and caching.

### Offline-First Design
A critical architectural decision was implementing offline-first functionality using IndexedDB through the `idb` library. This enables field workers to collect data without internet connectivity, with automatic synchronization when connection is restored. The offline storage system manages photos, form submissions, and sync queues independently.

### Backend Architecture
The server uses Express.js with TypeScript in ESM mode, providing RESTful API endpoints for authentication and facility submissions. The architecture separates concerns through dedicated modules for routing, storage abstraction, and Vite integration during development.

The storage layer implements an interface-based design (`IStorage`) with a concrete implementation (`DbStorage`) using Drizzle ORM for type-safe database operations. This abstraction allows for easier testing and potential future storage backend changes.

### Authentication System
User authentication is implemented using bcrypt for password hashing and session-based authentication. The system stores user sessions locally for persistence across browser sessions. Authentication state is managed globally through React Context, providing seamless access control across the application.

### Database Design
The PostgreSQL database schema includes two primary tables: `users` for authentication and `facility_submissions` for storing collected field data. The facility submissions table captures comprehensive facility information including:
- Basic facility metadata (name, type, address, GPS coordinates)
- Contact information and preferred communication language
- Services offered and capabilities (telehealth, EHR, ultrasound, etc.)
- Partnership interest and collaboration preferences
- Photo documentation and device metadata

### Internationalization
The application supports multiple languages (English, Yoruba, Igbo, French) through a context-based translation system. This addresses the needs of field workers operating in diverse linguistic environments across different regions.

### Form Management
Complex multi-step forms are handled using React Hook Form with Zod schema validation. The form system provides progressive disclosure of information through a custom MultiStepForm component, improving user experience on mobile devices while ensuring data completeness.

### File Handling
Photo capture and management is designed for mobile-first usage, with plans for Supabase Storage integration for cloud-based file storage. The current implementation includes local storage capabilities with preparation for future cloud synchronization.

## External Dependencies

### Database Infrastructure
- **PostgreSQL**: Primary database using Neon serverless Postgres for production deployment
- **Drizzle ORM**: Type-safe database toolkit providing schema definition and query building
- **Drizzle Kit**: Database migration and introspection tooling

### Authentication & Security
- **bcrypt**: Password hashing for secure credential storage
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### Frontend Framework & Tooling
- **React 18**: Core frontend framework with hooks and context
- **Vite**: Build tool and development server with HMR support
- **TypeScript**: Type safety across frontend and backend
- **TailwindCSS**: Utility-first CSS framework for styling
- **Wouter**: Lightweight client-side routing

### UI Components & Design
- **Radix UI**: Unstyled, accessible component primitives
- **shadcn/ui**: Pre-built component library built on Radix UI
- **Lucide React**: Icon library for consistent iconography
- **class-variance-authority**: Component variant management

### Data Management
- **TanStack Query**: Server state management with caching and synchronization
- **React Hook Form**: Form state management with validation
- **Zod**: Schema validation for forms and API data
- **IndexedDB (idb)**: Client-side database for offline functionality

### Development & Deployment
- **ESBuild**: Fast JavaScript bundler for production builds
- **TSX**: TypeScript execution for development server
- **Replit**: Cloud development and deployment platform

### Future Integrations
- **Supabase**: Planned integration for cloud storage and additional backend services
- **jsPDF**: PDF generation for field reports and documentation export

The architecture prioritizes offline functionality, data integrity, and user experience across diverse network conditions while maintaining scalability for future feature additions and integrations.