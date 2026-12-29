# NexusAI Frontend

The current React and TypeScript frontend is a service-health dashboard for the NexusAI backend. It displays connection status, service name and uptime, and supports manual refresh, loading and error states. Document management and AI chat are planned, not implemented yet.

## Local development

From the repository root, follow the [main setup guide](../README.md) to launch the backend, then run:

```bash
npm --prefix frontend ci
cp -n frontend/.env.example frontend/.env
npm --prefix frontend run dev
```

Open http://localhost:5173. The default API base URL is `http://localhost:5001/api/v1`, configured through `VITE_API_URL`. Restart Vite after changing it.

## Checks

```bash
npm --prefix frontend run lint
npm --prefix frontend run build
```

See [architecture](../docs/ARCHITECTURE.md), [roadmap](../docs/ROADMAP.md), and [contribution guidance](../CONTRIBUTING.md).
