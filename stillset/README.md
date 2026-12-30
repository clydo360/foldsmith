# Stillset cloud

[Open Stillset](https://clydo360.github.io/foldsmith/stillset/)

The static frontend in docs/stillset uses the Supabase publishable key. Never put admin credentials in this repository. Run npm ci and npm run build here after changing app.js. The cloud version does not import or upload local projects automatically.

The Supabase function stillset runs index.ts with gateway JWT verification off. It validates account access via getUser and filters by photographer. Public actions are registration, opening a specific active link and submitting a review with that link. Tables have RLS with no direct client policies. A private bucket stores previews. schema.sql is the initial database setup for an empty project. The function reads its service credentials from the hosted runtime.

Accounts use usernames mapped to synthetic addresses with no email delivery or recovery. Keep a password manager. Before wider rollout, add recovery, per-user abuse monitoring and breached-password screening. Registration has a shared 20-attempt hourly limit. Galleries allow 50 submissions. Anyone with an active review URL can read the previews and submit under a self-reported name. Revocation blocks new gallery requests. Already issued image URLs expire after 15 minutes. Downloaded copies cannot be revoked.

npm test runs a live integration test. It creates a temporary account and gallery, verifies the returned notes, revokes the link and removes the gallery. Remove the generated account through Supabase Auth afterward.
