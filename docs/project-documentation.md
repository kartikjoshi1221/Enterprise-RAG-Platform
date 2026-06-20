# Enterprise RAG Platform

This document is the single source of truth for the project. It describes the current implementation, future scope, and the deployment path planned for this repository.

## Project Summary

Enterprise RAG Platform is a microservices-based backend demo for document ingestion, chunking, embedding generation, semantic-style search, and question answering.

The current repository is a working single-machine local demo. It is intentionally implemented with lightweight components so the full flow can run without paid APIs or managed cloud services.

## Current Implementation

### Tech Stack

* Node.js
* TypeScript
* Express.js
* REST APIs
* Local file storage
* JSON file persistence
* Mock embedding engine
* Docker scaffolding
* Kubernetes deployment templates

### Current Scope

* Runs on a single machine
* Starts all services with `npm run dev`
* Supports `.txt` document uploads
* Stores uploaded files under `storage/uploads`
* Stores metadata and chunk records under `data`
* Uses mock embeddings instead of external LLM APIs
* Provides semantic-like search over stored chunks
* Provides demo login and token validation endpoints

### Current Limitations

* Only `.txt` files are supported in the upload pipeline
* Document, search, and chat routes are not protected by auth middleware yet
* Embeddings and answers are mocked
* No PostgreSQL, pgvector, RabbitMQ, Azure Blob Storage, or OpenAI integration is implemented yet
* Docker Compose exists, but the current default service URLs are intended for local single-machine `npm run dev` usage

## Services

### API Gateway

Responsibilities in the current implementation:

* Exposes the public API
* Proxies requests to backend services
* Handles document upload forwarding

Endpoints:

* `GET /health`
* `POST /auth/login`
* `GET /auth/validate`
* `GET /documents`
* `POST /documents/upload`
* `POST /search`
* `POST /chat/ask`

### Auth Service

Responsibilities in the current implementation:

* Accepts demo login requests
* Returns a base64-encoded demo token
* Validates the demo token format

### Document Service

Responsibilities in the current implementation:

* Accepts `.txt` uploads
* Stores uploaded files locally
* Saves document metadata to `data/documents.json`
* Triggers the ingestion service
* Tracks document status as `uploaded`, `processing`, `ready`, or `failed`

### Ingestion Service

Responsibilities in the current implementation:

* Reads uploaded `.txt` files
* Normalizes and chunks text
* Calls the embedding worker
* Updates document processing status
* Marks failed documents correctly if downstream processing breaks

### Embedding Worker

Responsibilities in the current implementation:

* Receives document chunks
* Generates mock embeddings
* Stores chunk records in `data/chunks.json`

### Search Service

Responsibilities in the current implementation:

* Generates a mock embedding for the query
* Compares query and chunk vectors
* Returns top matching chunks by cosine similarity

### Chat Service

Responsibilities in the current implementation:

* Accepts a question
* Calls the search service
* Builds a simple answer from the best matching chunk
* Returns answer plus source references

## Current Architecture Flow

```text
Client
  |
  v
API Gateway
  |
  +--> Auth Service
  +--> Document Service
  |       |
  |       v
  |   Ingestion Service
  |       |
  |       v
  |   Embedding Worker
  |
  +--> Search Service
  |
  +--> Chat Service
          |
          v
      Search Service
```

### Current End-to-End Flow

1. User logs in through the API Gateway.
2. User uploads a `.txt` document through the API Gateway.
3. Document Service stores the file and metadata locally.
4. Document Service calls the Ingestion Service.
5. Ingestion Service reads the file, chunks the content, and sets the document status to `processing`.
6. Ingestion Service sends chunks to the Embedding Worker.
7. Embedding Worker generates mock embeddings and stores chunk data locally.
8. Ingestion Service marks the document as `ready` on success or `failed` on error.
9. User sends a question to the Chat Service through the API Gateway.
10. Chat Service retrieves relevant chunks from the Search Service and returns a simple answer with sources.

## Data Storage

### Current Local Storage

* Uploaded files: `storage/uploads`
* Document metadata: `data/documents.json`
* Chunk and embedding records: `data/chunks.json`

### Planned Future Database Model

When the project is upgraded beyond the local demo, PostgreSQL can replace JSON persistence.

Planned tables:

* `users`
* `roles`
* `documents`
* `document_chunks`
* `embeddings`
* `chat_sessions`
* `chat_messages`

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

### 4. Demo usage

Login:

```bash
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@company.com","password":"password"}'
```

Upload:

```bash
curl -X POST http://localhost:4000/documents/upload \
  -F "file=@sample-documents/leave-policy.txt"
```

Ask a question:

```bash
curl -X POST http://localhost:4000/chat/ask \
  -H "Content-Type: application/json" \
  -d '{"question":"What is the annual leave policy?"}'
```

## Deployment Procedure

This is the planned deployment path for the repository.

### Phase 1: Local Development

Use the current implementation for development and demo validation.

Procedure:

1. Run `npm install`
2. Run `npm run dev`
3. Validate the upload, search, and chat flow locally

### Phase 2: Containerization

Goal:

* Package each service into a container
* Make service-to-service configuration container-aware

Procedure:

1. Keep one Dockerfile per service or a shared reusable service image pattern
2. Update service URLs to use container hostnames instead of `localhost`
3. Run services with Docker Compose
4. Verify inter-service communication and mounted storage

### Phase 3: Kubernetes Deployment

Goal:

* Deploy microservices into a Kubernetes cluster
* Externalize configuration cleanly

Procedure:

1. Create Deployments for each service
2. Create Services for internal communication
3. Expose the API Gateway through Ingress
4. Move config into ConfigMaps
5. Move secrets into Kubernetes Secrets
6. Verify health checks and rollout behavior

### Phase 4: Cloud Deployment

Goal:

* Deploy the platform to Azure
* Replace local-demo infrastructure with managed services

Procedure:

1. Deploy workloads to Azure Kubernetes Service
2. Store uploaded documents in Azure Blob Storage
3. Replace JSON persistence with PostgreSQL
4. Add pgvector for embedding search
5. Add RabbitMQ for asynchronous ingestion and embedding workflows
6. Replace mock embeddings with a real embedding provider
7. Add CI/CD for build, test, and deployment automation

## Future Scope

### Platform Upgrades

* NestJS migration
* PostgreSQL integration
* pgvector integration
* RabbitMQ-based asynchronous processing
* Azure Blob Storage integration
* OpenAI or other LLM provider integration

### API and Security

* JWT auth for protected routes
* Refresh token support
* Role-based access control
* API versioning
* Swagger documentation

### Document Intelligence

* PDF extraction support
* DOCX extraction support
* Better chunking strategies
* Hybrid keyword and semantic search

### Product and Operations

* Admin dashboard
* Document-level access control
* Multi-tenant support
* Audit logs
* Background job monitoring
* CI/CD pipeline
* Observability with Prometheus and Grafana
