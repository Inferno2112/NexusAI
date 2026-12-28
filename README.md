# NexusAI

Module 1 sets up the Express API and a React dashboard that displays service health and uptime.

## Local setup

Use Node.js 24 and npm. From the repository root, install dependencies and create local configuration files. Skip the copy commands if you already have local settings.

```sh
npm --prefix backend ci
npm --prefix frontend ci
cp -n backend/.env.example backend/.env
cp -n frontend/.env.example frontend/.env
```

Run `npm --prefix backend run dev` and `npm --prefix frontend run dev` in separate terminals. Open [the dashboard](http://localhost:5173) to check connectivity.

The API exposes [health](http://localhost:5001/api/v1/health) and [service information](http://localhost:5001/api/v1/info). If you change the API port, update `VITE_API_URL` in `frontend/.env` and restart Vite.
