import { readFileSync, writeFileSync, existsSync } from "fs";
import type { Chunk, StoreData, Embedder, Vector } from "./types";
import { StoreSchema, ChunkSchema } from "./types";
import { generateId, mockEmbed } from "./utils";

export class LocalVectorStore {
  private data: StoreData;
  private filePath: string;
  private embedder: Embedder;

  constructor(filePath: string, embedder?: Embedder) {
    this.filePath = filePath;
    this.embedder = embedder ?? {
      embed: async (text) => mockEmbed(text),
      embedBatch: async (texts) => texts.map(t => mockEmbed(t)),
    };
    this.data = this.load();
  }

  private load(): StoreData {
    if (existsSync(this.filePath)) {
      try {
        const raw = readFileSync(this.filePath, "utf-8");
        const parsed = JSON.parse(raw);
        return StoreSchema.parse(parsed);
      } catch (e) {
        console.error(`Failed to load store: ${e}`);
      }
    }
    return { version: "1.0.0", chunks: [] };
  }

  save(): void {
    writeFileSync(this.filePath, JSON.stringify(this.data, null, 2));
  }

  async addText(text: string, metadata: Record<string, any> = {}): Promise<string> {
    const embedding = await this.embedder.embed(text);
    const chunk: Chunk = {
      id: generateId(),
      content: text,
      metadata,
      embedding,
      timestamp: new Date().toISOString(),
    };
    this.data.chunks.push(ChunkSchema.parse(chunk));
    return chunk.id;
  }

  async addBatch(texts: string[], metadata: Record<string, any>[] = []): Promise<string[]> {
    const embeddings = await this.embedder.embedBatch(texts);
    const ids: string[] = [];
    
    for (let i = 0; i < texts.length; i++) {
      const chunk: Chunk = {
        id: generateId(),
        content: texts[i],
        metadata: metadata[i] ?? {},
        embedding: embeddings[i],
        timestamp: new Date().toISOString(),
      };
      this.data.chunks.push(ChunkSchema.parse(chunk));
      ids.push(chunk.id);
    }
    return ids;
  }

  getChunks(): Chunk[] {
    return this.data.chunks;
  }

  clear(): void {
    this.data.chunks = [];
    this.save();
  }
}
