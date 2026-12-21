# Notifier — local backend and restaurant pilot

The pilot now includes a real HTTP API backed by a durable SQLite file, not a hosted production service. The Expo app defaults to its sample mode when no API URL is configured. Node 24 is required for the built-in SQLite module.

## Run locally
1. Install app dependencies with `npm install`.
2. Start the API with `npm run server`. It listens on localhost:8787 by default and creates `server/data/notifier.sqlite`.
3. Set `EXPO_PUBLIC_API_URL=http://localhost:8787` and run `npm run web` (web development origin defaults to localhost:8081 or localhost:19006). For a physical device, use a development build and a trusted LAN host with `HOST=0.0.0.0`; use the computer's LAN address as the app URL. Never expose the development HTTP server publicly.
4. In Profile, create a test account with a password of at least 12 characters. Submit a restaurant with public storefront coordinates, menu and hours. It stays pending.
5. Verify ownership by speaking to the manager, independently checking the public business contact and confirming permission to publish. Run `node server/pilot.mjs review` to see pending submissions. Run `node server/pilot.mjs moderate <id> approved` only after verification (or replace approved with rejected). The app shows approved listings; restart or use Refresh listings to update the listing cache.
6. Sign in as a different customer, save a place, sign out and sign back in. Favourites are account-specific and survive restarting the server.

## API
- GET /health
- POST /api/signup, /api/login, /api/logout
- GET /api/businesses (approved listings only, public)
- GET/POST /api/my/businesses; PUT /api/my/businesses/:id (bearer-authenticated owner; changes return to review)
- GET /api/my/favourites; PUT/DELETE /api/my/favourites/:id (bearer-authenticated account)

The server stores salted scrypt password hashes, hashed expiring session tokens and ownership IDs. Tokens are held in app memory, not persisted; restarting the app requires sign-in. Client-supplied roles/status are not accepted. Public results omit owner identity, and do not invent ratings or live open status. Owner-reported trading hours are labelled. No real location from customers is collected.

## Before external pilot
Deploy on a single-instance host with Node 24, TLS termination, a persistent private disk, restricted server access, backups and tested restore. Set `HOST=0.0.0.0`, `NOTIFIER_DB=/private/persistent/path/notifier.sqlite`, `PORT` as assigned, and `NOTIFIER_WEB_ORIGINS` to the exact HTTPS app origins. Set Expo's `EXPO_PUBLIC_API_URL` to the public HTTPS API address, rebuild, and confirm that all endpoints work. Database files and secrets must never be pushed into source control.

The current API is appropriate for controlled local testing, not public access: add account recovery/deletion, audited reviewer access, production-grade distributed throttling and abuse controls, backup/restore, privacy notices and retention controls, monitoring and an independent security review. New registration requires a six-digit email code. Existing local accounts should remain in the test database. Do not collect real merchant credentials until these gates are satisfied. Test on Android and web. The pilot owner approval process is manual, not automated proof of ownership. Location sharing, events and notifications remain simulations; payments and premium plans are not enabled.

## Email and cloud setup
Use a fresh pilot database. Configure RESEND_API_KEY and NOTIFIER_FROM (an authorised sender) as private server variables. Never expose them as Expo variables. POST /api/code with email, then POST /api/signup with email, password and code. Codes expire after ten minutes, five failed attempts or server restart. Login for legacy test accounts remains unchanged.

For Railway use server as the service root, its Dockerfile, a single replica, a writable persistent volume at /data for the node user, /health for the health check and a generated HTTPS domain. Set NOTIFIER_WEB_ORIGINS to the exact frontend origin. Check permissions and persistence after redeploy. Test with a controlled mailbox and confirm delivery before inviting merchants.
