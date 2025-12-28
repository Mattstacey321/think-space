# ThinkSpace Architecture Documentation

## 1. High-Level Overview

ThinkSpace is a hybrid application that merges an infinite canvas (Excalidraw) with a structured data model (PostgreSQL). It leverages Large Language Models (LLMs) to bridge the gap between unstructured drawing and structured thinking. The system allows users to manipulate "semantic blocks" on the canvas, which the AI can read, understand, and modify.

## 2. System Architecture

```mermaid
graph TD
    User[User] -->|Interacts| Client[Next.js Client]
    
    subgraph "Frontend (Browser)"
        Client -->|State Mgmt| Zustand[Zustand Store]
        Client -->|Rendering| Canvas[Excalidraw Canvas]
        Client -->|Chat/Tools| AISDK[Vercel AI SDK]
    end
    
    subgraph "Backend Services"
        AISDK -->|Streaming| NextAPI[Next.js API Routes]
        NextAPI -->|Inference| LLM[LLM Providers (OpenAI/Google)]
        Client -->|Persistence| Supabase[Supabase (Docker)]
    end
    
    subgraph "Data Layer (Postgres)"
        Supabase -->|Tables| DB[(PostgreSQL)]
        DB -->|Vector Search| PgVector[pgvector]
        DB -->|Realtime| Realtime[Supabase Realtime]
    end

    NextAPI -.->|Tool Calls| DB
```

## 3. Core Components

### 3.1 Frontend (Client-Side)

*   **Next.js App Router**: Handles routing and layout.
*   **Excalidraw Wrapper**: A custom wrapper around the `@excalidraw/excalidraw` package. It handles:
    *   Rendering the canvas.
    *   Syncing local state with the `CanvasStore`.
    *   Rendering the custom `BlockToolbar` (via `renderTopRightUI`).
*   **AI Chat Sidebar**: A streaming chat interface built with the Vercel AI SDK (`useChat`). It handles:
    *   Sending user messages and current canvas context to the AI.
    *   Rendering AI responses.
    *   Handling "tool invocations" (e.g., when the AI decides to create a block).
*   **Zustand Store (`canvas-store.ts`)**: The central source of truth for the application state *before* it hits the canvas or database. It bridges React state and Excalidraw's imperative API.

### 3.2 AI Integration Layer

*   **Vercel AI SDK**: Used for standardized communication with LLMs.
*   **Providers**:
    *   `@ai-sdk/openai`: Connects to GPT-4o.
    *   `@ai-sdk/google`: Connects to Gemini 2.0 Flash.
*   **Tools (`src/lib/ai/tools.ts`)**: A set of executable functions exposed to the LLM:
    *   `createBlock`: Adds a new semantic block.
    *   `updateBlock`: Modifies existing blocks.
    *   `connectBlocks`: Draws arrows between blocks.
    *   `readCanvas`: Retrieves current block data.
    *   `deleteBlock`: Removes blocks.
    *   `suggestLayout`: (Experimental) Auto-arranges blocks.
*   **Block Renderer (`src/lib/ai/block-renderer.ts`)**: Responsible for converting the abstract "Block" data structure (title, type, status) into concrete Excalidraw elements (rectangles, text, groups) with specific styling (colors, stroke styles) based on the block type.

### 3.3 Backend & Persistence

*   **Supabase (Self-Hosted)**: Runs locally via Docker.
    *   **PostgreSQL**: Primary data store.
    *   **pgvector**: Stores embeddings for semantic search (RAG).
    *   **Supabase Client**: Interacts with the DB directly from the client for CRUD operations (Row Level Security is configured to allow this securely).
*   **Data Synchronization**:
    *   **Auto-Save**: The `useCanvasPersistence` hook debounces changes to the canvas store and upserts them to the `blocks` and `canvas_states` tables.

## 4. Data Flow

### 4.1 User Creates a Block (Manual)
1.  User clicks a button in `BlockToolbar` (e.g., "Concept").
2.  `handleCreateBlock` is triggered.
3.  A new block object is created in the `CanvasStore`.
4.  `BlockRenderer` generates the corresponding Excalidraw elements.
5.  Elements are pushed to the Excalidraw API.
6.  `useCanvasPersistence` detects the change and saves the block to Supabase.

### 4.2 AI Creates a Block (Automated)
1.  User asks AI: "Create a concept for a new login system."
2.  Request is sent to `/api/chat`.
3.  LLM analyzes context and decides to call `createBlock` tool.
4.  Tool executes server-side (or client-side via `onToolCall` - current implementation handles tool results in the chat stream).
5.  The tool call result returns a structured block definition.
6.  The Client receives the tool result and updates the `CanvasStore`.
7.  `BlockRenderer` updates the visual canvas.
8.  Persistence layer saves the new block to the DB.

## 5. Database Schema

The schema is designed for versioning and relationships.

*   **`workspaces`**: Root entity.
*   **`blocks`**: The main entity.
    *   `type`: ENUM ('concept', 'decision', 'system', 'research', 'note')
    *   `content`: JSONB for flexible metadata.
    *   `embedding`: `vector(1536)` for future semantic search.
*   **`block_versions`**: Immutable history of block changes. Trigger-based creation on update.
*   **`block_connections`**: Stores relationships (arrows) between blocks.
*   **`documents`**: (Phase 4) Stores external context for RAG.

## 6. Future Considerations (Phase 4 & Beyond)

*   **RAG (Retrieval-Augmented Generation)**:
    *   Uploaded documents will be chunked and embedded into the `documents` table.
    *   When the user asks a question, the system will perform a vector similarity search against `documents` and `blocks` to provide context to the LLM.
*   **Real-time Collaboration**:
    *   Leverage Supabase Realtime (Broadcast channels) to sync cursor positions and block updates across multiple clients.
*   **Edge Functions**:
    *   Move embedding generation to Supabase Edge Functions for better performance.
