# RAG Assessments

A web application for document-grounded chat and automated security assessment generation.

This project combines a Retrieval-Augmented Generation (RAG) pipeline with structured Excel workbook processing to support vendor assessment and evidence-based validation workflows. Users can upload sources, chat over the ingested context, upload an assessment template, and generate a compiled assessment workbook based on retrieved documentary evidence.

## Why this project

Security assessments are often repetitive, document-heavy, and difficult to standardize. This application was built to:

- keep answers grounded in uploaded evidence instead of relying on pure generation
- support vendor-review workflows with structured outputs
- automate assessment compilation while preserving human-review readiness
- separate low-cost AI tasks from critical reasoning tasks

## Core features

- JWT-based authentication with OTP verification on first activation
- chat workspaces grouped by company
- source ingestion from notes and files
- document chunking, embedding generation, and semantic retrieval with ChromaDB
- evidence-grounded chat responses scoped to the selected chat sources
- automatic source title and summary generation
- assessment template upload and structural parsing for `.xlsx`, `.xlsm`, and `.csv`
- automated workbook compilation with:
  - assessor validation
  - confidence score
  - key evidence / missing evidence
  - gap title
  - assessor feedback
  - gap description
  - remediation plan
- generated assessment storage and download

## How it works

### 1. Source ingestion

Uploaded files or notes are converted into text, summarized, titled, split into chunks, embedded, and stored in a ChromaDB collection tied to the active embedding provider/model.

### 2. RAG chat

When a user sends a message:

1. the message is embedded
2. relevant chunks are retrieved from ChromaDB
3. a grounded prompt is built from the retrieved context
4. the selected LLM generates the final answer

### 3. Assessment generation

When a workbook template is uploaded and later generated:

1. the workbook structure is parsed
2. logical assessment rows are identified
3. retrieval queries are built per row
4. relevant documentary context is retrieved
5. the LLM produces structured row-level outputs
6. answers are written back into a generated workbook

The assessment pipeline includes logic for nuanced classifications such as:

- `partial_coverage`
- `missing_evidence`
- valid vs invalid `N.A.`
- VAPT evidence-gated controls

## Architecture

The codebase is organized as a layered Next.js application:

- `app/`
  - pages and API routes
- `Frontend/`
  - client components and hooks
- `Backend/`
  - business services, AI providers, persistence, workbook utilities, retrieval logic

Main persistence layers:

- `SQLite` for structured application data
- `ChromaDB` for vector storage
- local filesystem for uploaded templates and generated assessments

## AI provider model

The project supports multiple providers and routes them by task.

### Supported LLM providers

- `gemini`
- `openai-compatible`
- `azure-openai`
- `local` (legacy compatibility)

### Supported embedding providers

- `gemini`
- `openai-compatible`
- `local`

### Task-based routing

The application can assign different providers to different tasks through environment variables:

- `LLM_PROVIDER_CHAT`
- `LLM_PROVIDER_ASSESSMENT`
- `LLM_PROVIDER_CHAT_TITLE`
- `LLM_PROVIDER_SOURCE_TITLE`
- `LLM_PROVIDER_SOURCE_SUMMARY`

This allows a mixed setup such as:

- Azure OpenAI for critical assessment generation
- a local model for lightweight tasks like titles and summaries
- a local embedding model for retrieval

## Tech stack

- Next.js
- React
- Tailwind CSS
- better-sqlite3
- ChromaDB
- xlsx
- pdf.js-extract
- bcrypt
- jsonwebtoken
- Resend

## Project structure

```text
RAG_assessments/
├─ app/
│  ├─ api/
│  ├─ chat/
│  ├─ login/
│  └─ register/
├─ Frontend/
│  ├─ components/
│  └─ hooks/
├─ Backend/
│  ├─ DB/
│  ├─ services/
│  │  ├─ ai/
│  │  └─ vector/
│  └─ utils/
├─ .env.example
├─ package.json
└─ README.md
```

## Getting started

### Prerequisites

- Node.js 18+
- npm
- a running ChromaDB instance
- at least one configured LLM provider
- at least one configured embedding provider

### Install

```bash
npm install
```

### Configure environment

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

Required values depend on the provider setup you choose.

At minimum, configure:

- JWT secret
- auth/email settings if OTP email delivery is enabled
- one LLM provider
- one embedding provider
- Chroma host/port if not using the defaults

### Run the app

```bash
npm run dev
```

Production build:

## Environment configuration

The project is designed to support mixed provider setups.

### Example: Azure for assessment, local for lightweight tasks and embeddings

```env
LLM_PROVIDER="azure-openai"
EMBEDDING_PROVIDER="openai-compatible"

LLM_PROVIDER_CHAT="azure-openai"
LLM_PROVIDER_ASSESSMENT="azure-openai"
LLM_PROVIDER_CHAT_TITLE="openai-compatible"
LLM_PROVIDER_SOURCE_TITLE="openai-compatible"
LLM_PROVIDER_SOURCE_SUMMARY="openai-compatible"

OPENAI_COMPATIBLE_BASE_URL="http://127.0.0.1:8090/v1/chat/completions"
OPENAI_COMPATIBLE_CHAT_MODEL="gemma4.gguf"
OPENAI_COMPATIBLE_EMBEDDING_BASE_URL="http://127.0.0.1:8091/v1/embeddings"
OPENAI_COMPATIBLE_EMBEDDING_MODEL="nomic"
OPENAI_COMPATIBLE_API_KEY=""

AZURE_OPENAI_BASE_URL="https://YOUR-RESOURCE-NAME.openai.azure.com/openai/v1/chat/completions"
AZURE_OPENAI_API_KEY="YOUR_AZURE_OPENAI_KEY"
AZURE_OPENAI_CHAT_DEPLOYMENT="YOUR_DEPLOYMENT_NAME"
```

See [.env.example](./.env.example) for the full configuration template.

## API surface

Main route groups:

- `app/api/auth/*`
  - register, verify, login, logout
- `app/api/chat/*`
  - chat CRUD
- `app/api/messaggio/*`
  - RAG messaging
- `app/api/fonti/*`
  - source upload and management
- `app/api/assessment/template/*`
  - template upload and deletion
- `app/api/assessment/generated/*`
  - assessment generation, listing, download, deletion

## Security notes

- passwords are hashed with `bcrypt`
- JWTs are stored in `httpOnly` cookies
- OTP verification is required before account activation
- protected API routes validate ownership for chat- and assessment-scoped resources

## Current limitations

- assessment quality depends on the quality and completeness of uploaded evidence
- retrieval quality depends on the embedding model and chunk relevance
- generated outputs remain probabilistic and should be reviewed by a human
- Chroma collections are separated by embedding provider/model, so changing embeddings requires re-ingestion

## Thesis context

This repository was developed as part of a thesis project focused on applying RAG and generative AI to structured cybersecurity assessment workflows, with particular attention to:

- evidence-grounded validation
- workbook-based assessment generation
- iterative prompt refinement
- VAPT-specific evidence handling

## License

No license file is currently included in this repository.
