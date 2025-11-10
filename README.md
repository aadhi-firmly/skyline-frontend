# Frontend Worker - Linear Style Auth UI

A beautiful, modern authentication UI inspired by Linear's design, built with Next.js, TypeScript, and shadcn/ui components.

## Features

- 🎨 **Linear-inspired Design** - Modern, sleek UI with smooth animations
- 🔐 **Authentication** - Sign up, login, and profile management
- 🎯 **Type-safe** - Built with TypeScript
- 🚀 **Fast** - Built on Next.js 14
- 💎 **Beautiful Components** - Using shadcn/ui
- 🌙 **Dark Theme** - Elegant dark mode design

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Your auth-worker deployed and running

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env.local` file:
```bash
cp .env.example .env.local
```

3. Update the auth API URL in `.env.local`:
```
NEXT_PUBLIC_AUTH_API_URL=https://your-auth-worker-url.workers.dev
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Pages

- `/` - Landing page
- `/login` - Sign in page
- `/signup` - Sign up page
- `/dashboard` - User profile dashboard (protected)

## Tech Stack

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Lucide React** - Icons

## Deployment

This app can be deployed to:
- Vercel (recommended for Next.js)
- Cloudflare Pages
- Any platform that supports Next.js

## License

MIT

