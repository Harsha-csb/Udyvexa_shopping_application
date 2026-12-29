# UDYVEXA

UDYVEXA is a full-stack e-commerce application with a React storefront and a Java/Spring Boot REST API. It supports a PostgreSQL-backed product catalog, customer accounts and orders, and role-protected administration.

## Features

- Browse products across ten categories; search, filter, sort, and view product details.
- Persist a customer cart and wishlist in browser storage.
- Register and sign in with server-side sessions; passwords are stored using BCrypt.
- Place and manage customer orders through the backend, including inventory updates and idempotent order creation.
- Manage catalog products and inventory through administrator-only endpoints.
- View database-backed admin dashboards, order management, and sales analytics.
- Apply Flyway migrations for schema changes.

**Payments:** Payment method selection is available, but this project does not integrate a payment provider or process/confirm online payments. New orders remain pending until an external trusted payment workflow is added.

## Technologies

| Area | Technologies |
| --- | --- |
| Frontend | React 19, React Router 7, Vite 8, Axios, lucide-react |
| Backend | Java 25, Spring Boot 4, Spring MVC, Spring Security, Spring Data JPA, Hibernate, Maven |
| Database | PostgreSQL, Flyway |
| Testing/linting | JUnit/Spring Boot tests, Oxlint |

## Architecture

The browser app in `frontend/` renders the storefront and admin UI. It calls the JSON REST API in `backend/` at `/api`. The Spring Boot backend validates requests, enforces session/role/CSRF protections, and uses Spring Data JPA to access PostgreSQL. Flyway applies versioned schema migrations at startup.

Customer authentication uses an HttpOnly server session cookie. Mutating requests use the CSRF token returned by `/api/auth/csrf`. New accounts are assigned the `CUSTOMER` role; administrator access must be granted by a trusted database administrator. See [docs/API_REFERENCE.md](docs/API_REFERENCE.md) for endpoint details and the admin-role procedure.

## Project structure

```text
UDYVEXA_Combined/
├── backend/
│   ├── src/main/java/com/udyvexa/backend/
│   │   ├── config/       # Security configuration
│   │   ├── controller/   # REST controllers
│   │   ├── dto/          # Request/response types
│   │   ├── entity/       # JPA entities
│   │   ├── repository/   # Spring Data repositories
│   │   └── service/      # Business logic
│   ├── src/main/resources/
│   │   ├── db/migration/ # Flyway migrations
│   │   └── application.properties
│   ├── src/test/         # Backend tests
│   └── pom.xml
├── docs/                 # API, database, and setup guides
├── frontend/
│   ├── public/           # Public static assets
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   ├── .env.example
│   └── package.json
└── README.md
```

## Prerequisites

- Java 25
- PostgreSQL 14 or newer
- Node.js 20.19+ or 22.12+, with npm
- Network access to download Maven/npm dependencies on first setup

## Setup and run

### 1. Create the PostgreSQL database

Create a local database named `udyvexa_db` using `psql` or pgAdmin:

```sql
CREATE DATABASE udyvexa_db;
```

The backend reads `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` from the process environment. The URL defaults to `jdbc:postgresql://localhost:5432/udyvexa_db`, and the username defaults to `postgres`; there is no committed database password. Set your own local password in the terminal that will run the backend.

**Windows PowerShell:**

```powershell
$env:DB_URL = "jdbc:postgresql://localhost:5432/udyvexa_db"
$env:DB_USERNAME = "postgres"
$env:DB_PASSWORD = "<your-local-postgres-password>"
cd backend
.\mvnw.cmd spring-boot:run
```

**macOS/Linux:**

```bash
export DB_URL="jdbc:postgresql://localhost:5432/udyvexa_db"
export DB_USERNAME="postgres"
export DB_PASSWORD="<your-local-postgres-password>"
cd backend
./mvnw spring-boot:run
```

Flyway applies the migrations in `backend/src/main/resources/db/migration/`; Hibernate updates entity-managed tables. The API is available at `http://localhost:8080/api`.

Alternatively, import the `backend/` folder as an existing Maven project in Spring Tool Suite and run `UdyvexaBackendApplication` as a Spring Boot app. Keep the environment variables configured in the IDE run configuration.

### 2. Configure and run the frontend

Open a second terminal:

```powershell
cd frontend
Copy-Item .env.example .env
npm ci
npm run dev
```

On macOS/Linux, use `cp .env.example .env` instead of `Copy-Item`. The example points to `http://localhost:8080/api`; edit your local, ignored `.env` if the backend URL differs. Open `http://localhost:5173`.

### 3. Verify

```powershell
# In frontend/
npm run lint
npm run build

# In backend/
.\mvnw.cmd test
```

## API overview

Base URL: `http://localhost:8080/api`

| Area | Main endpoints |
| --- | --- |
| Authentication | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `GET /auth/csrf`, `POST /auth/logout` |
| Catalog | `GET /products/{category}`, `GET /products/{category}/{id}` |
| Admin catalog | `POST /products/{category}`, `PUT /products/{category}/{id}`, `DELETE /products/{category}/{id}` (ADMIN required) |
| Customer orders | `POST /orders`, `GET /orders/my-orders`, `GET /orders/{id}`, `PUT /orders/{id}/cancel` (CUSTOMER required) |
| Admin | `/admin/dashboard`, `/admin/categories`, `/admin/customers`, `/admin/orders`, and `/admin/analytics/*` (ADMIN required) |

Supported catalog categories: `shoes`, `clothes`, `glasses`, `skincare`, `watches`, `accessories`, `beauty_products`, `electronics`, `bags`, and `sports_fitness`. Mutating requests require CSRF protection. See [docs/API_REFERENCE.md](docs/API_REFERENCE.md) for request schemas, authorization, order status transitions, and analytics.

## Deploy the frontend and backend

The frontend is already deployed to Vercel at
[`udyvexashoppingapplication.vercel.app`](https://udyvexashoppingapplication.vercel.app).
Its current production deployment contains only the frontend. The backend needs a
separate Java 25 host and a hosted PostgreSQL database.

### Backend on Render

1. The demo Blueprint creates a free Render PostgreSQL database and connects it
   to the backend using Render-generated host, port, database, username, and
   password environment references. Render's free web services sleep after 15
   minutes without traffic, and free PostgreSQL databases expire after 30 days.
   This is for testing only, not production orders. For production, use a
   persistent database and paid hosting after reviewing current pricing.
2. In Render, create a Blueprint from this repository and select the branch to deploy.
   The root `render.yaml` describes the backend Docker service and references
   `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, and `DB_PASSWORD` from the
   generated database. The application also accepts `DB_URL` as a JDBC URL
   override when connecting to an externally hosted database. Never put
   credentials in source.
3. Keep `APP_CORS_ALLOWED_ORIGINS` set to the exact Vercel production origin.
   The blueprint sets the current production Vercel domain. Add any custom
   production domain explicitly; do not use `*` with credentialed sessions.
4. Wait for the backend health check at `/api/auth/csrf` to pass and copy the
   Render service's HTTPS URL. The free backend may take about a minute to wake
   after idle.

The backend Dockerfile builds and runs with Java 25. Session cookies are configured
for HTTPS in the Render blueprint.

### Connect Vercel to the backend

The Vercel project settings are currently already set to **Root Directory**
`frontend` and the **Vite** framework preset. Keep **Build Command** as
`npm run build` and **Output Directory** as `dist`; `frontend/vercel.json`
declares these values and preserves the single-page-app route rewrite.

In the Vercel project settings, add `VITE_API_BASE_URL` for the Production
environment with the Render HTTPS URL followed by `/api`, for example
`https://<your-render-service>.onrender.com/api`. The production app intentionally
fails with a clear configuration error rather than falling back to localhost if
this variable is missing. Do not add a trailing slash, database credentials, or
other private secrets to a `VITE_*` variable. Redeploy the frontend after setting
it.

The storefront already uses REST API requests for catalog, authentication, and
orders, so normal user actions communicate with the backend immediately. The app
does not currently implement server-pushed WebSocket/SSE updates. After both
deployments are healthy, verify product loading, registration/login, and order
flows using test accounts and non-production data.

## Screenshots

Screenshots are not included yet. Add storefront, product detail, cart/checkout, and admin screenshots under `docs/screenshots/`, then embed them here, for example:

```md
![UDYVEXA storefront](docs/screenshots/storefront.png)
```

## Security notes

- Never commit `.env` files, credentials, API tokens, private keys, database dumps, or customer exports. The root `.gitignore` excludes these local files.
- `backend/src/main/resources/application.properties` reads the database password from `DB_PASSWORD`; do not put a real password in source or documentation.
- Use a separate development database and test customer data. Do not upload production data.
- Before deployment, configure HTTPS, production CORS origins, secure session-cookie settings, secret management, backups, and monitoring.

## Additional documentation

- [API reference](docs/API_REFERENCE.md)
- [Database setup](docs/DATABASE_SETUP.sql)
- [Run and troubleshooting](docs/RUN_AND_TROUBLESHOOTING.md)
- [Spring Tool Suite import guide](docs/STS_IMPORT_GUIDE.md)
