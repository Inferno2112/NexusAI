# NexusAI

**Enterprise Knowledge Intelligence & Agentic RAG Platform**

NexusAI is an evolving full-stack project exploring how organizations and developers can retrieve information from their own documents and build context-aware AI workflows. It aims to provide a modular, understandable implementation of retrieval-augmented generation (RAG), rather than just a generic chatbot.

> **Development status:** Phase 1, Module 1 is published. The application currently exposes a versioned Express API and a React service-health dashboard. PostgreSQL, document processing, retrieval and agentic AI features are planned; they are not yet implemented in this repository.

[Architecture](docs/ARCHITECTURE.md) · [Roadmap](docs/ROADMAP.md) · [Contributing](CONTRIBUTING.md) · [License](LICENSE)

## What works today

- Express and TypeScript API with versioned routes.
- Health and service-information endpoints.
- React dashboard displaying connectivity, service name and backend uptime.
- Manual health refresh, loading and connection-error states.
- Environment-based configuration, CORS, Helmet security headers, JSON request parsing and centralized error handling.

## What NexusAI is working toward

- A persistent knowledge workspace backed by PostgreSQL and Drizzle ORM.
- Document ingestion, parsing, chunking and metadata management.
- Embeddings, semantic retrieval and grounded answers with source references.
- Agent workflows, evaluation, access controls and deployment documentation.

The project is early-stage and has no established adoption or production-readiness claims. Feedback, bug reports and small contributions are welcome.

## Technology stack

| Layer | Current stack | Planned additions |
| --- | --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, Axios | Knowledge and chat interfaces |
| Backend | Node.js, Express, TypeScript, Zod, Helmet, CORS | Ingestion and AI services |
| Persistence | Not yet implemented | PostgreSQL, Drizzle ORM |
| AI | Not yet implemented | Embeddings, vector retrieval, LLM integration, agent workflows |
| Quality | TypeScript checks, ESLint, local health checks | Automated tests, CI, RAG evaluation |

## Architecture at present

```mermaid
flowchart LR
    U["Developer / browser"] --> F["React dashboard"]
    F -->|"Axios: GET /api/v1/health"| A["Express API"]
    A --> M["Versioned routes"]
    M --> H["Health and service information"]
    H -->|"JSON status + uptime"| F
    A --- S["CORS, Helmet, error handling"]
```

See the [architecture guide](docs/ARCHITECTURE.md) for the proposed RAG architecture, explicitly separated from the current implementation.

## Getting started

### Prerequisites

- Node.js 24 and npm
- Git

### 1. Clone and install

```bash
git clone https://github.com/Inferno2112/NexusAI.git
cd NexusAI
npm --prefix backend ci
npm --prefix frontend ci
```

### 2. Configure local environments

```bash
cp -n backend/.env.example backend/.env
cp -n frontend/.env.example frontend/.env
```

Skip the copy commands if you already have local configuration. Keep real secrets and local environment files out of Git.

The committed examples use the following configuration:

| File | Variable | Example value |
| --- | --- | --- |
| `backend/.env` | `PORT` | `5001` |
| `backend/.env` | `NODE_ENV` | `development` |
| `backend/.env` | `CLIENT_URL` | `http://localhost:5173` |
| `frontend/.env` | `VITE_API_URL` | `http://localhost:5001/api/v1` |

### 3. Run the services

Start the backend in one terminal:

```bash
npm --prefix backend run dev
```

Start the frontend in another:

```bash
npm --prefix frontend run dev
```

Open [http://localhost:5173](http://localhost:5173). The dashboard should report that the backend is connected; use **Refresh Status** to request a fresh health check.

The default API is at http://localhost:5001. If you change the backend port, update `VITE_API_URL` in `frontend/.env` and restart Vite.

### 4. Verify the installation

```bash
curl http://localhost:5001/api/v1/health
curl http://localhost:5001/api/v1/info
npm --prefix backend run typecheck
npm --prefix backend run build
npm --prefix frontend run lint
npm --prefix frontend run build
```

Automated backend tests have not yet been implemented; the existing backend `test` script is a placeholder.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/` | API welcome and version |
| GET | `/api/v1/health` | Service health and uptime |
| GET | `/api/v1/info` | Service information |

## Repository structure

```text
NexusAI/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middlewares/
│   │   ├── modules/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── services/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── ARCHITECTURE.md
│   └── ROADMAP.md
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

## Contributing

Start with the [contribution guide](CONTRIBUTING.md), then check the [issues](https://github.com/Inferno2112/NexusAI/issues) and [roadmap](docs/ROADMAP.md). Documentation feedback, reproducible bug reports, and focused improvements are especially useful at this stage.

## Maintainer

[Himanshu Dhakad (@Inferno2112)](https://github.com/Inferno2112)

## License

Distributed under the [MIT License](LICENSE).

## Module 4

See [Organizations and workspaces](docs/ORGANIZATIONS.md) for migration steps, permissions, API endpoints and security tests.
