import { createApp } from "../../../packages/shared/src/http";
import { ChunkRecord, cosineSimilarity, createMockEmbedding } from "../../../packages/shared/src/rag";
import { readJson } from "../../../packages/shared/src/storage";

const app = createApp("search-service");
const PORT = Number(process.env.SEARCH_SERVICE_PORT || 4005);

app.post("/", (req, res) => {
  const { query, limit = 5 } = req.body || {};

  if (!query) {
    return res.status(400).json({ message: "query is required" });
  }

  const chunks = readJson<ChunkRecord[]>("chunks.json", []);
  const queryEmbedding = createMockEmbedding(query);

  const results = chunks
    .map(chunk => ({
      chunkId: chunk.id,
      documentId: chunk.documentId,
      text: chunk.text,
      score: Number(cosineSimilarity(queryEmbedding, chunk.embedding).toFixed(4))
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, Number(limit));

  res.json({
    query,
    results
  });
});

app.listen(PORT, () => {
  console.log(`search-service running on http://localhost:${PORT}`);
});
