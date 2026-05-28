#!/usr/bin/env bun
/**
 * agent-semantic-search-engine - Specialized semantic search optimized for agent-generated content and long-form task outputs
 * Built by Retsumdk
 */

import { Command } from "commander";
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { RecursiveCharacterTextSplitter } from "./chunker";
import { LocalVectorStore } from "./store";
import { SearchEngine } from "./search";

const STORE_FILE = "vector-store.json";

const program = new Command();

program
  .name("agent-search")
  .description("Specialized semantic search for agent-generated content")
  .version("1.0.0");

program
  .command("index")
  .description("Index a file or text content")
  .argument("<path>", "Path to the file to index")
  .option("-s, --chunk-size <number>", "Size of each chunk", "1000")
  .option("-o, --overlap <number>", "Chunk overlap", "200")
  .option("-m, --metadata <json>", "Metadata to attach to chunks", "{}")
  .action(async (path, options) => {
    if (!existsSync(path)) {
      console.error(`File not found: ${path}`);
      process.exit(1);
    }

    const content = readFileSync(path, "utf-8");
    const metadata = JSON.parse(options.metadata);
    
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: parseInt(options.chunk_size),
      chunkOverlap: parseInt(options.overlap),
    });

    const chunks = splitter.splitText(content);
    console.log(`Split content into ${chunks.length} chunks.`);

    const store = new LocalVectorStore(STORE_FILE);
    const ids = await store.addBatch(chunks, chunks.map(() => ({ ...metadata, source: path })));
    store.save();

    console.log(`Successfully indexed ${ids.length} chunks to ${STORE_FILE}`);
  });

program
  .command("search")
  .description("Search the indexed content")
  .argument("<query>", "Semantic search query")
  .option("-l, --limit <number>", "Number of results to return", "5")
  .option("-t, --threshold <number>", "Similarity threshold (0-1)", "0.5")
  .option("-f, --filter <json>", "Metadata filter", "{}")
  .action(async (query, options) => {
    const store = new LocalVectorStore(STORE_FILE);
    const engine = new SearchEngine(store.getChunks());
    
    const results = await engine.search(query, {
      limit: parseInt(options.limit),
      threshold: parseFloat(options.threshold),
      metadata_filter: JSON.parse(options.filter),
    });

    if (results.length === 0) {
      console.log("No relevant results found.");
      return;
    }

    console.log(`\nFound ${results.length} results for: "${query}"\n`);
    results.forEach((res, i) => {
      console.log(`[${i + 1}] Score: ${res.score.toFixed(4)}`);
      console.log(`Source: ${res.chunk.metadata?.source || "unknown"}`);
      console.log(`Content: ${res.chunk.content.substring(0, 200)}...`);
      console.log("-".repeat(40));
    });
  });

program
  .command("list")
  .description("List all indexed chunks")
  .action(() => {
    const store = new LocalVectorStore(STORE_FILE);
    const chunks = store.getChunks();
    console.log(`Total chunks: ${chunks.length}`);
    chunks.forEach((c, i) => {
      console.log(`[${i}] ID: ${c.id} | Source: ${c.metadata?.source || "N/A"} | Timestamp: ${c.timestamp}`);
    });
  });

program
  .command("clear")
  .description("Clear the vector store")
  .action(() => {
    const store = new LocalVectorStore(STORE_FILE);
    store.clear();
    console.log("Vector store cleared.");
  });

program.parse(process.argv);
