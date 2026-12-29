# Development Roadmap

NexusAI is a learning-driven open-source project. This is a proposed sequence, not a release commitment. Status refers to code visible in the public repository. Milestones should be checked off only after implementation and verification.

| Phase | Milestone | Status | Completion criteria |
| --- | --- | --- | --- |
| 1 | Module 1 — project setup | Published | Versioned API, dashboard health check, documented local run steps |
| 1 | Module 2 — PostgreSQL and Drizzle ORM | Next | Local database connection, schema and repeatable migrations |
| 1 | Application foundations | Planned | Consistent API validation, error responses, and automated checks |
| 2 | Authentication and knowledge workspaces | Planned | User and workspace data isolated and access rules tested |
| 3 | Document processing | Planned | Supported files ingested, parsed and chunked with metadata and error handling |
| 4 | Retrieval-augmented generation | Planned | Embeddings, retrieval, LLM answers with traceable source references |
| 5 | Agentic workflows | Planned | Explicit tool permissions, bounded execution, failure handling and useful workflow examples |
| 6 | Evaluation and deployment | Planned | Quality benchmarks, integration tests, deployment guide and monitoring |

## Near-term contributions

- Make local setup reproducible across operating systems.
- Add tests for health endpoints and dashboard connection failures.
- Document configuration variables and expected local responses.
- Review database schema and migration design during Module 2.

## Out of scope for now

Production SLA claims, broad integrations, autonomous actions without review, and externally validated adoption metrics.

Future milestones may change based on implementation findings and community feedback.
