import path from "path";
import fs from "fs";
import multer from "multer";
import { v4 as uuid } from "uuid";
import { createApp } from "../../../packages/shared/src/http";
import { DocumentRecord } from "../../../packages/shared/src/rag";
import { readJson, writeJson, ensureDirs, UPLOAD_DIR } from "../../../packages/shared/src/storage";

const app = createApp("document-service");
const PORT = Number(process.env.DOCUMENT_SERVICE_PORT || 4002);
const INGESTION_SERVICE_URL = process.env.INGESTION_SERVICE_URL || "http://localhost:4003";
const SUPPORTED_EXTENSIONS = new Set([".txt"]);

ensureDirs();

const upload = multer({ dest: UPLOAD_DIR });

function getDocuments(): DocumentRecord[] {
  return readJson<DocumentRecord[]>("documents.json", []);
}

function saveDocuments(documents: DocumentRecord[]) {
  writeJson("documents.json", documents);
}

app.get("/", (_req, res) => {
  res.json(getDocuments());
});

app.post("/upload", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "file is required" });

  const documentId = uuid();
  const extension = path.extname(req.file.originalname).toLowerCase();

  if (!SUPPORTED_EXTENSIONS.has(extension)) {
    fs.unlinkSync(req.file.path);
    return res.status(400).json({
      message: "Only .txt files are supported in the current local demo"
    });
  }

  const finalName = `${documentId}${extension || ".txt"}`;
  const finalPath = path.join(UPLOAD_DIR, finalName);

  fs.renameSync(req.file.path, finalPath);

  const document: DocumentRecord = {
    id: documentId,
    fileName: finalName,
    originalName: req.file.originalname,
    status: "uploaded",
    createdAt: new Date().toISOString()
  };

  const documents = getDocuments();
  documents.push(document);
  saveDocuments(documents);

  fetch(`${INGESTION_SERVICE_URL}/ingest`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ documentId, fileName: finalName })
  }).catch(async error => {
    console.error("Failed to call ingestion service", error);

    const documents = getDocuments();
    const currentDocument = documents.find(item => item.id === documentId);
    if (!currentDocument) return;

    currentDocument.status = "failed";
    saveDocuments(documents);
  });

  res.status(201).json({
    message: "Document uploaded. Ingestion started.",
    document
  });
});

app.patch("/:id/status", (req, res) => {
  const documents = getDocuments();
  const document = documents.find(item => item.id === req.params.id);

  if (!document) return res.status(404).json({ message: "Document not found" });

  document.status = req.body.status || document.status;
  saveDocuments(documents);

  res.json(document);
});

app.listen(PORT, () => {
  console.log(`document-service running on http://localhost:${PORT}`);
});
