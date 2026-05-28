# Agent Semantic Search Engine

Specialized semantic search optimized for agent-generated content and long-form task outputs. This tool provides a powerful yet lightweight way to index and search through agent logs, transcripts, planning documents, and more.

## Features

- **Recursive Semantic Chunking**: Smart text splitting that respects structure (paragraphs, sentences) to maintain context.
- **Local Vector Storage**: Simple JSON-based vector store for persistence without external database dependencies.
- **Cosine Similarity Search**: High-performance semantic retrieval using vector math.
- **Metadata Filtering**: Advanced search capabilities with metadata-based pre-filtering.
- **Normalization**: Automatic text cleaning and normalization for consistent embedding quality.

## Installation

```bash
bun install
```

## Usage

### Indexing Content

Index a file with custom chunk size and metadata:

```bash
bun src/index.ts index ./agent-logs.txt --chunk-size 500 --overlap 100 --metadata '{"agent_id": "nexus-7", "task": "research"}'
```

### Searching

Perform a semantic search across indexed content:

```bash
bun src/index.ts search "how did the agent handle the timeout error?" --limit 3 --threshold 0.6
```

Filter by metadata:

```bash
bun src/index.ts search "findings" --filter '{"agent_id": "nexus-7"}'
```

### Management

List all indexed chunks:

```bash
bun src/index.ts list
```

Clear the store:

```bash
bun src/index.ts clear
```

## Architecture

- **Chunker**: Implements a recursive character-based splitting algorithm.
- **Embedder**: Pluggable interface for generating vector embeddings (includes a mock provider for zero-config testing).
- **Store**: JSON-backed vector store with Zod validation for schema integrity.
- **Engine**: Similarity search logic with ranking and filtering.

## License

MIT
