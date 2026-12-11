# Cookbook Demo

A full-stack demonstration project for browsing, searching, and filtering recipes. The project showcases a React frontend, a NestJS REST API, and a framework-independent data access layer backed by PostgreSQL.

This project is intended for demonstration and experimentation rather than production use.

## Technology Stack

| Layer                     | Technologies                               |
| ------------------------- | ------------------------------------------ |
| Frontend                  | React, TypeScript, Vite, Material UI (MUI) |
| Routing and data fetching | React Router, TanStack Query               |
| Forms                     | React Hook Form                            |
| Backend                   | NestJS, Node.js, TypeScript                |
| Data access               | Drizzle ORM, node-postgres                 |
| Database                  | PostgreSQL, Docker Compose                 |
| Development tooling       | npm workspaces, Vitest, ESLint, Prettier   |

## Project Structure

The project is organized as a monorepo using npm workspaces, with three primary workspaces:

| Workspace               | Responsibility                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------ |
| `apps/web`              | React application for searching recipes and viewing recipe details.                              |
| `apps/api`              | NestJS REST API for recipe searches, lookup data, and media.                                     |
| `@cookbook/data-access` | Shared data models, Drizzle schemas, repositories, database migrations, and data import scripts. |

The data access layer is independent of NestJS, keeping database queries and persistence logic separate from the HTTP API.

Recipe data is sourced from [DummyJSON](https://dummyjson.com/docs/recipes) and imported into PostgreSQL.

## Screenshots

### Recipe Search

![Recipe search page](docs/recipe-search.png)

### Recipe Details

![Recipe details page](docs/recipe-details.png)

## Getting Started

Requires Node.js, npm, and Docker with Docker Compose. Configure the local environment variables before initializing the database.

From the repository root:

```bash
npm install
npm run docker:up
npm run db:migrate
npm run db:import
npm run dev
```

Default development URLs:

- Web: http://localhost:5173/
- API: http://localhost:3000/api

To build the monorepo:

```bash
npm run build
```

The data import script is intended for a disposable development database and replaces existing application data.
