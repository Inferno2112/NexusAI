# NexusAI Architecture

This document distinguishes the existing implementation from the proposed target. It was prepared against the published Phase 1, Module 1 repository.

## Current architecture

```mermaid
flowchart TB
    subgraph Browser["Frontend — React / TypeScript / Vite"]
        UI["App: status, refresh, loading, errors"]
        Client["Axios API client"]
        UI --> Client
    end
    subgraph Server["Backend — Node.js / Express / TypeScript"]
        MW["Helmet + CORS + body parsing"]
        Router["/api/v1 routing"]
        Health["GET /health"]
        Info["GET /info"]
        Error["Not-found and error middleware"]
        MW --> Router
        Router --> Health
        Router --> Info
        Router -.-> Error
    end
    Client -->|"HTTP / JSON"| MW
    Health -->|"Service status + uptime"| Client
    Info -->|"Service information"| Client
```

The UI calls the health endpoint on initial load and whenever the user requests a refresh. Backend configuration is managed through local environments. Request handling and errors are centralized in Express.

There is currently no persistent database, document store, vector index, LLM integration or autonomous agent in the published repository.

## Proposed target architecture (not implemented)

```mermaid
flowchart LR
    User["User"] --> Web["React workspace"]
    Web --> API["Express API"]
    API --> DB[("PostgreSQL / Drizzle")]
    API --> Ingest["Document ingestion"]
    Ingest --> Parser["Parse + chunk"]
    Parser --> Embed["Embedding model"]
    Embed --> Index[("Vector index")]
    API --> Query["Question pipeline"]
    Query --> Retrieve["Retrieve relevant chunks"]
    Retrieve <--> Index
    Retrieve --> Context["Build context + sources"]
    Context --> LLM["LLM provider"]
    LLM --> API
    API --> Web
    API -.-> Agent["Future orchestrator"]
    Agent -.-> Tools["Approved tools"]
```

### Proposed design decisions

- Keep frontend and backend modular so individual services can be tested independently.
- Use PostgreSQL for structured records and migrations.
- Keep embedding and generation providers behind interfaces to limit vendor coupling.
- Preserve source identifiers and document access boundaries during retrieval.
- Treat retrieved text as untrusted data, not instructions. Keep tools explicitly authorized and prevent unintended cross-workspace retrieval.
- Evaluate retrieval quality, citation accuracy, latency and failure cases before claiming production readiness.

See [roadmap](ROADMAP.md) for milestones.
