-- Match documents function for RAG
create or replace function match_documents (
  query_embedding vector(1536),
  match_threshold float,
  match_count int,
  filter jsonb default '{}'
) returns table (
  id uuid,
  content text,
  name text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    documents.id,
    documents.content,
    documents.name,
    1 - (documents.embedding <=> query_embedding) as similarity
  from documents
  where 1 - (documents.embedding <=> query_embedding) > match_threshold
  and (filter ->> 'workspace_id' is null or documents.workspace_id = (filter ->> 'workspace_id')::uuid)
  order by documents.embedding <=> query_embedding
  limit match_count;
end;
$$;
