import type { Vector } from "./types";

/**
 * Calculates the cosine similarity between two vectors.
 */
export function cosineSimilarity(v1: Vector, v2: Vector): number {
  if (v1.length !== v2.length) {
    throw new Error(`Vector dimension mismatch: ${v1.length} vs ${v2.length}`);
  }

  let dotProduct = 0;
  let mag1 = 0;
  let mag2 = 0;

  for (let i = 0; i < v1.length; i++) {
    dotProduct += v1[i] * v2[i];
    mag1 += v1[i] * v1[i];
    mag2 += v2[i] * v2[i];
  }

  const magnitude = Math.sqrt(mag1) * Math.sqrt(mag2);
  if (magnitude === 0) return 0;
  return dotProduct / magnitude;
}

/**
 * Generates a unique ID for a chunk.
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

/**
 * Simple hash-based mock embedding for demonstration when no API is available.
 */
export function mockEmbed(text: string, dimensions = 1536): Vector {
  const vector: number[] = new Array(dimensions).fill(0);
  for (let i = 0; i < text.length; i++) {
    const charCode = text.charCodeAt(i);
    const index = (i * charCode) % dimensions;
    vector[index] += charCode / 255;
  }
  // Normalize
  const mag = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  return vector.map(v => (mag === 0 ? 0 : v / mag));
}

/**
 * Cleans and normalizes text for embedding.
 */
export function normalizeText(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .replace(/[^\w\s\d.,!?-]/g, "")
    .trim();
}
