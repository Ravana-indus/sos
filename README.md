# Sri Lanka Flood Relief Transparency Platform

A mobile-first, real-time transparency platform for flood relief operations in Sri Lanka. Built with Next.js 14+, Supabase, and Tailwind CSS.

## Features

- 🌍 **Public Transparency**: All relief data accessible without authentication
- 📱 **Mobile-First**: Optimized for mobile devices with PWA support
- ⚡ **Real-Time Updates**: Live data synchronization across all clients
- 🗺️ **Geographic Hierarchy**: Navigate through District → DS → GS divisions
- 🌐 **Multi-Language**: Support for Sinhala, Tamil, and English
- 🔒 **Controlled Writes**: Authenticated coordinators manage relief operations
- 📊 **Data Export**: Download relief data in CSV/JSON formats

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS v4 (Mobile-First)
- **UI Components**: shadcn/ui
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime)
- **PWA**: next-pwa
- **Validation**: Zod

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase account and project

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Set up environment variables:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

3. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting
- `npm run type-check` - Run TypeScript type checking

## Project Structure

```
├── app/                    # Next.js App Router pages
├── components/            # React components
│   └── ui/               # shadcn/ui components
├── lib/                   # Utility functions
│   ├── supabase/         # Supabase client utilities
│   └── utils.ts          # General utilities
├── public/               # Static assets
└── .kiro/               # Project specifications
    └── specs/           # Feature specifications
```

## Mobile-First Design

This platform is built with a mobile-first approach:

- Touch targets minimum 44x44px
- Base font size 16px (prevents iOS zoom)
- Responsive breakpoints: 320px, 640px, 1024px
- PWA support for offline functionality
- Optimized images with WebP/AVIF
- Touch gestures and haptic feedback

## Development Guidelines

- Follow TypeScript strict mode
- Use mobile-first CSS (Tailwind)
- Maintain 4.5:1 color contrast ratio
- Test on real mobile devices
- Ensure offline functionality works
- Follow accessibility best practices

## Supabase Setup

Refer to `.kiro/specs/flood-relief-platform/design.md` for:

- Database schema
- Row Level Security policies
- Real-time subscriptions
- Authentication setup

## License

This project is built for humanitarian purposes to support flood relief operations in Sri Lanka.

## Contributing

This project follows spec-driven development. See `.kiro/specs/flood-relief-platform/` for requirements, design, and implementation tasks.
# sos
