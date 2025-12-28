# ThinkSpace

ThinkSpace is an AI-powered infinite canvas designed for structured thinking and personal knowledge management. It combines the flexibility of an infinite whiteboard with the power of semantic blocks and multi-provider AI assistance (OpenAI, Google Gemini) to help users brainstorm, organize, and refine complex ideas.

## Features

- **Infinite Canvas**: Built on top of [tldraw](https://tldraw.com/), offering a boundless space for drawing and organizing.
- **Semantic Blocks**: Create structured blocks (Concepts, Decisions, Systems, Research, Notes) that the AI understands.
- **AI-Powered Assistance**:
    - **Multi-Provider Support**: Seamlessly switch between OpenAI (GPT-4o) and Google (Gemini 2.0 Flash).
    - **Context Awareness**: The AI "sees" your canvas and can create, update, connect, and organize blocks.
    - **Streaming Responses**: Real-time AI interaction with tool execution.
- **Custom Toolbar**: specialized tools for creating semantic blocks quickly.
- **Auto-Persistence**: Changes are automatically saved to a self-hosted Supabase instance.
- **Local-First / Self-Hosted**: Full control over your data with a Docker-based Supabase setup.

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Canvas**: [tldraw](https://github.com/tldraw/tldraw)
- **Database**: [Supabase](https://supabase.com/) (PostgreSQL + pgvector) running in Docker
- **AI SDK**: [Vercel AI SDK](https://sdk.vercel.ai/)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Package Manager**: [pnpm](https://pnpm.io/)

## Prerequisites

- [Node.js](https://nodejs.org/) (v20+ recommended)
- [pnpm](https://pnpm.io/) (v9+)
- [Docker](https://www.docker.com/) & Docker Compose (for the database)

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd think-space
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Environment Setup

Copy the example environment file:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your API keys:

```env
# AI Providers
OPENAI_API_KEY=sk-...
GOOGLE_GENERATIVE_AI_API_KEY=...

# Supabase (Local Docker defaults)
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=... # Get this after starting Supabase
```

### 4. Start the Database

Start the local Supabase instance using Docker Compose:

```bash
docker compose up -d
```

This will spin up Postgres, Studio, GoTrue (Auth), PostgREST, and Realtime services. The database is exposed on port `54322`, and the Studio UI is at `http://localhost:54323`.

*Note: The migrations in `supabase/migrations` will be automatically applied on startup.*

### 5. Run the Development Server

```bash
pnpm dev
```

Open [http://localhost:3000/workspace](http://localhost:3000/workspace) to start thinking!

## Project Structure

```
think-space/
├── src/
│   ├── app/                # Next.js App Router pages & API routes
│   │   ├── api/chat/       # AI streaming endpoint
│   │   └── workspace/      # Main workspace page
│   ├── components/
│   │   ├── canvas/         # tldraw wrapper & toolbar
│   │   ├── chat/           # AI sidebar & chat interface
│   │   └── ui/             # Reusable UI components
│   ├── lib/
│   │   ├── ai/             # AI tools & block renderer
│   │   ├── tldraw/         # Custom tldraw shapes & context
│   │   └── supabase.ts     # Supabase client
│   ├── stores/             # Zustand state stores
│   └── types/              # TypeScript definitions
├── supabase/
│   └── migrations/         # SQL migrations
├── docker-compose.yml      # Local Supabase stack
└── package.json
```

## Database Schema

The core tables include:
- `workspaces`: Top-level containers for content.
- `blocks`: Semantic units of information (concepts, decisions, etc.) with vector embeddings.
- `block_versions`: History tracking for block changes.
- `block_connections`: Relationships between blocks.
- `canvas_states`: Snapshot of the tldraw scene.
- `documents`: Storage for uploaded documents for RAG.

## License

MIT
