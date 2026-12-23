# homemate-mobile

HomeMate iOS and Android app: React Native, Expo SDK 58, TypeScript, Expo Router.

Source of truth: the approved docs in the `homemate-backend` repository (`docs/02-design`, `docs/03-architecture`,
`docs/05-api`). This repository keeps a pinned copy of the API contract in `contract/`.

Status: Step 6 project skeleton. Sign-in uses a development token until Cognito is wired (Step 8/10); the tab
screens are placeholders until Step 8.

## Layout

| Path | Contents |
|---|---|
| `src/app/` | Routes only (Expo Router): `(auth)` welcome and sign-in, `(app)/(tabs)` Home, Property, AI, Tasks, Expenses |
| `src/api/` | API client (envelope, errors, 401 sign-out), TanStack Query client and key conventions, generated contract types |
| `src/components/` | Shared UI built on the design tokens |
| `src/features/` | Feature logic (currently auth: token claims, dev sign-in validation) |
| `src/store/` | Zustand stores: session (SecureStore-backed), active property |
| `src/theme/` | Design tokens from the approved UI/UX document |
| `src/config/` | Validated build-time configuration (`EXPO_PUBLIC_*`) |
| `contract/` | Pinned `openapi.yaml` + `contract.lock.json` |
| `scripts/` | Contract sync and check |

## Setup

Prerequisites: Node LTS, the backend running locally (see homemate-backend README), and Expo Go on a phone or an
iOS simulator / Android emulator.

```powershell
npm install
Copy-Item .env.example .env.local     # set EXPO_PUBLIC_API_URL for your device (see comments in the file)
npm start                             # then open in Expo Go, or press i / a
```

Sign in (development builds only): in `homemate-backend` run `node scripts/mint-dev-token.mjs`, then paste the
token on the sign-in screen. The token is stored only in the device keystore (expo-secure-store).
`EXPO_PUBLIC_*` values are bundled into the app: never put secrets in them.

## Checks

```powershell
npm run verify          # typecheck, lint, Jest, contract check
npm test                # Jest only (unit tests and navigation tests on the real routes)
```

## API contract

`contract/openapi.yaml` is an exact copy of the approved `docs/05-api/openapi.yaml` on homemate-backend `main`;
`src/api/schema.gen.ts` is generated from it. Never edit either by hand.

```powershell
npm run contract:check                                   # pinned copy unchanged, types current, equals backend main
npm run contract:check -- --backend-dir ../homemate-backend   # compare with a local clone instead of GitHub
npm run contract:sync                                    # take the approved spec from backend main and regenerate types
```

`openapi-typescript` 7.x declares TypeScript 5 as a peer; `package.json` overrides it to use the project's
TypeScript 6. Remove the override when a release supports TypeScript 6.

## Conventions

- Server data in TanStack Query; property-scoped keys start with `['property', propertyId]` (`src/api/query-keys.ts`).
- Signing out clears the query cache and the active property.
- Client errors (4xx) are never retried; show `ApiError.traceId` in error states.
- Online-first: no offline sync.
- Install packages with `npx @expo/agent-cli install <pkg>` so versions match the SDK (see `AGENTS.md`).
