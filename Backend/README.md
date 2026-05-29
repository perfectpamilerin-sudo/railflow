# RailFlow Backend

Node.js API for RailFlow, an AI-powered smart remittance platform.

## Planned Modules

- Auth and user onboarding
- KYC and compliance checks
- Recipient management
- Multi-currency wallet ledger
- FX quote engine
- Smart rail optimizer
- Transfer creation and tracking
- Mock Morph stablecoin settlement
- Admin and audit logs

## API Reference

See [docs/API.md](docs/API.md).

OpenAPI spec: [docs/openapi.yaml](docs/openapi.yaml).

## Local Setup

```bash
cd Backend
npm install
cp .env.example .env
npm run dev
```

## Database

Set `DATABASE_URL` in `.env`, then run:

```bash
npm run db:check
npm run db:migrate
npm run db:seed
```

The seed creates the demo user:

```text
email: james@example.com
password: Password123!
```
