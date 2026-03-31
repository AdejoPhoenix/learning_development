# SecureCode Academy - Web Application

Next.js 14 frontend for SecureCode Academy gamified security training platform.

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI primitives)
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Auth service running on port 4001

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.local.example .env.local

# Start development server
npm run dev
```

The application will be available at `http://localhost:3000`.

### Environment Variables

Create a `.env.local` file with:

```env
NEXT_PUBLIC_API_URL=http://localhost:4001
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (app)/             # Authenticated app layout
│   │   └── challenges/    # Challenges page
│   ├── auth/              # Authentication pages
│   │   ├── login/         # Login page
│   │   └── register/      # Register page
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── providers.tsx      # React Query provider
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   └── navigation.tsx    # Main navigation
├── lib/                  # Utilities and configuration
│   ├── api-client.ts    # API client
│   ├── auth-store.ts    # Auth state management
│   └── utils.ts         # Utility functions
├── hooks/               # Custom React hooks
└── styles/              # Global styles
    └── globals.css      # Tailwind CSS + custom styles
```

## Features

### ✅ Implemented

- [x] Modern UI with Tailwind CSS and shadcn/ui
- [x] Responsive navigation with user menu
- [x] User authentication (login/register)
- [x] Auth state management with Zustand
- [x] API client with error handling
- [x] Landing page with features
- [x] Challenges listing page (mock data)
- [x] Password strength indicator
- [x] Form validation
- [x] Dark mode support (CSS variables ready)
- [x] TypeScript throughout

### 🚧 In Progress

- [ ] Challenge detail page
- [ ] User profile page
- [ ] Leaderboard page
- [ ] Real API integration
- [ ] Protected routes
- [ ] Loading states
- [ ] Error boundaries

### 📋 Planned

- [ ] Challenge environment (Monaco editor)
- [ ] Real-time updates
- [ ] Team management
- [ ] Notifications
- [ ] Settings page
- [ ] Admin dashboard

## Available Scripts

```bash
# Development
npm run dev          # Start dev server

# Build
npm run build        # Build for production
npm run start        # Start production server

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint issues
npm run typecheck    # Run TypeScript compiler
```

## UI Components

We use shadcn/ui components built on Radix UI:

- Button
- Input
- Label
- Card
- Badge
- Avatar
- Dropdown Menu
- Toast (coming soon)
- Dialog (coming soon)

To add more components, visit [ui.shadcn.com](https://ui.shadcn.com)

## Authentication Flow

1. User visits `/auth/login` or `/auth/register`
2. Form submission calls API through `api-client.ts`
3. On success, JWT tokens stored in localStorage
4. User state managed by Zustand store
5. Protected routes check auth state
6. Automatic token refresh (to be implemented)

## API Integration

The API client (`lib/api-client.ts`) provides:

- Automatic token injection
- Error handling
- Type-safe requests
- Token refresh logic

Example usage:

```typescript
import { authApi } from '@/lib/api-client';

// Login
const result = await authApi.login({
  email: 'user@example.com',
  password: 'password123',
});

// Register
const user = await authApi.register({
  email: 'user@example.com',
  username: 'username',
  password: 'password123',
});
```

## Styling

### Tailwind CSS

Utility-first CSS framework with custom configuration:

- Custom color palette (CSS variables)
- Responsive breakpoints
- Dark mode support
- Custom animations

### shadcn/ui

Pre-built components with:

- Accessible (Radix UI)
- Customizable
- Copy-paste friendly
- Tailwind CSS styled

## State Management

### Zustand

- Lightweight state management
- TypeScript support
- Persistent storage (auth state)
- No boilerplate

Example:

```typescript
import { useAuthStore } from '@/lib/auth-store';

function Component() {
  const { user, login, logout } = useAuthStore();
  // ...
}
```

## Performance

- Server-side rendering (Next.js App Router)
- Automatic code splitting
- Image optimization
- Font optimization (next/font)
- Static generation where possible

## Deployment

### Build

```bash
npm run build
```

### Deploy to Vercel

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Docker (coming soon)

```bash
docker build -t securecode-web .
docker run -p 3000:3000 securecode-web
```

## Contributing

1. Follow the existing code style
2. Use TypeScript strictly
3. Add proper types (no `any`)
4. Test your changes
5. Update documentation

## License

MIT
