# S7 Dairy – Spring Boot + MySQL backend

A standalone REST API for the S7 Dairy website. It is **not used by the live Lovable site**
(which runs on Lovable Cloud); it is reference source to run on your own computer.
It mirrors the same data model and rules.

## Run with Docker (recommended)
Only [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine with Compose) is needed.
Java, Maven, MySQL and Ollama all run inside containers.

1. Copy `.env.example` to `.env` and fill it in: `DB_USERNAME` (not `root`), `DB_PASSWORD`,
   `DB_ROOT_PASSWORD`, a `JWT_SECRET` of 32+ characters, and the `AWS_*` values for product photos (see below).
2. Start everything:
   ```bash
   docker compose up --build
   ```
3. The API listens on `http://localhost:8081`. On first start it creates the tables, the ADMIN and
   CUSTOMER roles, 5 categories and 12 sample products, and the sample accounts named in `SEED_*` (if set).

| Service | What it is | Address |
| --- | --- | --- |
| `backend` | this Spring Boot API, built by the `Dockerfile` | `http://localhost:8081` |
| `mysql` | MySQL 8.4, data kept in the `mysql-data` volume | `localhost:3306` (this computer only) |
| `ollama` | the AI model server for the chat assistant | `localhost:11434` (this computer only) |
| `ollama-pull` | downloads the model named in `OLLAMA_MODEL` once, then exits | – |

The first start downloads the images and the chat model (about 2 GB for `llama3.2`), so the chat
endpoint answers 503 until `ollama-pull` has finished; the rest of the API works straight away.
Ollama runs on the CPU here; allow Docker at least 4 GB of memory.

Useful commands: `docker compose logs -f backend`, `docker compose down` (stop, keep data),
`docker compose down -v` (stop and delete the database and the model; photos in S3 are not touched).

## Run without Docker
Requirements (all free): Java 17+, Maven 3.9+, MySQL 8, and [Ollama](https://ollama.com) for the
chat assistant (optional). Set `DB_USERNAME` to a MySQL user that already exists.

1. Copy `.env.example` to `.env` and fill it in.
2. Export the variables and start:
   ```bash
   set -a; source .env; set +a
   mvn spring-boot:run
   ```

Google sign-in (optional): set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and
`SPRING_PROFILES_ACTIVE=google`; register `http://localhost:8081/login/oauth2/code/google` as the
redirect URI in Google Cloud. Start at `/oauth2/authorization/google`; on success the browser
returns to `${FRONTEND_URL}/oauth2/callback#accessToken=…&refreshToken=…`.

## Product photos on AWS S3
Photos uploaded with `POST /api/products/{id}/image` are stored in an S3 bucket
(`S3FileStorageService`) under `products/`, and read back from it by `GET /uploads/{file}`
(`S3ImageController`). The bucket stays **private** — keep "Block all public access" on.

1. In AWS, create an S3 bucket and put its name and region in `AWS_S3_BUCKET` and `AWS_REGION`.
2. Give the server permission to use it, with this IAM policy (replace the bucket name):
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [{
       "Effect": "Allow",
       "Action": ["s3:PutObject", "s3:GetObject"],
       "Resource": "arn:aws:s3:::your-bucket-name/products/*"
     }]
   }
   ```
   - On your own computer: attach the policy to an IAM user and set that user's
     `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` in `.env`. Never commit them.
   - On AWS EC2: attach the policy to the instance's IAM role and leave the two key lines out.

AWS is not free beyond its free allowance: S3 storage and EC2 servers are billed by AWS.

### Photos in a local folder instead (alternative, commented out)
The earlier setup that keeps photos in a folder on the server is still in the source, switched off:
1. Comment out `@Service` in `S3FileStorageService` and `@RestController` in `S3ImageController`.
2. Uncomment `@Service` in `LocalFileStorageService` and `@Configuration` in `WebConfig`
   (add its import `org.springframework.context.annotation.Configuration`).
3. In `docker-compose.yml`, uncomment `UPLOAD_DIR`, the backend's `volumes` lines and the `uploads` volume.

## Hosting on AWS EC2
1. Launch an Ubuntu EC2 instance. The chat model needs about 4 GB of memory, so the smallest
   instance sizes can run the API and MySQL but not Ollama.
2. Attach the IAM role with the S3 policy above. Because the API runs in a container, set the
   instance's metadata "hop limit" to 2 so the container can read the role.
3. In the security group, open ports 22 (your IP only) and 8081, or 443 behind a reverse proxy
   such as Caddy or Nginx with HTTPS. Do not open 3306 or 11434.
4. Install Docker, copy this folder to the server, create `.env`, then run `docker compose up -d --build`.
5. Set `ALLOWED_ORIGINS` to the site's address, and the site's `chatApiUrl` to this server's https address.

## Chat assistant (Spring AI + Ollama)
The assistant answers questions about products, prices and availability. It uses
[Spring AI](https://spring.io/projects/spring-ai) with a model served by Ollama on your own
computer, so there is no API key and no usage fee.

1. With Docker, Ollama and the model are set up for you. Without Docker, install Ollama and run `ollama pull llama3.2` (about 2 GB).
2. Change `OLLAMA_MODEL` in `.env` to use another model (`OLLAMA_BASE_URL` too when not using Docker).
3. Ask a question:
   ```bash
   curl -X POST http://localhost:8081/api/chat -H "Content-Type: application/json" \
     -d '{"message":"Which milk do you sell and what does it cost?","history":[]}'
   ```
   The answer is in `data.reply`. Send earlier turns back in `history` as
   `{"role":"user"|"assistant","content":"…"}` (up to 20) so the model remembers the conversation.

The chat window on the live S7 Dairy site calls this endpoint at the address in `chatApiUrl`
(`src/lib/site.ts`). List the site's address in `ALLOWED_ORIGINS` so the browser may call the API.
With `http://localhost:8081` the window only answers on the computer running this server; for
every visitor, host this server and Ollama at a public https address and set `chatApiUrl` to it.

The current catalogue is read from MySQL and placed in the system prompt on every call. The
assistant cannot place orders or read accounts. If Ollama is not running, the endpoint answers
503 and the rest of the API keeps working.

### Moving to OpenAI (premium alternative, commented out)
The chat code (`ChatServiceImpl`) uses Spring AI's `ChatClient`, so it does not change. OpenAI
bills per use and needs an API key from your OpenAI account.
1. `pom.xml`: comment out `spring-ai-starter-model-ollama`, uncomment `spring-ai-starter-model-openai`.
2. `application.yml`: comment out the `ollama` block under `spring.ai`, uncomment the `openai` block.
3. `.env`: set `OPENAI_API_KEY` (and `OPENAI_MODEL` if you want another model).
4. `docker-compose.yml`: comment out the `ollama` and `ollama-pull` services, the backend's
   `ollama` entry under `depends_on`, and `OLLAMA_BASE_URL`.

Keep only one of the two active at a time.

## Structure
```
com.dairyfarm
├── config       security, CORS, auditing, uploads, startup sample data
├── controller   REST endpoints
├── dto          request/response records with Bean Validation
├── entity       User, Role, Address, Product, ProductCategory, Order, OrderItem, ContactMessage
├── repository   Spring Data JPA repositories
├── service      interfaces, with implementations in service/impl
├── security     JWT service + filter, UserDetailsService, 401/403 handlers, Google bridge
├── exception    custom exceptions + @RestControllerAdvice
└── mapper       entity ⇄ DTO
```

Relationships: User ⇄ Role (many-to-many), User – Address (one-to-one), User → Orders (one-to-many),
Order → OrderItems (one-to-many), OrderItem → Product (many-to-one), Product → ProductCategory (many-to-one).

## Endpoints
Every response is `{ success, message, data, errors, timestamp }`. Send `Authorization: Bearer <accessToken>`.

| Method | Path | Access |
| --- | --- | --- |
| POST | /api/auth/register, /api/auth/login, /api/auth/refresh | public |
| GET | /api/auth/me | signed in |
| GET | /api/products, /api/products/featured, /api/products/{id}, /api/products/{id}/related | public |
| POST, PUT, DELETE | /api/products, /api/products/{id}; POST /api/products/{id}/image | admin |
| GET / POST | /api/categories | public / admin |
| POST | /api/orders | signed in |
| GET | /api/orders, /api/orders/{id} | own orders; admin sees all |
| PUT | /api/orders/{id}/status | admin |
| GET | /api/users | admin |
| GET, PUT | /api/users/{id} | self or admin |
| POST | /api/contact | public |
| POST | /api/chat | public |
| GET; PUT /{id}/status | /api/contact | admin |
| GET | /api/admin/dashboard | admin |

## Notes
- Passwords are stored as BCrypt hashes and never returned. Secrets come only from environment variables.
- Order prices and stock are read on the server inside one transaction with row locks.
- Before production, set `JPA_DDL_AUTO=validate` and manage the schema with a migration tool.
