<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- The live app runs on Lovable Cloud (TanStack Start); `spring-backend/` is standalone Java reference source the app never calls. Why: the user asked for Spring Boot/MySQL code alongside the working site.
- Business details (name, contact, hours) and price formatting live in `src/lib/site.ts`. Why: one place to change them.
- Orders are created only through the `place_order` database function, which reads prices and stock itself. Why: the browser must never set prices.
- Admin access is the `admin` role in `user_roles`, enforced by row-level policies; route guards only hide pages.
- Cart rules live in `src/lib/cart.ts` with tests in `src/test/cart.test.ts`.
- The site's chat window (`src/components/chat`, `src/lib/chat.ts`) calls the Spring AI + Ollama endpoint in `spring-backend/` straight from the browser at `site.chatApiUrl`; it is the one part of the live site that talks to the Java server, and it never uses a paid AI service. Why: the user wants free AI tools only, and Ollama cannot run on Lovable.
- `spring-backend/` runs through `docker-compose.yml` (MySQL, Ollama, a one-off model download and the API built by its `Dockerfile`); settings stay in `.env`, and service-name hosts are set in the compose file. Why: the user asked for Docker for the database and AI tools.
- In `spring-backend/`, product photos use the active `S3FileStorageService` + `S3ImageController` (private bucket, served at `/uploads/{file}`); `LocalFileStorageService` + `WebConfig` are the alternative, switched off by commented annotations. Why: the user asked for AWS storage with the other setup kept as comments.
- The live site shrinks product photos in the browser (`src/lib/image.ts`) before storing them in Lovable Cloud storage. Why: page speed must not depend on how large uploaded photos are.
- In `spring-backend/`, the chat assistant goes through Spring AI `ChatClient` with exactly one model starter active: Ollama now, OpenAI kept as commented blocks in `pom.xml`, `application.yml` and `.env.example`. Why: the user wants a ready paid upgrade path without changing chat code.
