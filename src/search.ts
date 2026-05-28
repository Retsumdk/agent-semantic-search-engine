import type { Chunk, SearchOptions, SearchResult, Embedder, Vector } from "./types";
import { cosineSimilarity, mockEmbed } from "./utils";

export class SearchEngine {
  private chunks: Chunk[];
  private embedder: Embedder;

  constructor(chunks: Chunk[], embedder?: Embedder) {
    this.chunks = chunks;
    this.embedder = embedder ?? {
      embed: async (text) => mockEmbed(text),
      embedBatch: async (texts) => texts.map(t => mockEmbed(t)),
    };
  }

  async search(query: string, options: SearchOptions = {}): Promise<SearchResult[]> {
    const queryEmbedding = await this.embedder.embed(query);
    const limit = options.limit ?? 5;
    const threshold = options.threshold ?? 0.7;

    const results: SearchResult[] = this.chunks
      .filter(chunk => {
        if (!chunk.embedding) return false;
        
        // Apply metadata filter if provided
        if (options.metadata_filter) {
          for (const [key, value] of Object.entries(options.metadata_filter)) {
            if (chunk.metadata?.[key] !== value) return false;
          }
        }
        return true;
      })
      .map(chunk => {
        const score = cosineSimilarity(queryEmbedding, chunk.embedding!);
        return { chunk, score };
      })
      .filter(result => result.score >= threshold)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    return results;
  }

  updateChunks(chunks: Chunk[]): void {
    this.chunks = chunks;
  }
}
