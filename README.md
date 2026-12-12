# Node Express TypeScript API

A small Express API written in TypeScript, with a React client written in TSX under `src` and built by Webpack and Babel into `dist/public`. Express serves the React app at `/`, and the API and client share the same port. The client calls `GET /api/todos` and displays the result. The project is set up to run locally and deploy to Railway.

## Requirements

- Node.js 22 or newer
- npm

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

On Windows PowerShell:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

The API and React app both listen on `http://localhost:3000`. Open that URL to load the React app from `/`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Express with tsx watch and serve the React app on the same port |
| `npm run build` | Compile TypeScript and build the React app |
| `npm run build:client` | Build the React app with Webpack |
| `npm start` | Run the compiled server and serve the built React app at `/` |
| `npm run typecheck` | Type-check the API and the TSX client |

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | React app served by Express |
| `GET` | `/api` | API summary |
| `GET` | `/health` | Health check used by Railway |
| `GET` | `/api/items` | List items |
| `GET` | `/api/items/:id` | Get one item |
| `POST` | `/api/items` | Create an item |
| `PUT` | `/api/items/:id` | Replace an item |
| `DELETE` | `/api/items/:id` | Delete an item |
| `GET` | `/api/todos?page=1&pageSize=20` | List todos from the earlier todo API |
| `GET` | `/api/todos/:id` | Get one todo from the earlier todo API |
| `POST` | `/api/todos` | Create a todo through the earlier todo API |
| `POST` | `/create-todo` | Create a todo by calling `POST /todos` on the earlier todo API |
| `PUT` | `/update-todo` | Update a todo by calling `PUT /todos/{id}` on the earlier todo API |
| `PUT` | `/api/todos/:id` | Update a todo through the earlier todo API |
| `DELETE` | `/api/todos/:id` | Delete a todo through the earlier todo API |

Create or update an item with:

```json
{
  "name": "Notebook",
  "description": "Optional details"
}
```

Items are stored in memory, so they reset when the process restarts.

Todo routes call the earlier todo API at `TODO_API_URL`. Locally that defaults to `http://localhost:5220`.

```json
{ "title": "Buy milk" }
```

```json
{ "title": "Buy milk", "isCompleted": true }
```

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | Set by Railway | Port the server binds to. Defaults to `3000` locally. |
| `NODE_ENV` | No | Use `production` on Railway. |
| `CORS_ORIGIN` | No | Allowed browser origin, a comma-separated list, or `*`. Defaults to `*`. |
| `TODO_API_URL` | Yes on Railway | Base URL of the earlier todo API, for example `https://todo-api.up.railway.app`. Local default is `http://localhost:5220`. |

The server binds to `0.0.0.0` and reads `PORT`, which Railway injects at runtime.

## Deploy to Railway

1. Push this project to a GitHub repository.
2. In Railway, create a project and deploy from that repository.
3. Railway builds the included `Dockerfile`.
4. Generate a public domain for the service.
5. In the service settings, set the healthcheck path to `/health`.
6. Optionally set `CORS_ORIGIN` to the frontend origin that should call this API.
7. Set `NODE_ENV` to `production`.
8. Set `TODO_API_URL` to the public or private URL of the earlier todo API. After deploy, call `GET /api/todos` on this service to fetch todos through that API.

Railway supplies `PORT`. Do not hardcode a production port.

### Deploy with the Railway CLI

```bash
npm install -g @railway/cli
railway login
railway init
railway up
railway domain
```

After the service is live, confirm `GET /health` returns `200`.
