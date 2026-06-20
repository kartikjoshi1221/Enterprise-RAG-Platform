import multer from "multer";
import fs from "fs";
import FormData from "form-data";
import { createApp } from "../../../packages/shared/src/http";

const app = createApp("api-gateway");
const PORT = Number(process.env.API_GATEWAY_PORT || 4000);

const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || "http://localhost:4001";
const DOCUMENT_SERVICE_URL = process.env.DOCUMENT_SERVICE_URL || "http://localhost:4002";
const SEARCH_SERVICE_URL = process.env.SEARCH_SERVICE_URL || "http://localhost:4005";
const CHAT_SERVICE_URL = process.env.CHAT_SERVICE_URL || "http://localhost:4006";

const upload = multer({ dest: "storage/tmp" });

app.post("/auth/login", async (req, res) => {
  const response = await fetch(`${AUTH_SERVICE_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req.body)
  });

  res.status(response.status).json(await response.json());
});

app.get("/auth/validate", async (req, res) => {
  const response = await fetch(`${AUTH_SERVICE_URL}/validate`, {
    headers: {
      Authorization: req.headers.authorization || ""
    }
  });

  res.status(response.status).json(await response.json());
});

app.get("/documents", async (_req, res) => {
  const response = await fetch(`${DOCUMENT_SERVICE_URL}/`);
  res.status(response.status).json(await response.json());
});

app.post("/documents/upload", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "file is required" });

  const form = new FormData();
  form.append("file", fs.createReadStream(req.file.path), req.file.originalname);

  const response = await fetch(`${DOCUMENT_SERVICE_URL}/upload`, {
    method: "POST",
    body: form as any
  });

  fs.unlinkSync(req.file.path);

  res.status(response.status).json(await response.json());
});

app.post("/search", async (req, res) => {
  const response = await fetch(`${SEARCH_SERVICE_URL}/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req.body)
  });

  res.status(response.status).json(await response.json());
});

app.post("/chat/ask", async (req, res) => {
  const response = await fetch(`${CHAT_SERVICE_URL}/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req.body)
  });

  res.status(response.status).json(await response.json());
});

app.listen(PORT, () => {
  console.log(`api-gateway running on http://localhost:${PORT}`);
});
