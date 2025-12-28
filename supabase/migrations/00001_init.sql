-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- Create custom types
CREATE TYPE block_type AS ENUM ('concept', 'decision', 'system', 'research', 'note');
CREATE TYPE block_status AS ENUM ('draft', 'proposed', 'approved', 'deprecated');

-- Workspaces table
CREATE TABLE workspaces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Semantic blocks table
CREATE TABLE blocks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    type block_type NOT NULL DEFAULT 'concept',
    status block_status NOT NULL DEFAULT 'draft',
    title TEXT NOT NULL,
    content JSONB NOT NULL DEFAULT '{}',
    canvas_group_id TEXT,
    position_x DOUBLE PRECISION DEFAULT 0,
    position_y DOUBLE PRECISION DEFAULT 0,
    version INTEGER NOT NULL DEFAULT 1,
    embedding vector(1536),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Block versions for change tracking
CREATE TABLE block_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    block_id UUID NOT NULL REFERENCES blocks(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    title TEXT NOT NULL,
    content JSONB NOT NULL,
    status block_status NOT NULL,
    changed_by TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(block_id, version)
);

-- Block connections (arrows/relationships)
CREATE TABLE block_connections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    source_block_id UUID NOT NULL REFERENCES blocks(id) ON DELETE CASCADE,
    target_block_id UUID NOT NULL REFERENCES blocks(id) ON DELETE CASCADE,
    label TEXT,
    connection_type TEXT DEFAULT 'relates_to',
    canvas_element_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Foundational documents (RAG)
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    content TEXT NOT NULL,
    chunk_index INTEGER NOT NULL DEFAULT 0,
    embedding vector(1536),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Canvas state snapshots
CREATE TABLE canvas_states (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    excalidraw_data JSONB NOT NULL,
    app_state JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(workspace_id)
);

-- Indexes for performance
CREATE INDEX idx_blocks_workspace ON blocks(workspace_id);
CREATE INDEX idx_blocks_type ON blocks(type);
CREATE INDEX idx_blocks_canvas_group ON blocks(canvas_group_id);
CREATE INDEX idx_block_versions_block ON block_versions(block_id);
CREATE INDEX idx_connections_workspace ON block_connections(workspace_id);
CREATE INDEX idx_connections_source ON block_connections(source_block_id);
CREATE INDEX idx_connections_target ON block_connections(target_block_id);
CREATE INDEX idx_documents_workspace ON documents(workspace_id);

-- Vector similarity search indexes
CREATE INDEX idx_blocks_embedding ON blocks USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX idx_documents_embedding ON documents USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_workspaces_updated_at BEFORE UPDATE ON workspaces FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_blocks_updated_at BEFORE UPDATE ON blocks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON documents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-version blocks on update
CREATE OR REPLACE FUNCTION create_block_version()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.title != NEW.title OR OLD.content != NEW.content OR OLD.status != NEW.status THEN
        INSERT INTO block_versions (block_id, version, title, content, status)
        VALUES (OLD.id, OLD.version, OLD.title, OLD.content, OLD.status);
        NEW.version = OLD.version + 1;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER version_blocks BEFORE UPDATE ON blocks FOR EACH ROW EXECUTE FUNCTION create_block_version();

-- RLS policies (enable row level security)
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE block_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE block_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE canvas_states ENABLE ROW LEVEL SECURITY;

-- For development, allow all authenticated users full access
CREATE POLICY "Allow all for authenticated" ON workspaces FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON blocks FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON block_versions FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON block_connections FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON documents FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for authenticated" ON canvas_states FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Also allow anon for local dev
CREATE POLICY "Allow all for anon" ON workspaces FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON blocks FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON block_versions FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON block_connections FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON documents FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON canvas_states FOR ALL TO anon USING (true) WITH CHECK (true);

-- Seed a default workspace
INSERT INTO workspaces (id, name, description) VALUES 
    ('00000000-0000-0000-0000-000000000001', 'Default Workspace', 'Your first ThinkSpace workspace');
