# Enterprise RAG Platform

A fully working local backend project that demonstrates an enterprise-style Retrieval-Augmented Generation platform.

This project is intentionally designed as a GitHub portfolio project for a Backend Engineer profile. It shows microservices, document ingestion, chunking, embeddings, semantic search, chat flow, authentication, and deployment planning.

The single source of truth for the project is [docs/project-documentation.md](/home/user/Downloads/enterprise-rag-platform/docs/project-documentation.md).

## Tech Stack

- Node.js
- TypeScript
- Express.js
- REST APIs
- File-based local storage for demo
- Docker
- Kubernetes deployment plan
- RAG architecture
- Mock embedding engine

> Note: This project runs locally without paid APIs. The embedding and answer generation are mocked so the complete flow works without OpenAI keys.
>
> Current demo limitations: the implemented upload pipeline supports `.txt` files only, runs on a single machine, and uses local file/JSON storage.

## Services

| Service | Port | Responsibility |
|---|---:|---|
| API Gateway | 4000 | Single entry point for frontend/API users |
| Auth Service | 4001 | Demo login and token validation |
| Document Service | 4002 | Upload and manage documents |
| Ingestion Service | 4003 | Extract and chunk document text |
| Embedding Worker | 4004 | Generate mock embeddings and store chunks |
| Search Service | 4005 | Semantic-like search over stored chunks |
| Chat Service | 4006 | Answer questions using retrieved context |

## Folder Structure

```text
enterprise-rag-platform/
├── services/
│   ├── api-gateway/
│   ├── auth-service/
│   ├── document-service/
│   ├── ingestion-service/
│   ├── embedding-worker/
│   ├── search-service/
│   └── chat-service/
├── packages/
│   └── shared/
├── docs/
├── architecture/
├── infrastructure/
│   ├── docker/
│   └── kubernetes/
├── data/
├── storage/
└── scripts/
```

## How To Run Locally

### 1. Install dependencies

```bash
npm install
```

### 2. Start all services

```bash
npm run dev
```

### 3. Check health

```bash
curl http://localhost:4000/health
```

## Demo Flow

### Login

```bash
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@company.com","password":"password"}'
```

### Upload a document

```bash
curl -X POST http://localhost:4000/documents/upload \
  -F "file=@sample-documents/leave-policy.txt"
```

### Ask a question

```bash
curl -X POST http://localhost:4000/chat/ask \
  -H "Content-Type: application/json" \
  -d '{"question":"What is the annual leave policy?"}'
```

More detail on current implementation, future scope, and deployment procedure lives in that document.
