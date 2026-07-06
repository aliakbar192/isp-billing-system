# AGENTS.md

## Cursor Cloud specific instructions

This repo is an **ISP Billing Management System**: a NestJS + MongoDB backend (`backend/`) and a React (Create React App) frontend (`frontend/`). Standard install/lint/test/build/run commands live in `README.md`, `backend/package.json`, and `frontend/package.json` — use those. Notes below only cover non-obvious, durable caveats for running this in the Cloud Agent VM.

### Services

| Service | Location | Dev command | Port |
|---|---|---|---|
| MongoDB | system service | see below (no systemd) | 27017 |
| Backend (NestJS API) | `backend/` | `npm run start:dev` | 3000 (routes under `/api/v1`) |
| Frontend (React CRA) | `frontend/` | `PORT=3001 BROWSER=none npm start` | 3001 |

Dependencies are refreshed automatically by the startup update script (`npm install` in `backend/` and `frontend/`). MongoDB is preinstalled in the VM image but is **not** started automatically.

### Starting MongoDB (required before the backend)

systemd is not available in the VM, so start `mongod` manually (idempotent):

```bash
mkdir -p /data/db
pgrep -x mongod >/dev/null || mongod --dbpath /data/db --logpath /var/log/mongodb/mongod.log --bind_ip 127.0.0.1 --fork
```

### Environment / DB configuration

- `backend/.env` sets `MONGODB_URI=mongodb://localhost:27017/isp_billing_system` (points at the local MongoDB above). It originally pointed at a now-unreachable MongoDB Atlas cluster; the local URI is what makes the backend usable in the VM.
- The backend reads config from `backend/.env` (via `@nestjs/config`), but `dotenv` does not override already-set shell env vars, so exporting `MONGODB_URI` before `npm run start:dev` takes precedence if you need a different DB.
- On startup the backend auto-seeds a SuperAdmin: username `superadmin`, password `superadmin123`.
- The frontend must run on port **3001** (`PORT=3001`), because the backend uses 3000 and `frontend/.env` points the client at `http://localhost:3000/api/v1`. CRA defaults to 3000, which would collide.

### Known pre-existing issues (not environment problems)

These are bugs in the committed code, independent of setup — do not treat them as broken setup:

- `npm run lint` (backend) fails: `eslint.config.mjs` imports `typescript-eslint`, `@eslint/js`, and `globals`, which are not declared in `backend/package.json`.
- `npm test` (backend) fails: the single spec (`app.controller.spec.ts`) errors under ts-jest with "Cannot determine a type for the User.role field" (mongoose `@Prop` needs an explicit `type` for the enum). The app itself runs fine — this only affects the test runtime.
- Frontend authenticated requests return 401 and the dashboard shows all-zero stats. Root cause: `AuthContext` stores the JWT under localStorage key `access_token`, but `services/api.ts` reads `accessToken`. There is also a `billing/summary` field mismatch (`customers.total` vs the expected `totalCustomers`). Login itself works; only post-login authenticated calls are affected.

Because the frontend customer/transaction/report/user pages are placeholders ("Coming Soon") and authenticated calls fail, exercise core billing functionality through the API directly, e.g.:

```bash
BASE=http://localhost:3000/api/v1
TOKEN=$(curl -s -X POST $BASE/auth/login -H 'Content-Type: application/json' \
  -d '{"username":"superadmin","password":"superadmin123"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).access_token')
curl -s -X POST $BASE/customers -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"name":"Acme","phoneNumber":"03001234567","package":"Fiber","monthlyAmount":5000,"discount":0,"address":"St 1","status":"active"}'
```

Customer `status` values are lowercase: `active`, `inactive`, `suspended`.
