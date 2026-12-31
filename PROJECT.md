# SHTARIF | شتعرف؟
Arabic RTL team trivia game. 209 cards, 1,258 questions. The published site retains the existing owner-private audience and ChatGPT sign-in.

## Run and deploy
- Node.js 22.13+; install dependencies using the locked npm package manifest. See README.md for local development and production details.
- `npm run dev` starts the local framework. `npm run build` builds the Worker. For deployment to the Sites host, the platform provides ChatGPT authentication, D1 bindings and migrations.
- `node tests/bank-quality.mjs` validates the catalog and question assets.
- `node --import ./scripts/sites-env.mjs tests/game.mjs` runs integration checks against the built Worker.

## Structure
- `app/game-client.tsx`: game UI, teams, board and question screens.
- `app/api/game/route.ts`: server-side question state, scoring, challenge and single-actor claims.
- `app/actor/`: private QR-scanned word display; one browser claim per charade turn.
- `lib/bank.json`: server-side question bank; factual editorial verification remains incomplete.
- `lib/catalog.json`: client-safe category metadata.
- `public/illustrations/` and `public/quiz-media/`: category art and actual web-sourced photos, masked and original image variants. Sources for specific photos are stored with their questions; contextual source links are in `lib/media-context.json`. Wikimedia article-photo lookup uses exact topic titles, where they have a suitable image. Questions/answers with no matching factual photo do not receive generated substitutes.
- The ten product photos are sampled by the point tiers for the six-cell default game board. Original photo and name are shown only at reveal.
- Under the private Site audience, scanning from another account requires that account to have access to the Site.

## Runtime
This source archive does not include live accounts, private matches, D1 database contents, tokens, environment variables, installed dependencies or hosted ChatGPT identity. If hosting elsewhere, connect your own secure authentication and D1 service before production. Do not trust forwarded identity headers directly on public infrastructure. Keep the question bank on the server.
