# Bloom Studio
A static editor and recipient experience using the supplied bouquet drawing code. No install/build dependencies for the frontend. No accounts required for visitors.

website link :- https://tnbt01.github.io/Bloom/

## Run locally
From the project folder: `python -m http.server 8000 --directory site` and open http://localhost:8000. Preview works immediately; sharing needs Supabase. Tap Bloom again in the preview or recipient page to restart both the bouquet and uploaded music.

## Deploy
1. Create a free Supabase project. In its SQL Editor run `supabase/migrations/202611300001_bloom.sql` once (or link the Supabase CLI and run `supabase db push`).
2. Install/use the Supabase CLI (e.g. `npx supabase`), then from this folder run `npx supabase login`, `npx supabase link --project-ref YOUR_PROJECT_REF`, `npx supabase functions deploy gifts --no-verify-jwt`. The function is intentionally public for creation and viewing; its service role key stays on Supabase. Never commit service-role credentials.
3. Generate a random cleanup secret (e.g. Python `python -c "import secrets; print(secrets.token_hex(32))"`). Run `npx supabase secrets set BLOOM_CLEANUP_SECRET=YOUR_RANDOM_CLEANUP_SECRET`. In the Supabase SQL Editor run `supabase/setup-cleanup.sql` after replacing both placeholders locally; do not commit the filled SQL. Run this setup once. Check Cron and the function logs for successful cleanup.
4. Replace only `YOUR_PROJECT_REF` in `site/config.js` with the Supabase project reference. Push the entire project to a new GitHub repository on `main`. In GitHub Settings > Pages, select GitHub Actions as the source. Run the included workflow if needed.
5. From the deployed site create a gift with a small authorized audio file, open the generated link on a second device, tap Open, and verify replay. Check the private bucket and DB. To test expiry, set the test gift's `expires_at` to a past timestamp in SQL and confirm that opening returns expired; invoke cleanup with the configured secret and verify both record and file disappear.

## Limits and caveats
- A gift expires 72 hours after publishing. The API denies new reads after expiry; the recipient UI stops playback when its timer expires. Existing downloaded or cached copies cannot be remotely erased. Cleanup runs every 15 minutes, up to 100 records per invocation, retrying failures. Physical deletion is not instantaneous and requires a running Supabase project and successful cron calls.
- Private audio bucket, expiring signed URLs, text rendered with textContent, 5 MB per file, atomic 800 MB logical upload reservation cap, 1,200 total reservations and 60 new gifts/hour globally. These limits apply only to this dedicated project and are not a guarantee against egress/compute quota exhaustion. Monitor Supabase quotas. Public anonymous endpoints can be abused; add CAPTCHA/edge rate limiting before advertising broadly. Header checks are not full media validation; browser codec support varies. No default track bundled; the original upload supplied code only.
- No actual cloud deployment or live Supabase validation is included in the ZIP. Free plans can change, pause, or refuse requests on quotas. No guarantee of permanent free operation.
- Source: original blossom drawing functions from the supplied HTML, preserved in `site/bouquet.js`; default theme uses original flower palette and 2.8s timeline. New editor and recipient UI share the same engine.
