import { describe, it, expect } from "vitest";
import { cosineSimilarity, mockEmbed } from "../src/utils";
import { RecursiveCharacterTextSplitter } from "../src/chunker";
import { SearchEngine } from "../src/search";
import type { Chunk } from "../src/types";

describe("Utility functions", () => {
  it("should calculate cosine similarity correctly", () => {
    const v1 = [1, 0, 0];
    const v2 = [1, 0, 0];
    const v3 = [0, 1, 0];
    
    expect(cosineSimilarity(v1, v2)).toBeCloseTo(1);
    expect(cosineSimilarity(v1, v3)).toBeCloseTo(0);
  });

  it("should generate normalized mock embeddings", () => {
    const emb = mockEmbed("test string", 100);
    expect(emb.length).toBe(100);
    const magnitude = Math.sqrt(emb.reduce((sum, v) => sum + v * v, 0));
    expect(magnitude).toBeCloseTo(1);
  });
});

describe("Text Splitter", () => {
  it("should split text into chunks", () => {
    const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 50, chunkOverlap: 10 });
    const text = "This is a long sentence that should be split into multiple chunks for processing.";
    const chunks = splitter.splitText(text);
    
    expect(chunks.length).toBeGreaterThan(1);
    chunks.forEach(c => expect(c.length).toBeLessThanOrEqual(50));
  });
});

describe("Search Engine", () => {
  it("should find relevant chunks", async () => {
    const chunks: Chunk[] = [
      {
        id: "1",
        content: "The quick brown fox jumps over the lazy dog",
        embedding: mockEmbed("The quick brown fox jumps over the lazy dog"),
        timestamp: new Date().toISOString()
      },
      {
        id: "2",
        content: "Artificial intelligence is transforming software engineering",
        embedding: mockEmbed("Artificial intelligence is transforming software engineering"),
        timestamp: new Date().toISOString()
      }
    ];

    const engine = new SearchEngine(chunks);
    const results = await engine.search("fox jumps", { threshold: 0.1 });
    
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].chunk.content).toContain("fox");
  });
});
