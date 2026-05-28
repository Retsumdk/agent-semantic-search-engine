import { z } from "zod";

export const VectorSchema = z.array(z.number());
export type Vector = z.infer<typeof VectorSchema>;

export const ChunkSchema = z.object({
  id: z.string(),
  content: z.string(),
  metadata: z.record(z.any()).optional(),
  embedding: VectorSchema.optional(),
  timestamp: z.string(),
});
export type Chunk = z.infer<typeof ChunkSchema>;

export const StoreSchema = z.object({
  version: z.string(),
  chunks: z.array(ChunkSchema),
});
export type StoreData = z.infer<typeof StoreSchema>;

export interface SearchOptions {
  limit?: number;
  threshold?: number;
  metadata_filter?: Record<string, any>;
}

export interface SearchResult {
  chunk: Chunk;
  score: number;
}

export interface Embedder {
  embed(text: string): Promise<Vector>;
  embedBatch(texts: string[]): Promise<Vector[]>;
}
