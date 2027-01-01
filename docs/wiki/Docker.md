# Run with Docker

| I want to | Use | Needs |
| --- | --- | --- |
| Run everything on my computer | `compose.local.yaml` | Docker only |
| Deploy to my own server | `compose.yaml` | Docker, an Auth0 application, a `.env` file |

Both need Docker Compose 2.24 or later. The first build downloads images and packages; after that the local setup starts without an internet connection.

## On your computer

```bash
docker compose -f compose.local.yaml up --build
```

Open <http://localhost:3000>, choose **Create account** and then **Register**. Any email address works; no email is sent. The ports accept connections from this computer only.

| Hosted service | Local replacement |
| --- | --- |
| Auth0 | Keycloak, on port 8080 |
| Neon | PostgreSQL |
| Graphify Cloud or Neo4j context graph | FalkorDB, with a browser on port 3001 |
| Hosted model | None, simulated, or Ollama (below) |

Random passwords and keys are created on first start and kept in a Docker volume. To use other ports, set `APP_PORT`, `AUTH_PORT`, `GRAPH_PORT` and `FALKORDB_PORT` before the first start.

### AI features

- **No model (default).** Calculations, assessments, decisions and saved workspaces work. Chat and generated use cases ask you to set up a model.
- **Simulated.** Register as `demo@vedcraft.com` to get canned AI answers for a sample company.
- **Local model.** Choose an [Ollama](https://ollama.com/library) model that supports tools. The first start downloads it.

  ```bash
  LOCAL_MODEL=qwen3:8b docker compose -f compose.local.yaml --profile ai up --build
  ```

  Small models can return incomplete use cases, and a request stops after two minutes, so a computer without a GPU may be too slow. On a Mac, containers cannot use the GPU: run Ollama itself with a context length of at least 16384, and point the app at it.

  ```bash
  LOCAL_MODEL=qwen3:8b LOCAL_MODEL_URL=http://host.docker.internal:11434/v1 docker compose -f compose.local.yaml up --build
  ```

On Windows, put the `LOCAL_MODEL` settings in a `.env` file instead.

### Wiki pages

VC Advisor's **Search Agentic Knowledge Base** option searches the full text of the [Agentic AI knowledge base](https://agentic-ai.readthedocs.io) and links to the pages it used. `wiki-load` downloads the text at every start and keeps the last copy for offline use, so no Graphify key is needed. It needs a model (above).

### Context graph

VC Advisor searches the `graphify` graph in FalkorDB when it answers, so it needs a model (above). On the first start, `graph-load` fills it with the [Graphify](https://pypi.org/project/graphifyy/) graph of the [Agentic AI knowledge base](https://github.com/ankurkumarz/agentic-ai-knowledge-base): headings, concepts, short explanations and their relationships, not the full text of pages. This is the copy committed to that repository, which can be older than the one in Graphify Cloud. If the download fails, the app still runs and the next start tries again.

To load another graph instead, set `GRAPH_URL` to its `graph.json` before the first start, and `GRAPH_DOCS_URL` to the MkDocs site it was built from (or to nothing if there is none). To load the latest copy, or add a graph to an existing setup:

```bash
docker compose -f compose.local.yaml exec graph redis-cli DEL wiki-graph-loaded
docker compose -f compose.local.yaml up graph-load
```

This updates and adds nodes but does not remove old ones. For a clean copy, run `DEL graphify wiki-graph-loaded` instead.

If you have Graphify installed, you can also push from a folder that contains `graphify-out/`, with `graphify export falkordb --push falkordb://localhost:6379`.

To view or edit the graph, open <http://localhost:3001>, keep the connection details as they are, log in and choose `graphify`. You can add your own nodes with Cypher. The app matches words in a question against the `name`, `title`, `label`, `description`, `summary`, `content` and `rationale` of each node, and gives its `url`, `source` or `source_file` as the reference. Wiki files become links to their public page on <https://agentic-ai.readthedocs.io>.

`compose.yaml` does not include FalkorDB. To use one on a server, set the FalkorDB variables in [[Configuration]].

### What still uses the internet

Nothing the app needs. These are used only if you choose them: hosted models, and web search, memory or graph services whose keys you enter in Settings. At each start the setup also tries to update the wiki text, and on the first start it downloads the wiki graph; it carries on without them if it is offline.

### Stop or reset

```bash
docker compose -f compose.local.yaml down      # keeps accounts, workspaces and the graph
docker compose -f compose.local.yaml down -v   # deletes accounts, workspaces, the graph, wiki text, keys and downloaded models
```

Do not expose this setup to a network: it has no HTTPS and anyone who can reach it can register.

## On your own server

1. `cp .env.example .env`, then set:

   ```dotenv
   APP_BASE_URL=https://advisor.example.com
   APP_DOMAIN=advisor.example.com
   POSTGRES_PASSWORD=        # openssl rand -hex 24 (letters and digits only)
   AUTH0_DOMAIN=
   AUTH0_CLIENT_ID=
   AUTH0_CLIENT_SECRET=
   AUTH0_SECRET=             # openssl rand -hex 32
   ```

   Add model and other settings from [[Configuration]] as needed. For Ollama on the same server, use `OPENAI_COMPATIBLE_BASE_URL=http://host.docker.internal:11434/v1`, because `localhost` is the container itself. On Linux, Ollama must also listen on Docker's address: start it with `OLLAMA_HOST=172.17.0.1`, and do not open its port to the internet.
2. In Auth0, allow `https://advisor.example.com/auth/callback` as a callback URL and `https://advisor.example.com` as a logout URL.
3. Point the domain at the server, open ports 80 and 443, and start:

   ```bash
   docker compose --profile https up -d --build
   ```

The `https` profile runs Caddy, which gets and renews the certificate. If you already have a reverse proxy, leave the profile out and forward to `127.0.0.1:3000` (`APP_PORT` changes the port).

Migrations run before the app starts, and a failed one stops the start. To update, run `git pull` and the same command again.

Compose always uses its own PostgreSQL and ignores `DATABASE_URL` in `.env`. Back it up regularly, outside the repository folder because the file holds personal data:

```bash
docker compose exec -T db pg_dump -U advisor advisor > ~/advisor-backup.sql
```

`NEXT_PUBLIC_*` values are part of the build, so rebuild after changing them. The Terms and Privacy pages describe the Vedcraft hosted demo: replace them before you let other people in.
