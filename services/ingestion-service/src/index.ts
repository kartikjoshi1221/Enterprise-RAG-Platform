import fs from "fs";
import path from "path";
import { v4 as uuid } from "uuid";
import { createApp } from "../../../packages/shared/src/http";
import { chunkText } from "../../../packages/shared/src/rag";
import { UPLOAD_DIR } from "../../../packages/shared/src/storage";

const app = createApp("ingestion-service");
const PORT = Number(process.env.INGESTION_SERVICE_PORT || 4003);
const EMBEDDING_WORKER_URL = process.env.EMBEDDING_WORKER_URL || "http://localhost:4004";
const DOCUMENT_SERVICE_URL = process.env.DOCUMENT_SERVICE_URL || "http://localhost:4002";

async function updateDocumentStatus(documentId: string, status: "processing" | "ready" | "failed") {
  const response = await fetch(`${DOCUMENT_SERVICE_URL}/${documentId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status })
  });

  if (!response.ok) {
    throw new Error(`Failed to update document status to ${status}`);
  }
}

app.post("/ingest", async (req, res) => {
  const { documentId, fileName } = req.body || {};
  if (!documentId || !fileName) {
    return res.status(400).json({ message: "documentId and fileName are required" });
  }

  const filePath = path.join(UPLOAD_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ message: "Uploaded file not found" });
  }

  try {
    await updateDocumentStatus(documentId, "processing");

    const content = fs.readFileSync(filePath, "utf-8");
    const chunks = chunkText(content).map(text => ({
      id: uuid(),
      documentId,
      text
    }));

    const embedResponse = await fetch(`${EMBEDDING_WORKER_URL}/embed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ documentId, chunks })
    });

    if (!embedResponse.ok) {
      const errorBody = await embedResponse.text().catch(() => "");
      throw new Error(`Embedding worker failed: ${embedResponse.status} ${errorBody}`.trim());
    }

    await updateDocumentStatus(documentId, "ready");

    res.json({
      documentId,
      chunksCreated: chunks.length
    });
  } catch (error) {
    try {
      await updateDocumentStatus(documentId, "failed");
    } catch (statusError) {
      console.error("Failed to update document status after ingestion error", statusError);
    }

    console.error("Ingestion failed", error);

    res.status(500).json({
      message: "Ingestion failed"
    });
  }
});

app.listen(PORT, () => {
  console.log(`ingestion-service running on http://localhost:${PORT}`);
});
