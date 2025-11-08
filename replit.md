# SkillForge - Career Intelligence Platform

## Overview

SkillForge is a full-stack web application that helps freelancers, creators, and early-career professionals analyze their skills against global job market trends. Users connect their GitHub profiles to automatically extract their technical skills, which are then cross-referenced with real-time job market data from public APIs (Adzuna, GitHub). The platform provides AI-powered career predictions, skill gap analysis, and personalized recommendations to help users stay competitive in the evolving job market.

The application implements a freemium model with usage limits (3 free scans per month) and a Pro tier offering unlimited analyses, advanced features, and priority support.

## Status

**✅ COMPLETE with Accurate Demand Scoring** - All core features plus accurate 2025 market data (November 8, 2025)

- ✅ User authentication (JWT-based register/login)
- ✅ GitHub profile integration with skill extraction and normalization
- ✅ Adzuna job market trend analysis (accurate 2025 data with skill filtering)
- ✅ OpenAI-powered career predictions
- ✅ Freemium usage tracking (3 free analyses/month)
- ✅ Stripe subscription payments ($9.99/month Pro tier)
- ✅ Interactive dashboard with bar chart visualization
- ✅ Responsive design with light/dark mode
- ✅ Pro badge and upgrade prompts
- ✅ End-to-end testing passed

**Recent Improvements (Nov 8, 2025)**:
- Fixed demand score accuracy with skill name normalization (c++→C++, Python, etc.)
- Added skill filtering to exclude non-programming languages (Batchfile, YAML, JSON, Markdown, Dockerfile, Makefile)
- Filtering applied at both GitHub sync and trend analysis stages to prevent storage
- Updated mock data to reflect realistic 2025 market trends (Python 15k jobs, Rust 8k jobs)
- Implemented trend classification based on 2025 market dynamics (Rising/Stable/Declining)
- Replaced line chart with color-coded bar chart for better categorical data visualization
- Added trend badges to skills showing market direction
- Removed "Generate Predictions" button from dashboard for cleaner UX
- Added spacing after "/" in GitHub username sync field for improved readability

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript running on Vite for fast development and optimized production builds
- Wouter for lightweight client-side routing (Landing page → Dashboard)
- TanStack Query (React Query) for server state management, caching, and optimistic updates
- Component library based on Radix UI primitives with shadcn/ui styling system

**Design System**
- Tailwind CSS with custom configuration following "Design System + Reference Hybrid" approach
- Primary design influences: Linear (clean data presentation), Notion (approachable onboarding), Stripe (restrained color usage)
- Typography: Inter for UI/headings, JetBrains Mono for code/skill tags
- Custom CSS variables for theme colors supporting light/dark modes
- Responsive-first with mobile breakpoints at 768px (md), 1024px (lg), 1280px (xl)

**State Management Strategy**
- AuthContext for global user authentication state with localStorage token persistence
- React Query for server-state caching (user profile, skills, analyses, predictions)
- Local component state for UI-specific concerns (modals, forms, loading states)

**Key UI Components**
- Dashboard with sidebar navigation (LayoutDashboard, Trends, Sync Profile, Profile, Settings)
- Data visualization using Recharts (Bar charts with color-coded demand scores)
- Reusable cards: StatsCard (metrics), SkillCard (individual skills), PredictionCard (AI insights)
- Trend badges: Visual indicators for market direction (Rising/Stable/Declining)
- Forms with react-hook-form and Zod validation

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for REST API endpoints
- Custom Vite integration for SSR-capable development environment with HMR
- JWT-based authentication using bcryptjs for password hashing

**API Structure**
```
/api/auth/*          - Authentication (register, login, me)
/api/profile/*       - User profile management
/api/sync/github     - GitHub profile synchronization
/api/trends/analyze  - Skill demand analysis
/api/predictions     - AI-generated career predictions
```

**Authentication & Authorization**
- JWT tokens stored in localStorage on client, passed via Bearer Authorization header
- authMiddleware validates tokens and attaches userId to requests
- Session expiry: 7 days (configurable via JWT_EXPIRES_IN)
- Password requirements: minimum 6 characters (enforced by Zod schema)

**Service Layer Architecture**
- **GitHub Service** (`server/services/github.ts`): Octokit REST API integration for fetching user repositories, extracting programming languages, calculating skill levels based on repo count, stars, and size
- **Adzuna Service** (`server/services/adzuna.ts`): Job market API integration for real-time demand analysis, salary data, and trend calculations (up/down/stable based on job counts)
- **Predictions Service** (`server/services/predictions.ts`): OpenAI integration for generating personalized career insights (insights, recommendations, warnings, opportunities) based on user's skill portfolio and market trends

**Storage Abstraction**
- IStorage interface defining all data operations (users, skills, analyses)
- MemStorage implementation using in-memory Maps (development/testing)
- Designed for easy migration to Drizzle ORM + PostgreSQL (schema already defined in `shared/schema.ts`)

### Data Storage Solutions

**Current: In-Memory Storage**
- Development/MVP approach using MemStorage class with Map-based data structures
- No persistence between server restarts
- Suitable for demos and early testing

**Planned: PostgreSQL with Drizzle ORM**
- Schema defined in `shared/schema.ts` with three main tables:
  - `users`: Authentication, profile, usage tracking (usageCount, isPro)
  - `skills`: User skills extracted from GitHub (name, level, repoCount)
  - `analysis_history`: Historical trend analyses for tracking changes over time
- Drizzle configuration ready for Neon serverless PostgreSQL
- Migration path: Replace MemStorage with database-backed implementation

**Schema Design Rationale**
- Cascade deletes on userId references ensure data integrity when users are deleted
- Separate analysis_history table enables time-series tracking of skill demand changes
- usageCount and isPro fields on users table support freemium business model enforcement

### Authentication & Authorization

**JWT-based Authentication Flow**
1. User registers/logs in → server hashes password with bcryptjs
2. Server generates JWT containing userId and email, expires in 7 days
3. Client stores token in localStorage and includes in all API requests via Authorization header
4. authMiddleware validates token on protected routes, attaches user object to request
5. Frontend AuthContext manages auth state, provides login/logout/register functions

**Security Considerations**
- Passwords never stored in plain text (bcryptjs with 10 salt rounds)
- JWT secret configurable via SESSION_SECRET environment variable
- Token validation checks expiry and signature on every protected request
- No sensitive user data in JWT payload (only userId + email)

**Usage Limits & Pro Tier**
- Free tier: 3 trend analyses per month tracked via usageCount field
- Pro tier: isPro boolean flag bypasses usage limits
- Backend enforces limits in `/api/trends/analyze` endpoint before processing

## External Dependencies

### Third-Party APIs

**GitHub REST API**
- **Purpose**: Fetch user repositories to extract programming skills
- **Authentication**: Optional GitHub personal access token (GITHUB_TOKEN) for higher rate limits
- **Data Retrieved**: Repository languages, star counts, sizes, names
- **Integration**: `@octokit/rest` library in `server/services/github.ts`
- **Rate Limits**: 60 requests/hour unauthenticated, 5000/hour with token

**Adzuna Job Search API**
- **Purpose**: Real-time job market demand analysis for specific skills
- **Authentication**: Requires ADZUNA_APP_ID and ADZUNA_APP_KEY environment variables
- **Data Retrieved**: Job counts, salary ranges, location data for skill-based searches
- **Fallback**: Mock data generator when API keys not configured (development mode)
- **Free Tier**: Limited requests per month (exact limits vary by registration)

**OpenAI API**
- **Purpose**: Generate personalized career predictions and recommendations
- **Authentication**: AI_INTEGRATIONS_OPENAI_API_KEY and AI_INTEGRATIONS_OPENAI_BASE_URL
- **Integration**: `openai` npm package in `server/services/predictions.ts`
- **Prompt Engineering**: Structured prompts requesting JSON responses with prediction types (insight, recommendation, warning, opportunity)
- **Fallback**: Rule-based predictions when API unavailable (to be implemented)

### Database Services

**Neon Serverless PostgreSQL**
- **Purpose**: Primary database for production (planned migration from in-memory storage)
- **Connection**: Via `@neondatabase/serverless` package with WebSocket support
- **Configuration**: DATABASE_URL environment variable
- **ORM**: Drizzle ORM for type-safe queries and migrations
- **Current Status**: Schema defined, not yet implemented (using MemStorage)

### UI Component Libraries

**Radix UI Primitives**
- Unstyled, accessible component primitives (Dialog, Dropdown, Accordion, Toast, Sidebar, etc.)
- Provides ARIA-compliant foundations that shadcn/ui builds upon
- 20+ primitive components imported for consistent interaction patterns

**shadcn/ui**
- Pre-styled components built on Radix primitives
- Configured via `components.json` with "new-york" style variant
- Tailwind-based with CSS variables for themability
- Components copied into project (not npm dependency) for full customization

**Recharts**
- React charting library for trend visualization
- Bar charts with color-coded demand scores (Green ≥80%, Orange 60-79%, Red <60%)
- Full skill name labels with angled text for readability
- Integrated with Tailwind theme colors via CSS variables

### Development Tools

**Vite Plugins**
- `@vitejs/plugin-react`: Fast React refresh during development
- `@replit/vite-plugin-runtime-error-modal`: Development error overlay
- `@replit/vite-plugin-cartographer`: Replit-specific tooling (development only)
- `@replit/vite-plugin-dev-banner`: Development environment banner

**Build & Type Safety**
- TypeScript with strict mode enabled for full type safety
- Path aliases: `@/` → `client/src/`, `@shared/` → `shared/`
- ESBuild for server-side bundling (production builds)
- Drizzle Kit for database migrations and schema management

### Environment Variables Required

```
DATABASE_URL              # Neon PostgreSQL connection string
GITHUB_TOKEN             # Optional: GitHub API token for higher rate limits
ADZUNA_APP_ID            # Required: Adzuna API application ID
ADZUNA_APP_KEY           # Required: Adzuna API key
AI_INTEGRATIONS_OPENAI_API_KEY    # Required: OpenAI API key
AI_INTEGRATIONS_OPENAI_BASE_URL   # Optional: Custom OpenAI endpoint
SESSION_SECRET           # Required: JWT signing secret
```