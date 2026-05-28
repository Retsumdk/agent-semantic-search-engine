import { normalizeText } from "./utils";

export interface ChunkerOptions {
  chunkSize?: number;
  chunkOverlap?: number;
  separators?: string[];
}

const DEFAULT_OPTIONS: ChunkerOptions = {
  chunkSize: 1000,
  chunkOverlap: 200,
  separators: ["\n\n", "\n", " ", ""],
};

/**
 * Splits long text into overlapping chunks using a set of separators.
 */
export class RecursiveCharacterTextSplitter {
  private chunkSize: number;
  private chunkOverlap: number;
  private separators: string[];

  constructor(options: ChunkerOptions = {}) {
    this.chunkSize = options.chunkSize ?? DEFAULT_OPTIONS.chunkSize!;
    this.chunkOverlap = options.chunkOverlap ?? DEFAULT_OPTIONS.chunkOverlap!;
    this.separators = options.separators ?? DEFAULT_OPTIONS.separators!;
  }

  splitText(text: string): string[] {
    const normalized = normalizeText(text);
    return this.recursiveSplit(normalized, this.separators);
  }

  private recursiveSplit(text: string, separators: string[]): string[] {
    const finalChunks: string[] = [];
    
    // Find the best separator to use
    let separator = separators[separators.length - 1];
    let newSeparators: string[] = [];
    
    for (let i = 0; i < separators.length; i++) {
      const s = separators[i];
      if (s === "") {
        separator = s;
        break;
      }
      if (text.includes(s)) {
        separator = s;
        newSeparators = separators.slice(i + 1);
        break;
      }
    }

    // Split by the chosen separator
    const splits = separator === "" ? text.split("") : text.split(separator);
    
    let currentDoc = "";
    for (const split of splits) {
      if ((currentDoc + separator + split).length <= this.chunkSize) {
        currentDoc += (currentDoc === "" ? "" : separator) + split;
      } else {
        if (currentDoc !== "") {
          finalChunks.push(currentDoc);
        }
        
        // If the split itself is too large, recurse further
        if (split.length > this.chunkSize) {
          const subChunks = this.recursiveSplit(split, newSeparators);
          finalChunks.push(...subChunks);
        } else {
          currentDoc = split;
        }
      }
    }
    
    if (currentDoc !== "") {
      finalChunks.push(currentDoc);
    }

    // Merge chunks with overlap if possible (simplified here)
    return this.mergeWithOverlap(finalChunks);
  }

  private mergeWithOverlap(chunks: string[]): string[] {
    if (chunks.length <= 1) return chunks;
    
    const merged: string[] = [];
    let current = chunks[0];
    
    for (let i = 1; i < chunks.length; i++) {
      const next = chunks[i];
      if (current.length + next.length <= this.chunkSize) {
        current += " " + next;
      } else {
        merged.push(current);
        // Add overlap from previous chunk
        const overlap = current.slice(-this.chunkOverlap);
        current = overlap + " " + next;
      }
    }
    merged.push(current);
    return merged;
  }
}
