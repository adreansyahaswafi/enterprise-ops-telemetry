import { buildApp } from './app';

const port = Number(process.env.API_PORT || 4000);
const app = buildApp({
  sessionTtlMs: Number(process.env.SESSION_TTL_SECONDS || 1800) * 1000,
  latencyMs: Number(process.env.MOCK_LATENCY_MS || 300),
  anchor: process.env.SEED_DATE ? new Date(`${process.env.SEED_DATE}T00:00:00Z`) : new Date(),
});

await app.listen({ port });
console.log(`Mock API listening on http://localhost:${port}`);
