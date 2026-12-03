# ALBATROS World Archive

The bilingual ALBATROS Minecraft information portal and historical archive. It builds to static files for GitHub Pages.

## Develop locally

Use Node.js 24 and run `npm ci`, `npm test`, and `npm run dev`. Open the URL printed by Vite. Run `npm run build` for the production bundle. The [deployment guide](DEPLOY.md) covers the GitHub Pages base path and workflow.

## Maintain the archive

Edit the structured JSON files under `data/`. Each public record has a permanent `id`, a `createdDate`, an `updatedDate`, a `recordedDate`, an `eventDate` (or `null` if uncertain), a `status`, verification metadata, and source references. Use ISO dates in `YYYY-MM-DD` format. Enter Czech and English text as `{ "cs": "...", "en": "..." }`. Enter names and original declarations verbatim. Reference only material appropriate for the public archive.

| File | Records |
| --- | --- |
| `nations.json` | Nations, settlements, political entities and map colors. Use `declared` or `provisional` for statehood, and `current`, `dissolved` or `historical` for record status. Set `disputed` separately. Preserve the ID on renaming and add prior names to `formerNames`. |
| `diplomacy.json` | Directed relations. Use `from` and `to` with nation IDs, or a `mutual` record for reciprocal recognition. |
| `conflicts.json` | Wars and territorial disputes. Add participants, dates, causes, evidence and outcomes as documented. |
| `economy.json` | Offers, proposals and commerce. The pricing chart appears when an item and unit have at least three verified dated transactions with numeric `price.amount`. |
| `timeline.json` | Dated events. Categories are `server`, `political`, `diplomacy`, `conflicts`, `economy`, `technology` and `community`. |
| `maps.json` | Map snapshots. Put each image under `public/maps/`, and use a relative `image` such as `maps/map-002.webp`. Add a new record and asset for each snapshot. |
| `sources.json` | Source labels in both languages, keyed by stable source ID. |
| `interface.json` | Website labels as `[English, Czech]` pairs. |

Set `related` to an array of existing record IDs and `sources` to an array of source IDs. A record referencing a nation appears automatically on that nation's profile. Missing information should use `null` or an empty array. Choose the most accurate `verification` value, such as `documented`, `declaration`, `claim`, `offer`, `allegation`, `interpretation` or `unverified`. Run the tests after adding records or assets. Connection details and the launch timestamp are in `src/config.ts`. Live status is marked unavailable until a dependable public data source is configured.

## Emergency operating mode

Set `operatingMode` in `site-state.mjs` to `CODE_RED` and push to `main` to deploy the emergency page. Edit the emergency copy in `emergency.html`. After the incident is resolved, manually set `operatingMode` to `NORMAL` and deploy again.
