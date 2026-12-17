# Anas Birds — deploy

Repo root must show `vercel.json` + `public/` + `api/` directly (no wrapping folder).
Upload all files keeping folders, then click **Commit changes** — Vercel deploys on commit.

## Structure
- `vercel.json` — rewrites + cache headers
- `api/ebird.js` — eBird proxy (key stays server-side)
- `api/geocode.js` — Enter Location search (Nominatim, keyless)
- `api/xeno.js` — bird call playback (xeno-canto proxy)
- `public/index.html` — the app
- `public/species.json` — bundled Northeast species pack (description ID + seasonality)
- `public/sw.js`, manifests, icons, favicon

## eBird API key (free, needed for full Nearby)
Without it the app still works on iNaturalist sightings, but rare-bird alerts,
eBird counts, and live hotspots need the key:
1. Make a free account at ebird.org
2. Get a key at https://ebird.org/api/keygen
3. Vercel project → Settings → Environment Variables → add `EBIRD_API_KEY` = your key
4. Redeploy (Deployments → ⋯ → Redeploy)

## Bird call playback (optional)
Free account at xeno-canto.org → API key → Vercel env var `XENO_CANTO_KEY` → redeploy.
Without it, species cards link out to xeno-canto search instead.
- BirdNET Listen: mic + spectrogram ship in v1; the model has no stable public CDN
  yet, so the app says so honestly instead of faking IDs.

## Notes
- Region pack: NY/NJ/CT/PA/New England. Travel works anywhere via eBird/iNaturalist.
- Photos: Wikipedia/Wikimedia lead images preferred, iNaturalist fallback; attribution on species cards.
- Life list is per-device (localStorage).
