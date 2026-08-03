# Self-hosting Dify

The `dify/` directory is a git submodule pointing at [langgenius/dify](https://github.com/langgenius/dify).
It's unrelated to the Mary Blossom static site (served separately via Netlify) — this is just a
self-contained place to run a self-hosted Dify instance from this repo's Docker setup.

## First-time setup

```bash
git submodule update --init --depth 1 dify
cd dify/docker
cp .env.example .env
```

Then edit `dify/docker/.env` and set at least:

- `SECRET_KEY` — generate one with `openssl rand -base64 42`. Never reuse the default/empty value.
- `APP_WEB_URL` / `CONSOLE_URL` (and any storage/vector-store/model-provider settings you need).

`dify/docker/.env` is git-ignored on purpose (see `dify/docker/.gitignore`) — it holds secrets and
must never be committed. Only `.env.example` and the `envs/*.env.example` templates are tracked.

## Running it

```bash
cd dify/docker
docker compose up -d
```

The dashboard is served through the bundled nginx container:

- http://localhost:${EXPOSE_NGINX_PORT:-80} (HTTP)
- https://localhost:${EXPOSE_NGINX_SSL_PORT:-443} (HTTPS, after configuring certs — see `dify/docker/certbot/README.md`)

Stop everything with `docker compose down` (add `-v` only if you also want to wipe persisted data
in `dify/docker/volumes/`).

## Updating the submodule

```bash
cd dify
git fetch origin
git checkout <tag-or-commit>
cd ..
git add dify
git commit -m "Bump dify submodule to <tag-or-commit>"
```

See `dify/docker/README.md` upstream for the full deployment reference (middleware-only mode,
vector store selection, OpenTelemetry, migrating from `docker-legacy`, etc.).
