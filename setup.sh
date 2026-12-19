#!/usr/bin/env bash
# PocketLedger bootstrap. Run once from the repo root:  bash setup.sh
set -euo pipefail

need() { command -v "$1" >/dev/null 2>&1 || { echo "Missing tool: $1. Install it first."; exit 1; }; }
need node; need npm; need git

NODE_MAJOR=$(node -p "process.versions.node.split('.')[0]")
if [ "$NODE_MAJOR" -lt 20 ]; then
  echo "Node 20.19+ (or 22) is required. Found $(node -v)."; exit 1
fi

[ -d .git ] || git init -b main

mkdir -p server/src/{config,constants,controllers,middleware,models,routes,services,utils} server/tests docs/screenshots
touch docs/screenshots/.gitkeep

if [ ! -f server/package.json ]; then
  ( cd server
    npm init -y >/dev/null
    npm pkg set name=pocketledger-server type=module main=server.js \
      scripts.dev="nodemon server.js" scripts.start="node server.js" \
      scripts.test="vitest run" scripts.test:watch="vitest" >/dev/null )
fi

( cd server
  npm install express@4 mongoose@8 dotenv cors helmet morgan jsonwebtoken bcryptjs express-validator express-rate-limit
  npm install -D nodemon vitest supertest )

if [ ! -f server/.env.example ]; then
cat > server/.env.example <<'ENVEOF'
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/pocketledger
MONGODB_URI_TEST=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/pocketledger_test
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ENVEOF
fi
[ -f server/.env ] || cp server/.env.example server/.env

if ! git rev-parse HEAD >/dev/null 2>&1; then
  git add -A
  git commit -m "chore: bootstrap repository, SDD docs and server tooling"
fi

cat <<'MSG'

Bootstrap done. Next:
 1. Edit server/.env  (MongoDB Atlas URIs + a random JWT_SECRET):
      node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
 2. Create a PUBLIC GitHub repo and push (see chunk S0 in PROMPTS.md).
 3. Continue with chunk S1.
MSG
