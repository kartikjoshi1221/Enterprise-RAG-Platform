import { createApp } from "../../../packages/shared/src/http";

const app = createApp("chat-service");
const PORT = Number(process.env.CHAT_SERVICE_PORT || 4006);
const SEARCH_SERVICE_URL = process.env.SEARCH_SERVICE_URL || "http://localhost:4005";

app.post("/ask", async (req, res) => {
  const { question } = req.body || {};

  if (!question) {
    return res.status(400).json({ message: "question is required" });
  }

  const searchResponse = await fetch(`${SEARCH_SERVICE_URL}/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: question, limit: 3 })
  });

  const searchData = await searchResponse.json();
  const contexts = searchData.results || [];

  const answer = contexts.length
    ? `Based on the uploaded documents, the most relevant information is: ${contexts[0].text}`
    : "I could not find relevant information in the uploaded documents.";

  res.json({
    question,
    answer,
    sources: contexts.map((item: any) => ({
      documentId: item.documentId,
      chunkId: item.chunkId,
      score: item.score
    }))
  });
});

app.listen(PORT, () => {
  console.log(`chat-service running on http://localhost:${PORT}`);
});
