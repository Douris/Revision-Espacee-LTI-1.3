#!/usr/bin/env ts-node
import 'dotenv/config';

async function main() {
  // Placeholder: seed a demo organization if needed
  console.log('Seed script placeholder. DB schema is initialized via docker-compose init scripts.');
}

main().catch((e) => { console.error(e); process.exit(1); });
