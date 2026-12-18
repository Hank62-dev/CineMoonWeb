<div align="center">

<img src="docs/images/logo.webp" alt="CineMoon logo" width="150" />

# CineMoon

**Try the seat before you buy the ticket.**

A cinema booking app with films showing now, a 3D auditorium you can sit in, and tickets held while you decide.<br />
The interface is in Vietnamese.

[**Live app**](https://cinelune.vercel.app) · [API](#api) · [Report an issue](https://github.com/Hank62-dev/CineMoonWeb/issues)

[![License: MIT](https://img.shields.io/badge/license-MIT-059669.svg)](LICENSE)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?logo=threedotjs&logoColor=white)
![NestJS 12](https://img.shields.io/badge/NestJS-12-e0234e?logo=nestjs&logoColor=white)
![PostgreSQL 17](https://img.shields.io/badge/PostgreSQL-17-336791?logo=postgresql&logoColor=white)

<br />

<img src="docs/images/home.webp" alt="CineMoon home page with a film inside a block of 3D glass" width="860" />

</div>

> [!NOTE]
> CineMoon is a demo. Cinemas, showtimes and prices are made up, payment is simulated, and no real tickets are sold.

---

## Table of contents

- [Features](#features)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [API](#api)
- [Scripts](#scripts)
- [Deployment](#deployment)
- [Project structure](#project-structure)
- [Data sources](#data-sources)
- [License](#license)

## Features

| | |
|---|---|
| 🔮 **Films in glass** | On the home page each film sits in its own shape of 3D glass that bends light like the real thing. Pick another and a wave of colour runs over the window. Scroll to go through the glass. |
| 🔭 **A dome of films** | Every film showing now covers the inside of a dome. Drag to look around. |
| 💺 **Sit before you book** | Pick a seat in the 3D auditorium or on the seat map, then watch the trailer on the screen from that seat. |
| ⏱️ **Seats held for 10 minutes** | When two people pick the same seat, only one gets it. A PostgreSQL primary key guarantees it. |
| 🎬 **Films that update themselves** | Films now showing and coming soon are refreshed every day, with trailers. |
| 🏷️ **Offers and points** | Monday, early, late and member prices are worked out on the server. Points lead from M'Friend to M'VIP. |
| 🍿 **Snacks** | Add them to a ticket or order them alone, and watch the 3D bucket fill up. |
| 🎟️ **E-tickets** | Each paid order gets a pickup code and stays in the account. |
| 🪟 **Coming soon behind ribbed glass** | Each opening day is a pane. Choose one and the glass clears. |

<p align="center">
  <img src="docs/images/seats.webp" alt="Choosing seats in the 3D auditorium" width="420" />
  &nbsp;
  <img src="docs/images/seat-view.webp" alt="The trailer seen from the chosen seat" width="420" />
</p>
<p align="center">
  <img src="docs/images/dome.webp" alt="Films on the inside of a dome" width="420" />
  &nbsp;
  <img src="docs/images/snacks.webp" alt="A 3D popcorn bucket next to the snack menu" width="420" />
</p>

## How it works

1. **Choose** a film, a cinema and a showtime.
2. **Pick** seats and check the view from each one.
3. **Hold** them: sign in, and the seats are yours for 10 minutes.
4. **Add** snacks, then confirm the simulated payment.
5. **Show** the pickup code from your ticket.

## Tech stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, TanStack Query, React Hook Form + Zod |
| **3D and motion** | Three.js, React Three Fiber, GLSL shaders, Motion |
| **Backend** | NestJS 12 on Fastify, Zod, cookie sessions, scrypt, rate limiting |
| **Database** | PostgreSQL 17 with Drizzle ORM. PGlite, an embedded PostgreSQL, when none is configured |
| **Tooling** | pnpm workspaces, ESLint, Vitest, Docker Compose, Vercel |

## Architecture

```mermaid
flowchart LR
    Browser["Browser"]

    subgraph Vercel["One Vercel project"]
        Web["web<br/>(Next.js)"]
        subgraph API["api (NestJS)"]
            Booking["booking"]
            Catalog["catalog"]
            Theaters["theaters"]
            Identity["identity"]
        end
        Cron["Daily cron"]
    end

    Browser --> Web
    Browser -- "/api + session cookie" --> API
    Web -- server rendering --> API
    Cron -- /api/maintenance/run --> API
    API --> DB[("PostgreSQL")]
    Catalog --> Sources["KinoCheck, Wikidata,<br/>Wikipedia, YouTube"]
```

- **`web`** follows Feature-Sliced Design: `app → widgets → features → entities → shared`.
- **`api`** has one module per business area. Each is split into `domain`, `application`, `infrastructure` and `presentation`.

ESLint reports an import that goes the wrong way between layers.

## Getting started

### Prerequisites

- [Node.js 22+](https://nodejs.org)
- [pnpm](https://pnpm.io/installation)
- [Docker](https://www.docker.com), only if you want a separate PostgreSQL

### 1. Clone and install

```bash
git clone https://github.com/Hank62-dev/CineMoonWeb.git
cd CineMoonWeb
pnpm install
cp api/.env.example api/.env
cp web/.env.example web/.env.local
```

### 2. Run

```bash
pnpm dev
```

Open **http://localhost:3000**. The API runs on `http://localhost:4100`. The first start takes a minute or so to download films and plan showtimes.

No database is needed to try it: the API stores its data in `api/.data`.

### 3. Use your own PostgreSQL (optional)

```bash
docker compose up -d
```

Then set this in `api/.env`:

```bash
DATABASE_URL=postgres://cinemoon:cinemoon@localhost:5432/cinemoon
```

Migrations and cinemas are applied when the API starts.

## Configuration

| Variable | File | Description |
|---|---|---|
| `DATABASE_URL` | `api/.env` | PostgreSQL connection string. **Required in production.** |
| `CRON_SECRET` | `api/.env` | Protects the endpoint that refreshes films and showtimes. Needed on Vercel. |
| `WEB_ORIGIN` | `api/.env` | Origins allowed to call the API, separated by commas. |
| `PORT` | `api/.env` | API port. Defaults to `4100`. |
| `API_URL` | `web/.env.local` | Where the API runs. Vercel sets it from the binding in `vercel.json`. |

No film API key is needed.

## API

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/movies`, `/api/movies/:slug` | Films now showing and coming soon, and one film |
| `GET` | `/api/cinemas`, `/api/showtimes` | Cinemas and showtimes |
| `GET` | `/api/showtimes/:id/seats` | Seat map of a showtime |
| `GET` | `/api/products` | Snacks |
| `GET` `POST` | `/api/account` | Current member, and sign up |
| `POST` `DELETE` | `/api/account/session` | Sign in and sign out |
| `GET` `POST` | `/api/orders` | Own orders, and hold seats or order snacks |
| `GET` `DELETE` | `/api/orders/:id` | Read or cancel an order |
| `PUT` | `/api/orders/:id/products` | Change the snacks of an order |
| `POST` | `/api/orders/:id/payment` | Simulated payment |
| `GET` | `/api/health` | Health check |

## Scripts

Run from the repository root:

| Command | Description |
|---|---|
| `pnpm dev` | Start the web app and the API |
| `pnpm build` | Build both |
| `pnpm test` | Run the tests |
| `pnpm lint` | Check code rules and layer boundaries |
| `pnpm typecheck` | Check types |
| `pnpm --filter ./api db:generate` | Create a migration after changing the schema |

## Deployment

| Part | Platform | Notes |
|---|---|---|
| Web app and API | **Vercel** | Two [services](https://vercel.com/docs/services) in one project, declared in [`vercel.json`](vercel.json). Services are in beta. |
| Database | **Neon** | Any hosted PostgreSQL works. Create it near Singapore, where the API runs. |

1. Set `DATABASE_URL` and `CRON_SECRET` in the project's environment variables.
2. Deploy.
3. Call `/api/maintenance/run` once with the header `Authorization: Bearer <CRON_SECRET>` to load films. A daily cron does it from then on.

The API is bundled into a single file, `api/dist/main.js`, by [`api/bundle.mjs`](api/bundle.mjs).

## Project structure

```text
CineMoonWeb/
├── api/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── booking/      # Orders, seat holds, prices and offers
│   │   │   ├── catalog/      # Films and where they come from
│   │   │   ├── theaters/     # Cinemas, auditoriums, showtimes
│   │   │   └── identity/     # Accounts, sessions, member tiers
│   │   ├── shared/           # Database, migrations, config, errors
│   │   └── maintenance.ts    # Refreshes films and plans showtimes
│   └── test/
├── web/
│   └── src/
│       ├── app/              # Routes and layout
│       ├── widgets/          # Glass hero, auditorium, booking, programme
│       ├── features/         # Auth, pick a showtime, order snacks, trailer
│       ├── entities/         # Movie, theater, order, account
│       └── shared/           # UI kit, API client, helpers
├── docs/images/              # README screenshots
├── docker-compose.yml        # Local PostgreSQL
└── vercel.json
```

## Data sources

- Trailers: [KinoCheck](https://kinocheck.com). Film stills are frames of those trailers, served by YouTube.
- Titles, dates and running times: [Wikidata](https://www.wikidata.org) (CC0).
- Film descriptions: [Wikipedia](https://vi.wikipedia.org) (CC BY-SA 4.0), in Vietnamese when available and in English otherwise.

Offers do not apply on four fixed-date public holidays. Holidays on the lunar calendar, such as Tết, are not covered yet.

## License

The code is released under the [MIT License](LICENSE). © 2025 Võ Gia Huy. Film titles, descriptions, stills and trailers belong to their owners.
