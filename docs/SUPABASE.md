# Optional private circles

The /hidden route loads the connected client only if both public settings exist at build time. Otherwise it runs the single-device fictional demo. Never point the test fixture at real identities.

## Database setup

1. Use an isolated Supabase project with email verification enabled. Keep soul_private outside exposed API schemas. Enable authentication rate limits. Keep service credentials out of all browser code.
2. As database owner, apply supabase/migrations/001_hidden.sql and then supabase/migrations/002_memberships.sql once each through the SQL editor or a managed migration. Ensure only the public RPC is exposed. The private tables have RLS, no client policies and revoked grants. The owner function pins an empty search path, qualifies tables and derives the actor from auth.uid(). Use [Supabase function guidance](https://supabase.com/docs/guides/database/functions) and [RLS documentation](https://supabase.com/docs/guides/database/postgres/row-level-security).
3. Configure a daily database maintenance job as owner to purge expired data. Expiry is enforced by the function even before cleanup.

```sql
delete from soul_private.circles where expires <= now();
delete from soul_private.invites where expires <= now();
delete from soul_private.throttle where since < now() - interval '1 day';
```

## Connect the app

Enable Email Auth, require verification, and set the Magic Link email template to show the email code using {{ .Token }}. See [passwordless email](https://supabase.com/docs/guides/auth/auth-email-passwordless). Configure sender limits and test delivery with the project owner. Copy .env.example to .env.local. Fill in VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY from the project's Connect panel. Only the public [publishable key](https://supabase.com/docs/guides/api/api-keys) belongs in these settings. Restart Vite or rebuild. The header on /hidden should say Private circles. Authentication is in memory, so a reload requires a fresh sign-in. Rejoining with the same verified email restores the active membership list.

Host a circle with an alias and no ticket. Send one code per intended guest over a private channel. Each guest signs in and joins using a code and a distinct alias. The host and guests can refresh manually. Blocking hides the profile for the blocker and suppresses disclosure in both directions. A previously sealed choice stays locked. Leaving deletes the membership. The host closing a circle removes its members, blocks, invitations and choices.

## Client contract

Call supabase.rpc('soul_circle', args). Never expose a privileged key, send sensitive values in URLs or log request bodies. Treat all returned aliases as plain text. Clear session UI on sign-out.

| command | Additional arguments | Result |
| --- | --- | --- |
| rooms | none | own memberships, host and sealed flags, no choice target |
| create | nickname, consent true | room UUID for seven days |
| invite | room | host-only, single-use ticket for 24 hours |
| join | ticket, nickname, consent true | room |
| members | room | aliases and circle-specific tags of other members excluding those you blocked |
| pick | room, chosen tag | generic acknowledgement, first choice sticks |
| match | room | null unless reciprocal and unblocked, then alias and tag |
| block | room, chosen tag | prevents disclosure in either direction |
| leave | room | drops membership and dependent choices, host closes group |
| erase | none | removes all hosted circles and memberships |

Share tickets privately with intended participants only. Anyone with a valid ticket and verified account can redeem it. The host should verify aliases independently. Aliases are not proven identities. All requests share a 30 calls per minute per-user limit. Throttle metadata expires through the cleanup job. Deleting an Auth account cascades group data. Erase removes circle data, not the Auth account. Provide a separate authenticated account deletion flow before enabling live use.

Run npm run test -- src/privacy.test.ts and npm run test:circles. The local harness simulates roles and auth.uid(). Before release repeat tests with separate real verified sessions, expired tokens and simultaneous requests, verify grants in the deployed project, review abuse controls and exercise backups and erasure. This integration has not been exercised on hosted Supabase.
