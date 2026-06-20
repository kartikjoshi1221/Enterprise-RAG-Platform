import { createApp } from "../../../packages/shared/src/http";
import { ChunkRecord, createMockEmbedding } from "../../../packages/shared/src/rag";
import { readJson, writeJson } from "../../../packages/shared/src/storage";

const app = createApp("embedding-worker");
const PORT = Number(process.env.EMBEDDING_WORKER_PORT || 4004);

function getChunks(): ChunkRecord[] {
  return readJson<ChunkRecord[]>("chunks.json", []);
}

function saveChunks(chunks: ChunkRecord[]) {
  writeJson("chunks.json", chunks);
}

app.post("/embed", (req, res) => {
  const { chunks } = req.body || {};

  if (!Array.isArray(chunks)) {
    return res.status(400).json({ message: "chunks array is required" });
  }

  const existingChunks = getChunks();

  const embeddedChunks: ChunkRecord[] = chunks.map(chunk => ({
    id: chunk.id,
    documentId: chunk.documentId,
    text: chunk.text,
    embedding: createMockEmbedding(chunk.text),
    createdAt: new Date().toISOString()
  }));

  saveChunks([...existingChunks, ...embeddedChunks]);

  res.json({
    message: "Embeddings generated",
    count: embeddedChunks.length
  });
});

app.listen(PORT, () => {
  console.log(`embedding-worker running on http://localhost:${PORT}`);
});
