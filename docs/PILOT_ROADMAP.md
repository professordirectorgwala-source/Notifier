# Notifier · PMB pilot roadmap

## Product focus
One local feed for discovering food and events, with optional private circles. Target PMB residents first, particularly students, working professionals and families. Free discovery for individuals. Do not advertise the preview as a safety service.

## Build sequence
| Stage | Scope | Release gate |
|---|---|---|
| 1 — Local prototype | Home, sample discovery, saved lists, interest preferences, timed share simulation | Unit tests, TypeScript, web and Android smoke tests |
| 2 — Business pilot | Verified restaurant listings, owner onboarding, hours, menus, location, offers, persistent favourites | Authenticated owners can update only their listings; listing verification and data freshness |
| 3 — Local events | Verified event submissions, expiry, opt-in event alerts | Notification consent, quiet hours, unsubscribe and rate limiting |
| 4 — Trusted circles | Authentication, explicit accepted invites, expiring sharing, revocation, approximate mode, audit trail | Independent access-control and privacy review; no location delivery to unauthorized or revoked members |
| 5 — Expansion | Merchant dashboards, promoted listings, usage analytics, neighbouring cities | PMB retention and merchant value demonstrated |

## Backend recommendation (proposed, not implemented)
Use a managed relational backend with geospatial queries and server-enforced access policies. Model users, merchants, locations, menus, offers, events, favourites, preferences, circles, memberships and expiring sharing grants. Store precise location only where explicitly needed; implement deletion, short retention, visibility controls and invite acceptance. Never ship account credentials, service-role keys or real member positions in the client. Complete jurisdiction-specific privacy and security review before collection. Background location and safety messaging are separate releases, not implied by the demo.

## Pilot commercial hypothesis (not validated pricing)
- Free verified listing for participating restaurants.
- Test R149/month for enhanced listing, menu management and basic aggregated metrics.
- Test R299/month for promotion tools and enhanced analytics, with sponsored placements marked clearly.
- Approach 15–25 PMB merchants, interview at least 10 residents, and recruit 50–100 opt-in pilot users before expanding.
- Track activated merchants, listing freshness, weekly returning users, saves, discovery-to-merchant actions, merchant renewal intent, and complaints. Avoid selling or sharing personal location data.

## Release process
Run npm install, npm test, npm run typecheck, and npx expo export --platform web. Test phone-size navigation, saved filters, expired share countdown, disabled location permission, Android native map availability, and empty results. Verify account permissions and notification handling when those features are added. Use a development build if the installed Expo runtime cannot open the project's SDK.
